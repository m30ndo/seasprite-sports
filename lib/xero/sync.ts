import "server-only";
import { createHash } from "node:crypto";
import { supabaseAdmin } from "../supabase";
import { SITE } from "../format";
import { DEFAULT_SETTINGS, type XeroSettings } from "./config";
import { NotConnected, XeroError, getConnection, xero } from "./client";

type Entity = "contact" | "invoice" | "payment" | "item" | "credit_note";
type Link = { xero_id: string; xero_number: string | null; xero_status: string | null; hash: string | null };
type Result = { status: "done" | "skipped"; note?: string };

const db = () => supabaseAdmin();
const sha = (v: unknown) => createHash("sha256").update(JSON.stringify(v)).digest("hex");
const day = (iso: string | Date) => new Date(iso).toISOString().slice(0, 10);
const money = (pence: number) => Math.round(pence) / 100;
const XERO_DATE = /\/Date\((\d+)/;
const parseXeroDate = (v: unknown) => (typeof v === "string" && XERO_DATE.test(v) ? day(new Date(Number(v.match(XERO_DATE)![1]))) : typeof v === "string" ? v.slice(0, 10) : null);

export async function xeroSettings(): Promise<XeroSettings> {
  const { data } = await db().from("settings").select("value").eq("key", "xero").maybeSingle();
  return { ...DEFAULT_SETTINGS, ...((data?.value as Partial<XeroSettings>) ?? {}) };
}

async function getLink(entity: Entity, localId: string): Promise<Link | null> {
  const { data } = await db().from("xero_links").select("xero_id, xero_number, xero_status, hash").eq("entity", entity).eq("local_id", localId).maybeSingle();
  return data;
}
async function saveLink(entity: Entity, localId: string, v: { xero_id: string; xero_number?: string | null; xero_status?: string | null; hash?: string | null; amount_due_pence?: number | null; due_date?: string | null }) {
  await db().from("xero_links").upsert({ entity, local_id: localId, ...v, synced_at: new Date().toISOString() });
}

/** Xero item codes are at most 30 characters; longer SKUs get a short, stable code. */
export const itemCode = (sku: string) => (sku.length <= 30 ? sku : `${sku.slice(0, 23)}-${createHash("sha1").update(sku).digest("hex").slice(0, 6).toUpperCase()}`);
const clip = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n - 1) + "…");
const isDuplicateName = (e: unknown) => e instanceof XeroError && /already (been )?assigned|already exists/i.test(e.message);
const q = (s: string) => s.replace(/"/g, '\\"');

/* ---------------- Contacts ---------------- */

async function upsertContact(localId: string, body: Record<string, unknown>, lookupEmail?: string): Promise<string> {
  const h = sha(body);
  const link = await getLink("contact", localId);
  if (link && link.hash === h) return link.xero_id;
  let contactId = link?.xero_id;
  if (!contactId && lookupEmail) {
    const found = await xero<{ Contacts: { ContactID: string }[] }>("/Contacts", { query: { where: `EmailAddress=="${q(lookupEmail)}"`, summaryOnly: "true" } });
    contactId = found.Contacts?.[0]?.ContactID;
  }
  const send = (b: Record<string, unknown>) => xero<{ Contacts: { ContactID: string; Name: string }[] }>("/Contacts", {
    method: "POST", body: { Contacts: [{ ...b, ...(contactId ? { ContactID: contactId } : {}) }] }, idempotencyKey: `contact-${localId}-${h.slice(0, 12)}`,
  });
  let res;
  try {
    res = await send(body);
  } catch (e) {
    if (!isDuplicateName(e) || contactId) throw e;
    // Same name already in Xero: adopt it if it's this business, else keep both apart.
    const found = await xero<{ Contacts: { ContactID: string; EmailAddress?: string }[] }>("/Contacts", { query: { where: `Name=="${q(String(body.Name))}"` } });
    const same = found.Contacts?.find((c) => !body.EmailAddress || !c.EmailAddress || c.EmailAddress.toLowerCase() === String(body.EmailAddress).toLowerCase());
    if (same) { contactId = same.ContactID; res = await send(body); }
    else res = await send({ ...body, Name: `${body.Name} (${body.EmailAddress ?? localId.slice(0, 8)})` });
  }
  const c = res.Contacts[0];
  await saveLink("contact", localId, { xero_id: c.ContactID, xero_number: c.Name, hash: h });
  return c.ContactID;
}

type Address = { line1?: string | null; line2?: string | null; city?: string | null; postcode?: string | null; country?: string | null };
const xeroAddress = (a: Address | null | undefined) => (a && (a.line1 || a.postcode) ? [{
  AddressType: "POBOX", AddressLine1: a.line1 ?? "", AddressLine2: a.line2 ?? "", City: a.city ?? "", PostalCode: a.postcode ?? "", Country: a.country === "GB" || !a.country ? "United Kingdom" : a.country,
}] : []);

export async function syncTradeContact(accountId: string): Promise<string> {
  const { data: a } = await db().from("trade_accounts").select("id, company_name, contact_name, email, phone, vat_number, address, payment_terms, status").eq("id", accountId).single();
  if (!a) throw new Error("Trade account not found");
  const [first, ...rest] = (a.contact_name ?? "").trim().split(/\s+/);
  return upsertContact(`trade:${a.id}`, {
    Name: clip(a.company_name, 255),
    AccountNumber: `TA-${a.id.slice(0, 8).toUpperCase()}`,
    EmailAddress: a.email,
    ...(first ? { FirstName: first, LastName: rest.join(" ") } : {}),
    ...(a.vat_number ? { TaxNumber: a.vat_number } : {}),
    ...(a.phone ? { Phones: [{ PhoneType: "DEFAULT", PhoneNumber: a.phone }] } : {}),
    Addresses: xeroAddress(a.address as Address),
    IsCustomer: true,
    ...(a.payment_terms === "net30" ? { PaymentTerms: { Sales: { Day: 30, Type: "DAYSAFTERBILLDATE" } } } : {}),
  });
}

async function retailContact(order: { email: string; name: string | null; phone: string | null; shipping_address: unknown }, s: XeroSettings) {
  if (s.retail_contact === "single") return upsertContact("retail:all", { Name: "Online shop customers", IsCustomer: true });
  const email = order.email.toLowerCase();
  return upsertContact(`email:${email}`, {
    Name: clip(order.name?.trim() || email, 255), EmailAddress: email,
    ...(order.phone ? { Phones: [{ PhoneType: "DEFAULT", PhoneNumber: order.phone }] } : {}),
    Addresses: xeroAddress(order.shipping_address as Address), IsCustomer: true,
  }, email);
}

/* ---------------- Items ---------------- */

type VariantRow = { id: string; sku: string; title: string; rrp_pence: number | null; active: boolean; product: { name: string; description: string | null } };
const itemBody = (v: VariantRow, s: XeroSettings) => ({
  Code: itemCode(v.sku),
  Name: clip(v.title === "Default" ? v.product.name : `${v.product.name} ${v.title}`, 50),
  Description: clip(`${v.product.name}${v.title === "Default" ? "" : ` – ${v.title}`} (SKU ${v.sku})`, 4000),
  IsSold: true, IsPurchased: false,
  SalesDetails: { ...(v.rrp_pence !== null ? { UnitPrice: money(Math.round(v.rrp_pence / 1.2)) } : {}), AccountCode: s.sales_account, TaxType: s.vat_type },
});

/** Send up to 50 products to Xero in one call. Returns per-variant results. */
export async function syncItems(variantIds: string[]): Promise<Map<string, Result | Error>> {
  const s = await xeroSettings();
  const out = new Map<string, Result | Error>();
  if (!s.sync_items) { variantIds.forEach((id) => out.set(id, { status: "skipped", note: "Product sync is switched off" })); return out; }
  const { data: rows } = await db().from("variants").select("id, sku, title, rrp_pence, active, product:products!inner(name, description)").in("id", variantIds);
  const todo: { v: VariantRow; body: ReturnType<typeof itemBody>; h: string; link: Link | null }[] = [];
  for (const v of (rows ?? []) as unknown as VariantRow[]) {
    const body = itemBody(v, s); const h = sha(body); const link = await getLink("item", v.id);
    if (link?.hash === h) out.set(v.id, { status: "done", note: "No changes" });
    else todo.push({ v, body, h, link });
  }
  for (const id of variantIds) if (!out.has(id) && !todo.some((t) => t.v.id === id)) out.set(id, { status: "skipped", note: "Variant no longer exists" });
  if (!todo.length) return out;
  try {
    const res = await xero<{ Items: { ItemID: string; Code: string; ValidationErrors?: { Message: string }[] }[] }>("/Items", {
      method: "POST", query: { summarizeErrors: "false" },
      body: { Items: todo.map((t) => ({ ...t.body, ...(t.link ? { ItemID: t.link.xero_id } : {}) })) },
    });
    for (const [i, t] of todo.entries()) {
      const r = res.Items[i];
      if (r?.ValidationErrors?.length) out.set(t.v.id, new Error(r.ValidationErrors.map((e) => e.Message).join(" ")));
      else { await saveLink("item", t.v.id, { xero_id: r.ItemID, xero_number: r.Code, hash: t.h }); out.set(t.v.id, { status: "done", note: t.body.Code !== t.v.sku ? `Xero code ${t.body.Code} (SKU is longer than Xero allows)` : undefined }); }
    }
  } catch (e) {
    if (e instanceof XeroError && e.status === 429) throw e;
    for (const t of todo) out.set(t.v.id, e as Error);
  }
  return out;
}

/* ---------------- Invoices, payments, credit notes ---------------- */

const RETAIL_READY = ["paid", "shipped", "completed"];
const TRADE_READY = ["confirmed", "picking", "shipped", "completed"];

type Order = {
  id: string; number: number; channel: "retail" | "trade"; status: string; account_id: string | null; email: string; name: string | null; phone: string | null;
  shipping_address: unknown; subtotal_pence: number; shipping_pence: number; vat_pence: number; total_pence: number; prices_include_vat: boolean;
  customer_ref: string | null; stripe_payment_intent: string | null; created_at: string; updated_at: string;
  order_lines: { variant_id: string | null; sku: string; name: string; qty: number; unit_pence: number; line_pence: number }[];
  account: { payment_terms: string } | null;
};
type XInvoice = { InvoiceID: string; InvoiceNumber: string; Status: string; Total: number; AmountDue: number; AmountPaid: number; DueDate?: string; DueDateString?: string };

async function loadOrder(id: string) {
  const { data } = await db().from("orders")
    .select("id, number, channel, status, account_id, email, name, phone, shipping_address, subtotal_pence, shipping_pence, vat_pence, total_pence, prices_include_vat, customer_ref, stripe_payment_intent, created_at, updated_at, order_lines(variant_id, sku, name, qty, unit_pence, line_pence), account:trade_accounts(payment_terms)")
    .eq("id", id).maybeSingle();
  return data as unknown as Order | null;
}

/** Split the order's VAT across its lines (largest remainder), so Xero's totals match ours to the penny. */
function splitVat(amounts: number[], vatPence: number) {
  const sum = amounts.reduce((n, a) => n + a, 0);
  if (!sum) return amounts.map(() => 0);
  const raw = amounts.map((a) => (a / sum) * vatPence);
  const out = raw.map(Math.floor);
  let left = vatPence - out.reduce((n, v) => n + v, 0);
  raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { out[i]++; left--; } });
  return out;
}

async function lineItems(o: Order, s: XeroSettings) {
  const items = [];
  for (const l of o.order_lines) {
    let code: string | undefined;
    if (s.sync_items && l.variant_id) {
      let link = await getLink("item", l.variant_id);
      if (!link) { const r = (await syncItems([l.variant_id])).get(l.variant_id); if (!(r instanceof Error)) link = await getLink("item", l.variant_id); }
      code = link?.xero_number ?? undefined;
    }
    items.push({ ...(code ? { ItemCode: code } : {}), Description: `${l.name} (SKU ${l.sku})`, Quantity: l.qty, UnitAmount: money(l.unit_pence), AccountCode: s.sales_account, TaxType: s.vat_type, _pence: l.line_pence });
  }
  if (o.shipping_pence > 0) items.push({ Description: "Delivery", Quantity: 1, UnitAmount: money(o.shipping_pence), AccountCode: s.shipping_account, TaxType: s.vat_type, _pence: o.shipping_pence });
  const vat = splitVat(items.map((i) => i._pence), o.vat_pence);
  return items.map(({ _pence, ...i }, n) => ({ ...i, TaxAmount: money(vat[n]) }));
}

async function saveInvoiceLink(orderId: string, inv: XInvoice, h?: string | null) {
  await saveLink("invoice", orderId, {
    xero_id: inv.InvoiceID, xero_number: inv.InvoiceNumber, xero_status: inv.Status, amount_due_pence: Math.round((inv.AmountDue ?? 0) * 100),
    due_date: parseXeroDate(inv.DueDateString ?? inv.DueDate), ...(h !== undefined ? { hash: h } : {}),
  });
}

export async function syncInvoice(orderId: string): Promise<Result> {
  const s = await xeroSettings();
  const o = await loadOrder(orderId);
  if (!o) return { status: "skipped", note: "Order no longer exists" };
  const link = await getLink("invoice", o.id);

  if (o.status === "cancelled" || o.status === "refunded") {
    if (!link) return { status: "skipped", note: "Never sent to Xero, so nothing to undo" };
    return reverseInvoice(o, link, s);
  }
  const ready = o.channel === "retail" ? RETAIL_READY.includes(o.status) : TRADE_READY.includes(o.status);
  if (!ready) return { status: "skipped", note: o.channel === "retail" ? "Sent to Xero once it's paid" : "Sent to Xero once it's confirmed" };

  const contactId = o.channel === "trade" && o.account_id ? await syncTradeContact(o.account_id) : await retailContact(o, s);
  const terms30 = o.channel === "trade" && o.account?.payment_terms === "net30";
  const body = {
    Type: "ACCREC", Contact: { ContactID: contactId }, InvoiceNumber: `${s.invoice_prefix}${o.number}`,
    Reference: clip(o.customer_ref || (o.channel === "retail" ? `Web order${o.stripe_payment_intent ? ` ${o.stripe_payment_intent}` : ""}` : `Trade order ${o.number}`), 255),
    Date: day(o.created_at), DueDate: day(new Date(new Date(o.created_at).getTime() + (terms30 ? 30 : 0) * 86400_000)),
    LineAmountTypes: o.prices_include_vat ? "Inclusive" : "Exclusive", CurrencyCode: "GBP", Status: "AUTHORISED",
    LineItems: await lineItems(o, s), Url: `${SITE.url}/admin/orders/${o.id}`,
  };
  const h = sha(body);
  let inv: XInvoice;
  let note: string | undefined;
  if (link && link.hash === h) {
    inv = { InvoiceID: link.xero_id, InvoiceNumber: link.xero_number ?? "", Status: link.xero_status ?? "AUTHORISED", Total: money(o.total_pence), AmountDue: 0, AmountPaid: 0 };
  } else {
    if (link && link.xero_status === "PAID") return { status: "done", note: "Already paid in Xero, so it can't be edited there. Raise a credit note in Xero if the order changed." };
    const res = await xero<{ Invoices: XInvoice[] }>("/Invoices", {
      method: "POST", body: { Invoices: [{ ...body, ...(link ? { InvoiceID: link.xero_id } : {}) }] }, idempotencyKey: `invoice-${o.id}-${h.slice(0, 12)}`,
    });
    inv = res.Invoices[0];
    await saveInvoiceLink(o.id, inv, h);
    if (Math.abs(Math.round(inv.Total * 100) - o.total_pence) > 1) note = `Xero's total £${inv.Total.toFixed(2)} differs from the order total £${money(o.total_pence).toFixed(2)}: check the VAT setting on the invoice.`;
  }

  // Website card payments: record the Stripe takings against the invoice.
  if (o.channel === "retail" && !(await getLink("payment", o.id))) {
    if (!s.payment_account) return { status: "done", note: "Invoice sent. Choose a payment account on the Xero page to record the card payment too." };
    const pay = await xero<{ Payments: { PaymentID: string; Status: string }[] }>("/Payments", {
      method: "PUT", idempotencyKey: `payment-${o.id}`,
      body: { Payments: [{ Invoice: { InvoiceID: inv.InvoiceID }, Account: { Code: s.payment_account }, Date: day(o.updated_at), Amount: money(o.total_pence), Reference: o.stripe_payment_intent ?? `Order ${o.number}` }] },
    });
    await saveLink("payment", o.id, { xero_id: pay.Payments[0].PaymentID, xero_status: pay.Payments[0].Status });
    await db().from("xero_links").update({ xero_status: "PAID", amount_due_pence: 0 }).eq("entity", "invoice").eq("local_id", o.id);
  }
  return { status: "done", note };
}

/** Cancelled or refunded after it reached Xero: void it if nothing's been paid, otherwise raise a matching credit note. */
async function reverseInvoice(o: Order, link: Link, s: XeroSettings): Promise<Result> {
  if (link.xero_status === "VOIDED" || (await getLink("credit_note", o.id))) return { status: "done", note: "Already reversed in Xero" };
  const { Invoices: [inv] } = await xero<{ Invoices: XInvoice[] }>(`/Invoices/${link.xero_id}`);
  if (inv.AmountPaid === 0 && (inv.Status === "AUTHORISED" || inv.Status === "DRAFT" || inv.Status === "SUBMITTED")) {
    const res = await xero<{ Invoices: XInvoice[] }>("/Invoices", { method: "POST", body: { Invoices: [{ InvoiceID: inv.InvoiceID, Status: "VOIDED" }] } });
    await saveInvoiceLink(o.id, res.Invoices[0]);
    return { status: "done", note: `Invoice ${inv.InvoiceNumber} voided in Xero` };
  }
  const contact = o.channel === "trade" && o.account_id ? await syncTradeContact(o.account_id) : await retailContact(o, s);
  const cn = await xero<{ CreditNotes: { CreditNoteID: string; CreditNoteNumber: string; Total: number }[] }>("/CreditNotes", {
    method: "PUT", idempotencyKey: `credit-${o.id}`,
    body: { CreditNotes: [{ Type: "ACCRECCREDIT", Contact: { ContactID: contact }, Date: day(new Date()), Reference: `${o.status === "refunded" ? "Refund" : "Cancellation"} of ${inv.InvoiceNumber}`,
      LineAmountTypes: o.prices_include_vat ? "Inclusive" : "Exclusive", Status: "AUTHORISED", LineItems: await lineItems(o, s) }] },
  });
  const c = cn.CreditNotes[0];
  await saveLink("credit_note", o.id, { xero_id: c.CreditNoteID, xero_number: c.CreditNoteNumber, xero_status: "AUTHORISED" });
  const unpaid = inv.AmountDue;
  if (unpaid > 0) {
    // Part-paid: set the credit against what's still owed; the rest is a refund to make.
    await xero(`/CreditNotes/${c.CreditNoteID}/Allocations`, { method: "PUT", body: { Allocations: [{ Invoice: { InvoiceID: inv.InvoiceID }, Amount: Math.min(unpaid, c.Total), Date: day(new Date()) }] } });
  }
  return { status: "done", note: `Credit note ${c.CreditNoteNumber} raised in Xero.${o.channel === "retail" ? " Once the money's back with the customer in Stripe, record the refund against it in Xero." : ""}` };
}

/** Pull back payment status for invoices still open in Xero (trade invoices are paid by bank transfer, straight into Xero). */
export async function refreshOpenInvoices() {
  const { data: open } = await db().from("xero_links").select("local_id, xero_id, xero_status").eq("entity", "invoice").in("xero_status", ["AUTHORISED", "SUBMITTED"]).limit(100);
  if (!open?.length) return 0;
  const res = await xero<{ Invoices: XInvoice[] }>("/Invoices", { query: { IDs: open.map((o) => o.xero_id).join(","), summaryOnly: "true" } });
  let paid = 0;
  for (const inv of res.Invoices ?? []) {
    const row = open.find((o) => o.xero_id === inv.InvoiceID);
    if (!row) continue;
    await saveInvoiceLink(row.local_id, inv);
    if (inv.Status === "PAID" && row.xero_status !== "PAID") {
      paid++;
      const { data: o } = await db().from("orders").select("number, account_id").eq("id", row.local_id).single();
      if (o) await db().from("activities").insert({ account_id: o.account_id, order_id: row.local_id, kind: "system", body: `Invoice ${inv.InvoiceNumber} for order #${o.number} paid in Xero.` });
    }
  }
  return paid;
}

/* ---------------- Queue ---------------- */

export async function enqueue(kind: "contact" | "invoice" | "item", ids: string[]) {
  for (const id of ids) await db().rpc("xero_enqueue", { p_kind: kind, p_local_id: id });
}

/** Work through the queue for up to ~45 seconds (fits a serverless request and Xero's 60 calls a minute). */
export async function processQueue({ maxMs = 45_000, max = 200 } = {}) {
  const started = Date.now();
  const summary = { done: 0, skipped: 0, errors: 0, paidInXero: 0, stopped: null as string | null };
  if (!(await getConnection())) return { ...summary, stopped: "Xero isn't connected" };
  const finish = async (id: number, r: Result | Error, attempts: number) => {
    const now = new Date().toISOString();
    if (r instanceof Error) {
      summary.errors++;
      await db().from("xero_queue").update({ status: "error", attempts: attempts + 1, last_error: r.message.slice(0, 1000), updated_at: now }).eq("id", id);
    } else {
      summary[r.status === "done" ? "done" : "skipped"]++;
      await db().from("xero_queue").update({ status: r.status, attempts: attempts + 1, last_error: null, note: r.note ?? null, updated_at: now }).eq("id", id);
    }
  };
  try {
    let handled = 0;
    while (handled < max && Date.now() - started < maxMs) {
      const { data: jobs } = await db().from("xero_queue").select("id, kind, local_id, attempts").eq("status", "pending").lte("run_after", new Date().toISOString())
        .order("kind", { ascending: false }).order("id").limit(50); // items first, then invoices, then contacts
      if (!jobs?.length) break;
      const items = jobs.filter((j) => j.kind === "item");
      if (items.length) {
        const results = await syncItems(items.map((j) => j.local_id));
        for (const j of items) await finish(j.id, results.get(j.local_id) ?? new Error("No result from Xero"), j.attempts);
        handled += items.length;
        continue;
      }
      for (const j of jobs) {
        if (Date.now() - started > maxMs) break;
        try {
          const r = j.kind === "invoice" ? await syncInvoice(j.local_id) : (await syncTradeContact(j.local_id), { status: "done" as const });
          await finish(j.id, r, j.attempts);
        } catch (e) {
          if (e instanceof XeroError && e.status === 429) throw e;
          if (e instanceof NotConnected) throw e;
          await finish(j.id, e as Error, j.attempts);
        }
        handled++;
      }
    }
    summary.paidInXero = await refreshOpenInvoices();
  } catch (e) {
    if (e instanceof XeroError && e.status === 429) {
      await db().from("xero_queue").update({ run_after: new Date(Date.now() + (e.retryAfter ?? 60) * 1000).toISOString() }).eq("status", "pending");
      summary.stopped = `Xero asked us to slow down; the rest will go in about ${Math.ceil((e.retryAfter ?? 60) / 60)} minute(s).`;
    } else summary.stopped = (e as Error).message;
  }
  return summary;
}

/** Outstanding money in Xero for the orders we've sent (for the admin overview and the owner app). */
export async function receivables() {
  const { data } = await db().from("xero_links").select("amount_due_pence, due_date").eq("entity", "invoice").in("xero_status", ["AUTHORISED", "SUBMITTED"]);
  const today = day(new Date());
  const rows = data ?? [];
  const overdue = rows.filter((r) => r.due_date && r.due_date < today && (r.amount_due_pence ?? 0) > 0);
  return {
    outstanding_pence: rows.reduce((n, r) => n + (r.amount_due_pence ?? 0), 0), open_invoices: rows.length,
    overdue_pence: overdue.reduce((n, r) => n + (r.amount_due_pence ?? 0), 0), overdue_invoices: overdue.length,
  };
}

export const xeroInvoiceUrl = (invoiceId: string) => `https://go.xero.com/AccountsReceivable/View.aspx?InvoiceID=${invoiceId}`;
