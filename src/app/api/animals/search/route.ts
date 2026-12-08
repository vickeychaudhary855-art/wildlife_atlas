import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ error: "This sample-data search endpoint has been retired. Use /api/species/search for live taxonomy results." }, { status: 410 });
}
