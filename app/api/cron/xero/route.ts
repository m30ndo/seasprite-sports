import { NextResponse } from "next/server";
import { processQueue, xeroSettings } from "@/lib/xero/sync";

export const maxDuration = 60;

/** Runs every few minutes (Vercel Cron). Vercel sends "Authorization: Bearer $CRON_SECRET". */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  if (!(await xeroSettings()).auto_sync) return NextResponse.json({ skipped: "Automatic Xero sync is switched off" });
  return NextResponse.json(await processQueue());
}
