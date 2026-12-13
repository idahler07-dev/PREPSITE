import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Temporary speed check: which commit this deployment was built from. */
export function GET() {
  return NextResponse.json({ commit: process.env.VERCEL_GIT_COMMIT_SHA ?? null }, { headers: { "Cache-Control": "no-store" } });
}
