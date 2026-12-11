#!/usr/bin/env node
// A practice copy of Xero for local testing: OAuth sign-in, token refresh, and the Accounting API endpoints the platform uses,
// with Xero's main validation rules (unique contact names, 30-character item codes, VAT maths, payments, voids, credit notes,
// idempotency keys, 60 calls a minute). Data lives in memory and is lost on restart.
//
//   node scripts/xero-mock.mjs            (listens on http://localhost:4545)
//   XERO_AUTHORIZE_URL=http://localhost:4545/authorize XERO_IDENTITY_URL=http://localhost:4545 XERO_API_URL=http://localhost:4545
//   XERO_CLIENT_ID=mock-client XERO_CLIENT_SECRET=mock-secret
//
// Test helpers: GET /_mock/state, POST /_mock/pay/<InvoiceID> (customer pays by bank transfer in Xero), POST /_mock/expire (expire tokens).
import { createServer } from "node:http";
import { randomUUID, randomBytes } from "node:crypto";

const PORT = Number(process.env.PORT || 4545);
const CLIENT_ID = process.env.MOCK_CLIENT_ID || "mock-client";
const CLIENT_SECRET = process.env.MOCK_CLIENT_SECRET || "mock-secret";
const TOKEN_SECONDS = Number(process.env.MOCK_TOKEN_SECONDS || 1800);
const RATE = Number(process.env.MOCK_RATE_PER_MIN || 60);
const TENANT = { id: randomUUID(), tenantId: randomUUID(), tenantType: "ORGANISATION", tenantName: "Seasprite Ltd (practice)" };

const codes = new Map(); // code -> { redirect_uri, scope }
const access = new Map(); // token -> expiresAt
const refresh = new Set();
let connected = true;
const idem = new Map();
const calls = [];
const db = {
  accounts: [
    { AccountID: randomUUID(), Code: "090", Name: "Business Bank Account", Type: "BANK", Class: "ASSET", Status: "ACTIVE", EnablePaymentsToAccount: false },
    { AccountID: randomUUID(), Code: "095", Name: "Stripe", Type: "BANK", Class: "ASSET", Status: "ACTIVE", EnablePaymentsToAccount: false },
    { AccountID: randomUUID(), Code: "200", Name: "Sales", Type: "REVENUE", Class: "REVENUE", Status: "ACTIVE" },
    { AccountID: randomUUID(), Code: "201", Name: "Sales - Trade", Type: "REVENUE", Class: "REVENUE", Status: "ACTIVE" },
    { AccountID: randomUUID(), Code: "260", Name: "Other Revenue", Type: "OTHERINCOME", Class: "REVENUE", Status: "ACTIVE" },
    { AccountID: randomUUID(), Code: "310", Name: "Cost of Goods Sold", Type: "DIRECTCOSTS", Class: "EXPENSE", Status: "ACTIVE" },
  ],
  contacts: [], items: [], invoices: [], payments: [], creditNotes: [],
};
const TAX = { OUTPUT2: 0.2, ZERORATEDOUTPUT: 0, EXEMPTOUTPUT: 0, NONE: 0 };

const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const xdate = (d) => `/Date(${new Date(d + "T00:00:00Z").getTime()}+0000)/`;
const send = (res, status, body, headers = {}) => { res.writeHead(status, { "content-type": "application/json", ...headers }); res.end(body === undefined ? "" : JSON.stringify(body)); };
const invalid = (res, type, elements) => send(res, 400, { ErrorNumber: 10, Type: "ValidationException", Message: "A validation exception occurred", Elements: elements });
const ve = (msg) => ({ ValidationErrors: [{ Message: msg }] });
const where = (q, list) => {
  const m = q && q.match(/^(\w+)=="(.*)"$/);
  if (!m) return list;
  const [, field, value] = m;
  return list.filter((x) => String(x[field] ?? "").toLowerCase() === value.replace(/\\"/g, '"').toLowerCase());
};

function totals(inv) {
  let sub = 0, tax = 0;
  for (const l of inv.LineItems) {
    const rate = TAX[l.TaxType] ?? 0;
    const amount = r2(l.Quantity * l.UnitAmount);
    l.LineAmount = amount;
    // Like Xero: a TaxAmount sent on the line is used as given (it may differ from the calculated tax by rounding only).
    const calc = inv.LineAmountTypes === "Inclusive" ? r2(amount - amount / (1 + rate)) : r2(amount * rate);
    if (typeof l.TaxAmount === "number" && Math.abs(l.TaxAmount - calc) > 0.05) throw new Error(`TaxAmount ${l.TaxAmount} is too far from the calculated tax ${calc}`);
    const t = typeof l.TaxAmount === "number" ? l.TaxAmount : calc;
    l.TaxAmount = t; tax += t; sub += inv.LineAmountTypes === "Inclusive" ? amount - t : amount;
  }
  inv.SubTotal = r2(sub); inv.TotalTax = r2(tax); inv.Total = r2(sub + tax);
  const paid = db.payments.filter((p) => p.Invoice.InvoiceID === inv.InvoiceID && p.Status === "AUTHORISED").reduce((n, p) => n + p.Amount, 0);
  const credited = (inv.CreditNotes ?? []).reduce((n, c) => n + c.AppliedAmount, 0);
  inv.AmountPaid = r2(paid); inv.AmountCredited = r2(credited);
  inv.AmountDue = inv.Status === "VOIDED" ? 0 : r2(inv.Total - paid - credited);
  if (inv.Status === "AUTHORISED" && inv.AmountDue === 0 && inv.Total > 0) inv.Status = "PAID";
}
const pub = (inv) => ({ ...inv, DueDate: xdate(inv.DueDateString.slice(0, 10)), Date: xdate(inv.DateString.slice(0, 10)) });

function lineErrors(lines) {
  const errs = [];
  if (!Array.isArray(lines) || !lines.length) errs.push("Invoice must have at least one line item");
  for (const l of lines ?? []) {
    if (!l.Description && !l.ItemCode) errs.push("Description must be specified.");
    if (l.AccountCode && !db.accounts.some((a) => a.Code === l.AccountCode)) errs.push(`Account code '${l.AccountCode}' is not a valid code for this document.`);
    if (l.TaxType && !(l.TaxType in TAX)) errs.push(`The TaxType code '${l.TaxType}' does not exist or cannot be used for this type of transaction.`);
    if (l.ItemCode && !db.items.some((i) => i.Code === l.ItemCode)) errs.push(`Item code '${l.ItemCode}' is not valid`);
  }
  return errs;
}

const handlers = {
  "GET /authorize": (req, res, url) => {
    const p = url.searchParams;
    if (p.get("client_id") !== CLIENT_ID) return send(res, 400, { error: "unauthorized_client" });
    if (p.get("response_type") !== "code" || !p.get("redirect_uri")) return send(res, 400, { error: "invalid_request" });
    const scopes = (p.get("scope") || "").split(" ");
    if (scopes.includes("accounting.transactions")) return send(res, 400, { error: "invalid_scope", error_description: "accounting.transactions is not available to new apps; use granular scopes" });
    const code = randomBytes(16).toString("hex");
    codes.set(code, { redirect_uri: p.get("redirect_uri"), scope: p.get("scope") });
    connected = true;
    res.writeHead(302, { location: `${p.get("redirect_uri")}?code=${code}&state=${encodeURIComponent(p.get("state") || "")}&scope=${encodeURIComponent(p.get("scope") || "")}` });
    res.end();
  },
  "POST /connect/token": (req, res, url, body) => {
    const auth = req.headers.authorization || "";
    if (auth !== "Basic " + Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64")) return send(res, 400, { error: "invalid_client" });
    const p = new URLSearchParams(body);
    let scope;
    if (p.get("grant_type") === "authorization_code") {
      const c = codes.get(p.get("code"));
      if (!c || c.redirect_uri !== p.get("redirect_uri")) return send(res, 400, { error: "invalid_grant" });
      codes.delete(p.get("code")); scope = c.scope;
    } else if (p.get("grant_type") === "refresh_token") {
      if (!refresh.has(p.get("refresh_token"))) return send(res, 400, { error: "invalid_grant" });
      refresh.delete(p.get("refresh_token")); // refresh tokens rotate: the old one is now dead
    } else return send(res, 400, { error: "unsupported_grant_type" });
    const at = "at_" + randomBytes(16).toString("hex"), rt = "rt_" + randomBytes(16).toString("hex");
    access.set(at, Date.now() + TOKEN_SECONDS * 1000); refresh.add(rt);
    send(res, 200, { access_token: at, refresh_token: rt, expires_in: TOKEN_SECONDS, token_type: "Bearer", scope });
  },
  "GET /connections": (req, res) => send(res, 200, connected ? [{ ...TENANT, createdDateUtc: new Date().toISOString() }] : []),
  "DELETE /connections/:id": (req, res, url, body, [id]) => { if (id !== TENANT.id) return send(res, 404, {}); connected = false; send(res, 204); },

  "GET /Accounts": (req, res) => send(res, 200, { Accounts: db.accounts }),
  "GET /Contacts": (req, res, url) => send(res, 200, { Contacts: where(url.searchParams.get("where"), db.contacts) }),
  "POST /Contacts": (req, res, url, body) => {
    const out = [];
    for (const c of JSON.parse(body).Contacts) {
      const existing = c.ContactID && db.contacts.find((x) => x.ContactID === c.ContactID);
      if (c.ContactID && !existing) return invalid(res, "", [ve("Contact not found")]);
      const name = c.Name ?? existing?.Name;
      if (!name) return invalid(res, "", [ve("The contact name must be specified.")]);
      if (db.contacts.some((x) => x !== existing && x.Name.toLowerCase() === name.toLowerCase()))
        return invalid(res, "", [ve(`The contact name ${name} is already assigned to another contact. The contact name must be unique across all active contacts.`)]);
      const rec = existing ?? { ContactID: randomUUID(), ContactStatus: "ACTIVE" };
      Object.assign(rec, c, { UpdatedDateUTC: new Date().toISOString() });
      if (!existing) db.contacts.push(rec);
      out.push(rec);
    }
    send(res, 200, { Contacts: out });
  },
  "POST /Items": (req, res, url, body) => {
    const summarize = url.searchParams.get("summarizeErrors") !== "false";
    const out = [];
    for (const it of JSON.parse(body).Items) {
      const errs = [];
      const existing = it.ItemID ? db.items.find((x) => x.ItemID === it.ItemID) : null;
      if (!it.Code) errs.push("Item code must be specified");
      if (it.Code && it.Code.length > 30) errs.push("The Item Code must not be more than 30 characters long.");
      if (it.Name && it.Name.length > 50) errs.push("The Name must not be more than 50 characters long.");
      if (it.Code && db.items.some((x) => x !== existing && x.Code === it.Code)) errs.push(`Item code '${it.Code}' already exists`);
      if (it.SalesDetails?.AccountCode && !db.accounts.some((a) => a.Code === it.SalesDetails.AccountCode)) errs.push(`Account code '${it.SalesDetails.AccountCode}' is not valid`);
      if (errs.length) { if (summarize) return invalid(res, "", [ve(errs.join(" "))]); out.push({ ...it, ValidationErrors: errs.map((Message) => ({ Message })) }); continue; }
      const rec = existing ?? { ItemID: randomUUID() };
      Object.assign(rec, it, { UpdatedDateUTC: new Date().toISOString() });
      if (!existing) db.items.push(rec);
      out.push(rec);
    }
    send(res, 200, { Items: out });
  },
  "GET /Invoices": (req, res, url) => {
    const ids = url.searchParams.get("IDs")?.split(",");
    send(res, 200, { Invoices: (ids ? db.invoices.filter((i) => ids.includes(i.InvoiceID)) : db.invoices).map(pub) });
  },
  "GET /Invoices/:id": (req, res, url, body, [id]) => {
    const inv = db.invoices.find((i) => i.InvoiceID === id || i.InvoiceNumber === id);
    inv ? send(res, 200, { Invoices: [pub(inv)] }) : send(res, 404, { Message: "Invoice not found" });
  },
  "POST /Invoices": (req, res, url, body) => {
    const out = [];
    for (const i of JSON.parse(body).Invoices) {
      const existing = i.InvoiceID && db.invoices.find((x) => x.InvoiceID === i.InvoiceID);
      if (i.InvoiceID && !existing) return invalid(res, "", [ve("Invoice not found")]);
      if (existing && i.Status === "VOIDED") {
        if (existing.AmountPaid > 0 || existing.AmountCredited > 0) return invalid(res, "", [ve("Invoice cannot be voided as it has payments or credit notes allocated")]);
        existing.Status = "VOIDED"; totals(existing); out.push(pub(existing)); continue;
      }
      if (existing && (existing.Status === "PAID" || existing.Status === "VOIDED")) return invalid(res, "", [ve(`Invoice not of valid status for modification. This document cannot be edited as it has a status of ${existing.Status}.`)]);
      if (existing && existing.AmountPaid > 0) return invalid(res, "", [ve("This document cannot be edited as it has a payment or credit note allocated to it.")]);
      const errs = [];
      const contact = db.contacts.find((c) => c.ContactID === i.Contact?.ContactID);
      if (!contact) errs.push("A Contact must be specified for this type of transaction");
      if (i.Type !== "ACCREC") errs.push("Only ACCREC is supported by this practice copy");
      if (i.InvoiceNumber && db.invoices.some((x) => x !== existing && x.InvoiceNumber === i.InvoiceNumber && x.Status !== "VOIDED")) errs.push("Invoice # must be unique.");
      if (!["Inclusive", "Exclusive", "NoTax"].includes(i.LineAmountTypes)) errs.push("LineAmountTypes is not valid");
      errs.push(...lineErrors(i.LineItems));
      if (errs.length) return invalid(res, "", [ve(errs.join(" "))]);
      const rec = existing ?? { InvoiceID: randomUUID(), CreditNotes: [] };
      Object.assign(rec, i, { DateString: i.Date + "T00:00:00", DueDateString: (i.DueDate || i.Date) + "T00:00:00", Status: i.Status || "DRAFT",
        LineItems: i.LineItems.map((l) => ({ LineItemID: randomUUID(), ...l })), Contact: { ContactID: contact.ContactID, Name: contact.Name }, UpdatedDateUTC: new Date().toISOString() });
      if (!rec.InvoiceNumber) rec.InvoiceNumber = `INV-${String(db.invoices.length + 1).padStart(4, "0")}`;
      totals(rec);
      if (!existing) db.invoices.push(rec);
      out.push(pub(rec));
    }
    send(res, 200, { Invoices: out });
  },
  "PUT /Payments": (req, res, url, body) => {
    const out = [];
    for (const p of JSON.parse(body).Payments) {
      const inv = db.invoices.find((i) => i.InvoiceID === p.Invoice?.InvoiceID);
      const acct = db.accounts.find((a) => a.Code === p.Account?.Code || a.AccountID === p.Account?.AccountID);
      const errs = [];
      if (!inv) errs.push("Invoice could not be found");
      else if (inv.Status !== "AUTHORISED") errs.push(`Payment cannot be applied to an invoice with status ${inv.Status}`);
      if (!acct) errs.push("Account could not be found");
      else if (acct.Type !== "BANK" && !acct.EnablePaymentsToAccount) errs.push("Payments can only be made to bank accounts or accounts that allow payments");
      if (inv && p.Amount > inv.AmountDue + 0.001) errs.push("Payment amount exceeds the amount outstanding on this document");
      if (errs.length) return invalid(res, "", [ve(errs.join(" "))]);
      const rec = { PaymentID: randomUUID(), Status: "AUTHORISED", ...p };
      db.payments.push(rec); totals(inv); out.push(rec);
    }
    send(res, 200, { Payments: out });
  },
  "PUT /CreditNotes": (req, res, url, body) => {
    const out = [];
    for (const c of JSON.parse(body).CreditNotes) {
      const contact = db.contacts.find((x) => x.ContactID === c.Contact?.ContactID);
      const errs = lineErrors(c.LineItems);
      if (!contact) errs.push("A Contact must be specified for this type of transaction");
      if (errs.length) return invalid(res, "", [ve(errs.join(" "))]);
      const rec = { CreditNoteID: randomUUID(), CreditNoteNumber: `CN-${String(db.creditNotes.length + 1).padStart(4, "0")}`, ...c, Allocations: [] };
      totals(rec); rec.RemainingCredit = rec.Total;
      db.creditNotes.push(rec); out.push(rec);
    }
    send(res, 200, { CreditNotes: out });
  },
  "PUT /CreditNotes/:id/Allocations": (req, res, url, body, [id]) => {
    const cn = db.creditNotes.find((c) => c.CreditNoteID === id);
    if (!cn) return send(res, 404, { Message: "Credit note not found" });
    for (const a of JSON.parse(body).Allocations) {
      const inv = db.invoices.find((i) => i.InvoiceID === a.Invoice?.InvoiceID);
      if (!inv) return invalid(res, "", [ve("Invoice could not be found")]);
      if (a.Amount > cn.RemainingCredit + 0.001 || a.Amount > inv.AmountDue + 0.001) return invalid(res, "", [ve("Allocation amount is more than the amount remaining")]);
      cn.RemainingCredit = r2(cn.RemainingCredit - a.Amount); cn.Allocations.push(a);
      inv.CreditNotes.push({ CreditNoteID: id, AppliedAmount: a.Amount }); totals(inv);
    }
    send(res, 200, { Allocations: JSON.parse(body).Allocations });
  },

  "GET /_mock/state": (req, res) => send(res, 200, { ...db, calls: calls.length }),
  "POST /_mock/pay/:id": (req, res, url, body, [id]) => {
    const inv = db.invoices.find((i) => i.InvoiceID === id);
    if (!inv || inv.Status !== "AUTHORISED") return send(res, 400, { Message: "Not payable" });
    db.payments.push({ PaymentID: randomUUID(), Status: "AUTHORISED", Invoice: { InvoiceID: id }, Account: { Code: "090" }, Amount: inv.AmountDue, Reference: "Bank transfer" });
    totals(inv); send(res, 200, pub(inv));
  },
  "POST /_mock/expire": (req, res) => { for (const k of access.keys()) access.set(k, 0); send(res, 200, { expired: access.size }); },
};

const routes = Object.entries(handlers).map(([key, fn]) => {
  const [method, path] = key.split(" ");
  return { method, re: new RegExp("^" + path.replace(/:\w+/g, "([^/]+)") + "$"), fn, api: /^\/[A-Z]/.test(path) };
});

createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    let path = url.pathname;
    const isApi = path.startsWith("/api.xro/2.0/");
    if (isApi) path = path.slice("/api.xro/2.0".length);
    const route = routes.find((r) => r.method === req.method && r.re.test(path) && r.api === isApi);
    if (!route) return send(res, 404, { Message: `No such endpoint in the practice copy: ${req.method} ${url.pathname}` });
    if (isApi || path.startsWith("/connections")) {
      const token = (req.headers.authorization || "").replace(/^Bearer /, "");
      if (!access.has(token) || access.get(token) < Date.now()) return send(res, 401, { Type: null, Title: "Unauthorized", Status: 401, Detail: "TokenExpired: token expired" });
      if (isApi) {
        if (!connected || req.headers["xero-tenant-id"] !== TENANT.tenantId) return send(res, 403, { Title: "Forbidden", Detail: "AuthenticationUnsuccessful" });
        const now = Date.now();
        while (calls.length && calls[0] < now - 60_000) calls.shift();
        if (calls.length >= RATE) return send(res, 429, { Title: "Too Many Requests" }, { "retry-after": "20", "x-rate-limit-problem": "minute" });
        calls.push(now);
        const key = req.headers["idempotency-key"];
        if (key && idem.has(`${req.method} ${path} ${key}`)) { const [s, b] = idem.get(`${req.method} ${path} ${key}`); return send(res, s, b); }
        if (key) { const orig = res.end.bind(res); let status = 200; const wh = res.writeHead.bind(res); res.writeHead = (s, h) => { status = s; return wh(s, h); }; res.end = (b) => { if (status < 300) idem.set(`${req.method} ${path} ${key}`, [status, b ? JSON.parse(b) : undefined]); return orig(b); }; }
      }
    }
    try { route.fn(req, res, url, body, path.match(route.re).slice(1)); }
    catch (e) { send(res, 400, { Message: `Bad request: ${e.message}` }); }
  });
}).listen(PORT, () => console.log(`Practice Xero on http://localhost:${PORT} (tenant ${TENANT.tenantName})`));
