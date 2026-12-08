import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/adminAuth";

export async function POST(request: NextRequest) {
  const access = await requireAdmin(request);
  if ("response" in access) return access.response;
  return NextResponse.json({ error: "Taxonomy review is disabled until a persistent, source-backed review queue is configured." }, { status: 501 });
}
