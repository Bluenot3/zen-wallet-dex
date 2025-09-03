import { NextResponse } from "next/server";
import { headers } from "next/headers";

export async function GET() {
  const h = headers();
  const referer = h.get("origin") || "";
  const allowed = (process.env.NEXT_PUBLIC_ALLOWED_PARENT_ORIGINS || "")
    .split(",").map(s => s.trim()).filter(Boolean);
  if (allowed.length && !allowed.includes(referer)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  // For now, demo returns empty session. Replace with real token decode later.
  return NextResponse.json({ address: null, roles: [] });
}
