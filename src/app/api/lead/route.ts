import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();

  const webhookUrl = process.env.GHL_WEBHOOK_URL;

  if (!webhookUrl) {
    console.warn("GHL_WEBHOOK_URL is not set — lead was not forwarded:", body);
    return NextResponse.json({ ok: true, forwarded: false });
  }

  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    return NextResponse.json(
      { ok: false, error: "Failed to forward lead" },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, forwarded: true });
}
