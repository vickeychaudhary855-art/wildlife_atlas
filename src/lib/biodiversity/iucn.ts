import "server-only";

const API = "https://api.iucnredlist.org/api/v4";
const CACHE_TTL = 12 * 60 * 60 * 1000;
const cache = new Map<string, { expires: number; value: IUCNAssessment | null }>();
const pending = new Map<string, Promise<IUCNAssessment | null>>();

export type IUCNAssessment = {
  code: string;
  assessmentDate: string | null;
  url: string;
  scope: string;
};

type AssessmentRow = {
  assessment_date?: string;
  latest?: boolean;
  url?: string;
  red_list_category_code?: string;
  scopes?: Array<{ code?: string; description?: { en?: string } }>;
};

/**
 * IUCN Red List access is optional and stays server-side. Deployments must have
 * permission for their use case and must set IUCN_RED_LIST_API_TOKEN. We cache
 * responses for 12 hours to avoid repeated requests against the Red List API.
 */
export async function getIUCNAssessment(scientificName: string): Promise<IUCNAssessment | null> {
  const token = process.env.IUCN_RED_LIST_API_TOKEN;
  if (!token) return null;

  const parts = scientificName.trim().split(/\s+/);
  if (parts.length < 2 || parts.length > 3) return null;
  const key = parts.join(" ").toLocaleLowerCase();
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  const active = pending.get(key);
  if (active) return active;

  const url = new URL(`${API}/taxa/scientific_name`);
  url.searchParams.set("genus_name", parts[0]);
  url.searchParams.set("species_name", parts[1]);
  if (parts[2]) url.searchParams.set("infra_name", parts[2]);

  const request = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8_000);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { Authorization: `Bearer ${token}`, "User-Agent": "WildlifeAtlas/1.0 (species assessment lookup)" },
        next: { revalidate: 43_200 },
      });
      if (!response.ok) {
        cache.set(key, { value: null, expires: Date.now() + (response.status === 404 ? CACHE_TTL : 10 * 60 * 1000) });
        return null;
      }
      const data = await response.json() as { assessments?: AssessmentRow[] };
      const candidates = (data.assessments ?? []).filter((item) => item.scopes?.some((scope) => scope.code === "1"));
      const assessment = candidates.sort((a, b) => {
        if (a.latest !== b.latest) return Number(Boolean(b.latest)) - Number(Boolean(a.latest));
        return String(b.assessment_date ?? "").localeCompare(String(a.assessment_date ?? ""));
      })[0];
      const result = assessment?.red_list_category_code && assessment.url ? {
        code: assessment.red_list_category_code.toUpperCase(),
        assessmentDate: assessment.assessment_date ?? null,
        url: assessment.url,
        scope: "Global",
      } : null;
      cache.set(key, { value: result, expires: Date.now() + CACHE_TTL });
      return result;
    } catch {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  })();
  pending.set(key, request);
  try { return await request; } finally { pending.delete(key); }
}

