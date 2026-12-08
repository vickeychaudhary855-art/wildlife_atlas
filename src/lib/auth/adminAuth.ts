import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase/server";

export async function requireAdmin(request: NextRequest) {
  const service = getServiceSupabase();
  if (!service) return { response: NextResponse.json({ error: "Administrative services are not configured." }, { status: 503 }) } as const;
  const authorization = request.headers.get("authorization") ?? "";
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return { response: NextResponse.json({ error: "Authentication is required." }, { status: 401 }) } as const;
  const { data, error } = await service.auth.getUser(token);
  if (error || !data.user) return { response: NextResponse.json({ error: "Authentication is invalid or expired." }, { status: 401 }) } as const;
  if (data.user.app_metadata?.role !== "admin") return { response: NextResponse.json({ error: "Administrator access is required." }, { status: 403 }) } as const;
  return { user: data.user, service } as const;
}
