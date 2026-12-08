import "server-only";
import { createClient } from "@supabase/supabase-js";

export function getServiceSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey || supabaseUrl.includes("your-project") || serviceKey.includes("your-service-role-key")) return null;
  try {
    const parsed = new URL(supabaseUrl);
    if (!/https?:/.test(parsed.protocol)) return null;
    return createClient(supabaseUrl, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  } catch { return null; }
}
