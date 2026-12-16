"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireEdit } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { xero, getConnection } from "@/lib/xero/client";
import { enqueue, processQueue, xeroSettings } from "@/lib/xero/sync";

const done = (q = "") => { revalidatePath("/admin/xero"); redirect(`/admin/xero${q}`); };

export async function syncNow() {
  await requireEdit("xero");
  const r = await processQueue();
  done(`?ran=${encodeURIComponent(JSON.stringify(r))}`);
}

export async function sendAll(kind: "item" | "contact" | "invoice", fd: FormData) {
  await requireEdit("xero");
  const sb = supabaseAdmin();
  let ids: string[] = [];
  if (kind === "item") ids = ((await sb.from("variants").select("id").eq("active", true)).data ?? []).map((r) => r.id);
  if (kind === "contact") ids = ((await sb.from("trade_accounts").select("id").eq("status", "approved")).data ?? []).map((r) => r.id);
  if (kind === "invoice") {
    const since = String(fd.get("since") || "") || new Date(Date.now() - 30 * 86400_000).toISOString().slice(0, 10);
    ids = ((await sb.from("orders").select("id").gte("created_at", since)).data ?? []).map((r) => r.id);
  }
  await enqueue(kind, ids);
  done(`?queued=${ids.length}`);
}

export async function retryJob(id: number) {
  await requireEdit("xero");
  await supabaseAdmin().from("xero_queue").update({ status: "pending", run_after: new Date().toISOString() }).eq("id", id);
  done();
}

export async function retryErrors() {
  await requireEdit("xero");
  await supabaseAdmin().from("xero_queue").update({ status: "pending", run_after: new Date().toISOString() }).eq("status", "error");
  done();
}

export async function saveXeroSettings(fd: FormData) {
  await requireEdit("xero");
  const cur = await xeroSettings();
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  await supabaseAdmin().from("settings").upsert({ key: "xero", value: {
    ...cur,
    auto_sync: fd.get("auto_sync") === "on", sync_items: fd.get("sync_items") === "on",
    sales_account: s("sales_account") || cur.sales_account, shipping_account: s("shipping_account") || cur.shipping_account,
    payment_account: s("payment_account"), retail_contact: s("retail_contact") === "single" ? "single" : "per_customer",
    invoice_prefix: s("invoice_prefix").slice(0, 10),
  } });
  done("?saved=1");
}

export async function disconnectXero() {
  await requireEdit("xero");
  const conn = await getConnection();
  if (conn) {
    try {
      const list = await xero<{ id: string; tenantId: string }[]>("/connections");
      const c = (Array.isArray(list) ? list : []).find((x) => x.tenantId === conn.tenant_id);
      if (c) await xero(`/connections/${c.id}`, { method: "DELETE" });
    } catch { /* already revoked in Xero: just forget it here */ }
  }
  await supabaseAdmin().from("xero_connection").delete().eq("id", 1);
  done("?disconnected=1");
}
