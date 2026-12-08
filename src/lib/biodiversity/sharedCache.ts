import "server-only";
import { createClient } from "@supabase/supabase-js";

type CacheRecord<T> = { value: T; expiresAt: number };
const local = new Map<string, CacheRecord<unknown>>();
const inflight = new Map<string, Promise<unknown>>();
const TABLE = "biodiversity_cache";

function supabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || url.includes("your-project") || key.includes("your-service-role-key")) return null;
  try { new URL(url); return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } }); } catch { return null; }
}

export async function cachedSourceJson<T>(key: string, ttlMs: number, fetcher: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const hit = local.get(key) as CacheRecord<T> | undefined;
  if (hit && hit.expiresAt > now) return hit.value;
  const active = inflight.get(key);
  if (active) return active as Promise<T>;
  const task = (async () => {
    const db = supabase();
    if (db) {
      try {
        const { data } = await db.from(TABLE).select("payload,expires_at").eq("cache_key", key).maybeSingle();
        if (data && Date.parse(data.expires_at) > Date.now()) {
          local.set(key, { value: data.payload, expiresAt: Date.parse(data.expires_at) });
          return data.payload as T;
        }
      } catch { /* Optional shared cache: continue with the external source. */ }
    }
    const value = await fetcher();
    const expiresAt = Date.now() + ttlMs;
    local.set(key, { value, expiresAt });
    if (local.size > 2000) for (const [storedKey, record] of local) if (record.expiresAt <= Date.now()) local.delete(storedKey);
    if (db) {
      try {
        await db.from(TABLE).upsert({ cache_key: key, payload: value, expires_at: new Date(expiresAt).toISOString() }, { onConflict: "cache_key" });
      } catch { /* Shared cache failures never take the data source offline. */ }
    }
    return value;
  })();
  inflight.set(key, task);
  try { return await task; } finally { inflight.delete(key); }
}

export async function invalidateBiodiversityCache(prefix = "") {
  for (const key of local.keys()) if (!prefix || key.startsWith(prefix)) local.delete(key);
  const db = supabase();
  if (!db) return { shared: false, deleted: 0 };
  const query = db.from(TABLE).delete();
  const { data, error } = prefix ? await query.gte("cache_key", prefix).lt("cache_key", `${prefix}\uffff`).select("cache_key") : await query.select("cache_key");
  if (error) throw error;
  return { shared: true, deleted: data?.length ?? 0 };
}
