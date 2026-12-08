import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit, getGBIFOccurrencePoints, RateLimitError, requestAddress } from "@/lib/biodiversity/gbif";

export async function GET(request: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  try {
    enforceRateLimit(requestAddress(request.headers));
    const { key } = await params;
    if (!/^\d{1,12}$/.test(key)) return NextResponse.json({ error: "A valid GBIF taxon key is required." }, { status: 400 });
    const limit = Math.max(1, Math.min(300, Number.parseInt(request.nextUrl.searchParams.get("limit") ?? "100", 10) || 100));
    const offset = Math.max(0, Math.min(99_999, Number.parseInt(request.nextUrl.searchParams.get("offset") ?? "0", 10) || 0));
    const country = (request.nextUrl.searchParams.get("country") ?? "").toUpperCase();
    const bbox = request.nextUrl.searchParams.get("bbox") ?? undefined;
    if (country && !/^[A-Z]{2}$/.test(country)) return NextResponse.json({ error: "Country filters must use a two-letter country code." }, { status: 400 });
    if (bbox) {
      const bounds = bbox.split(",").map(Number);
      if (bounds.length !== 4 || !bounds.every(Number.isFinite) || bounds[0] < -180 || bounds[2] > 180 || bounds[1] < -90 || bounds[3] > 90 || bounds[0] >= bounds[2] || bounds[1] >= bounds[3]) return NextResponse.json({ error: "Bounding boxes must use west,south,east,north coordinates within valid longitude and latitude ranges." }, { status: 400 });
    }
    const data = await getGBIFOccurrencePoints(key, { limit, offset, country, bbox });
    return NextResponse.json(data, { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" } });
  } catch (error) {
    if (error instanceof RateLimitError) return NextResponse.json({ error: error.message }, { status: 429, headers: { "Retry-After": "60" } });
    return NextResponse.json({ error: "GBIF occurrence locations are temporarily unavailable." }, { status: 503 });
  }
}
