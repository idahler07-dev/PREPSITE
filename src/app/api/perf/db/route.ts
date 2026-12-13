import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Temporary speed check: which region this server runs in and how long one tiny database query takes. */
export async function GET() {
  const ms: number[] = [];
  for (let i = 0; i < 6; i++) {
    const start = performance.now();
    await db.$queryRaw`SELECT 1`;
    ms.push(Math.round(performance.now() - start));
  }
  return NextResponse.json({ region: process.env.VERCEL_REGION ?? null, ms }, { headers: { "Cache-Control": "no-store" } });
}
