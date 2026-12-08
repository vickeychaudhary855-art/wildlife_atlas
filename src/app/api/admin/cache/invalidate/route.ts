import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { invalidateBiodiversityCache } from "@/lib/biodiversity/sharedCache";

export async function POST(request: NextRequest) {
  const secret = process.env.BIODIVERSITY_CACHE_INVALIDATION_TOKEN;
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!secret || supplied.length !== secret.length || !timingSafeEqual(Buffer.from(supplied), Buffer.from(secret))) {
    return NextResponse.json({ error: "Cache invalidation is not configured or authorized." }, { status: 403 });
  }
  const body = await request.json().catch(() => ({})) as { prefix?: string };
  if (body.prefix && (typeof body.prefix !== "string" || body.prefix.length > 300)) return NextResponse.json({ error: "Invalid cache key prefix." }, { status: 400 });
  try { return NextResponse.json(await invalidateBiodiversityCache(body.prefix ?? "")); }
  catch { return NextResponse.json({ error: "Shared cache invalidation failed." }, { status: 503 }); }
}
