import { NextResponse } from "next/server";
import { retryWebhooks } from "@/lib/webhooks";

export const maxDuration = 60;

/** Every minute (Vercel Cron): resend stock updates that trade clients' servers didn't accept. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  return NextResponse.json(await retryWebhooks());
}
