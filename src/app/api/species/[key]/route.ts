import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit, getGBIFDetail, RateLimitError, requestAddress } from "@/lib/biodiversity/gbif";

export async function GET(request: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  try {
    enforceRateLimit(requestAddress(request.headers));
    const { key } = await params;
    const detail = await getGBIFDetail(key);
    if (!detail) return NextResponse.json({ error: "Accepted animal species not found." }, { status: 404 });
    return NextResponse.json(detail, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
  } catch (error) {
    if (error instanceof RateLimitError) return NextResponse.json({ error: error.message }, { status: 429 });
    return NextResponse.json({ error: "Species service is temporarily unavailable." }, { status: 503 });
  }
}
