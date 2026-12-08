import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit, RateLimitError, requestAddress, searchGBIF, searchGBIFByClass } from "@/lib/biodiversity/gbif";

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 120);
  const page = Math.max(1, Math.min(1000, Number.parseInt(request.nextUrl.searchParams.get("page") ?? "1", 10) || 1));
  const pageSize = Math.max(1, Math.min(50, Number.parseInt(request.nextUrl.searchParams.get("limit") ?? "20", 10) || 20));
  const taxonomicClass = (request.nextUrl.searchParams.get("class") ?? "").trim().slice(0, 40);
  if (q.length < 2 && !taxonomicClass) return NextResponse.json({ results: [], count: 0, page, pageSize, message: "Enter at least two characters to search." });
  if (taxonomicClass && !/^[\p{L}-]{2,40}$/u.test(taxonomicClass)) return NextResponse.json({ error: "Invalid taxonomic class filter." }, { status: 400 });
  try {
    enforceRateLimit(requestAddress(request.headers));
    const extinctOnly = request.nextUrl.searchParams.get("extinct") === "true";
    const result = q.length >= 2 ? await searchGBIF(q, page, pageSize, taxonomicClass || undefined, extinctOnly) : await searchGBIFByClass(taxonomicClass, page, pageSize, extinctOnly);
    return NextResponse.json(result, { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" } });
  } catch (error) {
    if (error instanceof RateLimitError) return NextResponse.json({ error: error.message }, { status: 429, headers: { "Retry-After": "60" } });
    return NextResponse.json({ results: [], count: 0, page, pageSize, fallback: true, error: "Species service is temporarily unavailable." }, { status: 503 });
  }
}
