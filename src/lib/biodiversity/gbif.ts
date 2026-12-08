import "server-only";
import { EOLText, EncyclopediaSummary, getEOLTexts, getEncyclopediaSummary, getSpeciesPhotos, SpeciesPhoto } from "@/lib/biodiversity/enrichment";
import { getIUCNAssessment, IUCNAssessment } from "@/lib/biodiversity/iucn";
import { cachedSourceJson } from "@/lib/biodiversity/sharedCache";
import { getTaxonomyAuthorityViews, AuthorityView } from "@/lib/biodiversity/taxonomyAuthorities";

const GBIF = "https://api.gbif.org/v1";
const COL = "https://api.checklistbank.org/dataset/3LXR";
const INAT = "https://api.inaturalist.org/v1";
const TTL = 10 * 60 * 1000;
const pending = new Map<string, Promise<unknown>>();
const requests = new Map<string, number[]>();
const REQUEST_TIMEOUT_MS = 12_000;

export class RateLimitError extends Error {}

export function requestAddress(headers: Headers) {
  return headers.get("x-real-ip")?.trim()
    || headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || "unknown";
}

export function enforceRateLimit(key: string) {
  const now = Date.now();
  const recent = (requests.get(key) ?? []).filter((time) => now - time < 60_000);
  if (recent.length >= 30) throw new RateLimitError("Search limit reached. Please wait a minute and try again.");
  recent.push(now);
  requests.set(key, recent);
  if (requests.size > 10_000) {
    for (const [address, times] of requests) {
      if (!times.some((time) => now - time < 60_000)) requests.delete(address);
    }
  }
}

async function cachedJson<T>(url: string): Promise<T> {
  const active = pending.get(url);
  if (active) return active as Promise<T>;
  const request = cachedSourceJson<T>(`source:${url}`, TTL, async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      try {
        const response = await fetch(url, {
          signal: controller.signal,
          headers: { "User-Agent": "WildlifeAtlas/1.0 (biodiversity discovery)" },
        });
        if (!response.ok) {
          const error = new Error(response.status < 500 && response.status !== 429
            ? `Biodiversity source returned ${response.status}`
            : `Biodiversity source temporarily returned ${response.status}`);
          if (response.status < 500 && response.status !== 429) {
            lastError = error;
            break;
          }
          throw error;
        }
        const value = await response.json() as T;
        return value;
      } catch (error) {
        lastError = error;
        if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 200 * (attempt + 1)));
      } finally {
        clearTimeout(timeout);
      }
    }
    throw lastError instanceof Error ? lastError : new Error("Biodiversity source request failed");
  });
  pending.set(url, request);
  try {
    return await request;
  } finally {
    pending.delete(url);
  }
}

export interface GBIFTaxon {
  key: number;
  nubKey?: number;
  scientificName: string;
  canonicalName?: string;
  rank: string;
  status?: string;
  taxonomicStatus?: string;
  kingdom?: string;
  phylum?: string;
  class?: string;
  order?: string;
  family?: string;
  genus?: string;
  species?: string;
  kingdomKey?: number;
  parentKey?: number;
  acceptedKey?: number;
  numDescendants?: number;
  extinct?: boolean;
  vernacularNames?: Array<{ vernacularName?: string; language?: string }>;
}

export interface SearchResult {
  results: Array<GBIFTaxon & { commonName: string | null; slug: string }>;
  count: number;
  page: number;
  pageSize: number;
  source: string;
  retrievedAt: string;
  fallback: boolean;
}

function normalizedName(value: string) {
  return value.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");
}

/** Match a whole phrase or a phrase at the beginning/end; never accept arbitrary backend hits. */
function nameMatchScore(query: string, taxon: GBIFTaxon & { commonName?: string | null }) {
  const needle = normalizedName(query);
  const scientific = normalizedName(taxon.scientificName);
  const canonical = normalizedName(taxon.canonicalName ?? "");
  const commonNames = [taxon.commonName ?? "", ...(taxon.vernacularNames ?? []).map((name) => name.vernacularName ?? "")]
    .map(normalizedName).filter(Boolean);
  const allNames = [...new Set([scientific, canonical, ...commonNames].filter(Boolean))];
  if (allNames.includes(needle)) return 0;
  if (commonNames.some((name) => name.startsWith(`${needle} `))) return 1;
  if (scientific.startsWith(`${needle} `) || canonical.startsWith(`${needle} `)) return 2;
  if (commonNames.some((name) => name.endsWith(` ${needle}`))) return 3;
  if (allNames.some((name) => name.includes(needle))) return 4;
  return Number.POSITIVE_INFINITY;
}

function isAcceptedAnimalSpecies(taxon: GBIFTaxon) {
  return taxon.kingdom?.toLowerCase() === "animalia" && taxon.rank === "SPECIES" && (!taxon.status || taxon.status === "ACCEPTED") && (!taxon.taxonomicStatus || taxon.taxonomicStatus === "ACCEPTED");
}

function isAcceptedAnimalTaxon(taxon: GBIFTaxon) {
  return taxon.kingdom?.toLowerCase() === "animalia" && ["SPECIES", "SUBSPECIES"].includes(taxon.rank) && (!taxon.status || taxon.status === "ACCEPTED") && (!taxon.taxonomicStatus || taxon.taxonomicStatus === "ACCEPTED");
}

async function getTaxonNames(taxon: GBIFTaxon) {
  let names = taxon.vernacularNames ?? [];
  if (!names.length) {
    try {
      const response = await cachedJson<{ results?: typeof names } | typeof names>(`${GBIF}/species/${taxon.key}/vernacularNames`);
      names = Array.isArray(response) ? response : response.results ?? [];
    } catch { /* Keep the scientific name when no common name is available. */ }
  }
  const commonName = await getINaturalistCommonName(taxon.canonicalName ?? taxon.scientificName)
    ?? names.find((name) => name.language?.toLowerCase().startsWith("en"))?.vernacularName
    ?? null;
  return { ...taxon, commonName, vernacularNames: names, slug: String(taxon.key) };
}

async function getINaturalistCommonName(scientificName: string): Promise<string | null> {
  const url = new URL(`${INAT}/taxa/autocomplete`);
  url.searchParams.set("q", scientificName);
  url.searchParams.set("per_page", "10");
  try {
    const data = await cachedJson<{ results?: Array<{ name?: string; preferred_common_name?: string }> }>(url.toString());
    const exact = (data.results ?? []).find((item) => item.name?.toLocaleLowerCase() === scientificName.toLocaleLowerCase());
    return exact?.preferred_common_name?.trim() || null;
  } catch {
    return null;
  }
}

async function searchTaxonomicGroup(group: "sharks" | "dinosaurs", page: number, pageSize: number, taxonomicClass?: string, extinctOnly = false): Promise<SearchResult | null> {
  const lookupQuery = group === "sharks" ? "Sharks" : "Dinosauria";
  const lookup = new URL(`${INAT}/taxa/autocomplete`);
  lookup.searchParams.set("q", lookupQuery);
  lookup.searchParams.set("per_page", "20");
  const suggestions = await cachedJson<{ results?: Array<{ id?: number; name?: string; rank?: string; preferred_common_name?: string; extinct?: boolean }> }>(lookup.toString());
  const parent = (suggestions.results ?? []).find((item) => group === "sharks"
    ? item.preferred_common_name?.toLowerCase() === "sharks" && ["Selachii", "Selachimorpha"].includes(item.name ?? "")
    : item.name === "Dinosauria" && item.extinct === true);
  if (!parent?.id) return null;

  const url = new URL(`${INAT}/taxa`);
  url.searchParams.set("taxon_id", String(parent.id));
  url.searchParams.set("rank", "species");
  url.searchParams.set("per_page", String(pageSize));
  url.searchParams.set("page", String(page));
  const data = await cachedJson<{ total_results?: number; results?: Array<{ name?: string; preferred_common_name?: string; extinct?: boolean; rank?: string; ancestry?: string }> }>(url.toString());
  const candidates = (data.results ?? []).filter((item) => item.name && item.rank === "species" && item.ancestry?.split("/").includes(String(parent.id)) && (group !== "dinosaurs" || item.extinct === true) && (!extinctOnly || item.extinct === true));
  const taxa = await Promise.all(candidates.map(async (candidate) => {
    try {
      const match = await cachedJson<{ usageKey?: number; rank?: string; status?: string }>(`${GBIF}/species/match?name=${encodeURIComponent(candidate.name as string)}&kingdom=Animalia&strict=true`);
      if (!match.usageKey || match.rank !== "SPECIES" || (match.status && match.status !== "ACCEPTED")) return null;
      const taxon = await cachedJson<GBIFTaxon>(`${GBIF}/species/${match.usageKey}`);
      if (!isAcceptedAnimalSpecies(taxon) || (extinctOnly && taxon.extinct !== true) || (taxonomicClass && taxon.class?.toLowerCase() !== taxonomicClass.toLowerCase())) return null;
      const named = await getTaxonNames(taxon);
      return named;
    } catch { return null; }
  }));
  const results = taxa.filter((item): item is NonNullable<typeof item> => item !== null);
  return {
    results,
    count: data.total_results ?? results.length,
    page,
    pageSize,
    source: `${group === "sharks" ? "iNaturalist Selachii taxonomy" : "iNaturalist Dinosauria taxonomy"}, cross-validated against GBIF accepted species`,
    retrievedAt: new Date().toISOString(),
    fallback: false,
  };
}

export async function searchGBIF(query: string, page: number, pageSize: number, taxonomicClass?: string, extinctOnly = false): Promise<SearchResult> {
  const normalizedQuery = normalizedName(query);
  const dinosaurQuery = ["dinosaur", "dinosaurs", "dinosauria", "dianosaur", "dianosaurus"].includes(normalizedQuery);
  const sharkQuery = ["shark", "sharks"].includes(normalizedQuery);
  if (dinosaurQuery || sharkQuery) {
    try {
      const group = await searchTaxonomicGroup(dinosaurQuery ? "dinosaurs" : "sharks", page, pageSize, taxonomicClass, extinctOnly);
      if (group) return group;
    } catch { /* Do not substitute a fuzzy common-name hit for a taxonomic group search. */ }
    return { results: [], count: 0, page, pageSize, source: "Taxonomic group search unavailable", retrievedAt: new Date().toISOString(), fallback: true };
  }
  const scientificWords = query.trim().split(/\s+/);
  if (scientificWords.length >= 2 && scientificWords.length <= 3
    && /^[A-Z][a-z-]+$/.test(scientificWords[0]) && scientificWords.slice(1).every((word) => /^[a-z-]+$/.test(word))) {
    try {
      const match = await cachedJson<{ usageKey?: number; acceptedUsageKey?: number; rank?: string; status?: string }>(`${GBIF}/species/match?name=${encodeURIComponent(query.trim())}&kingdom=Animalia&strict=true`);
      const matchedStatus = (match.status ?? "").toUpperCase();
      const matchedKey = matchedStatus === "SYNONYM" ? match.acceptedUsageKey : match.usageKey;
      if (matchedKey && ["ACCEPTED", "SYNONYM"].includes(matchedStatus)) {
        const taxon = await cachedJson<GBIFTaxon>(`${GBIF}/species/${matchedKey}`);
        if (isAcceptedAnimalTaxon(taxon) && (!taxonomicClass || taxon.class?.toLowerCase() === taxonomicClass.toLowerCase()) && (!extinctOnly || taxon.extinct === true)) {
          const named = await getTaxonNames(taxon);
          return { results: [named], count: 1, page, pageSize, source: `GBIF Backbone Taxonomy exact scientific-name match${matchedStatus === "SYNONYM" ? " (resolved to accepted name)" : ""}`, retrievedAt: new Date().toISOString(), fallback: false };
        }
      }
    } catch { /* Fall through to full-text search and the secondary name index. */ }
  }
  const url = new URL(`${GBIF}/species/search`);
  url.searchParams.set("q", query);
  url.searchParams.set("rank", "SPECIES");
  url.searchParams.set("highertaxon_key", "1"); // GBIF backbone kingdom Animalia
  url.searchParams.set("status", "ACCEPTED");
  if (extinctOnly) url.searchParams.set("isExtinct", "true");
  if (taxonomicClass) url.searchParams.set("class", taxonomicClass);
  url.searchParams.set("limit", "100");
  url.searchParams.set("offset", "0");
  try {
    const [data, nameHints] = await Promise.all([
      cachedJson<{ results?: GBIFTaxon[]; count?: number }>(url.toString()),
      extinctOnly ? Promise.resolve([]) : searchINaturalistNameHints(query),
    ]);
    const animals = (data.results ?? []).filter(isAcceptedAnimalSpecies);
    const hintTaxa = await Promise.all(nameHints.map(async (hint) => {
      try {
        const match = await cachedJson<{ usageKey?: number; rank?: string; status?: string }>(`${GBIF}/species/match?name=${encodeURIComponent(hint.scientificName)}&kingdom=Animalia&strict=true`);
        if (!match.usageKey || !["SPECIES", "SUBSPECIES"].includes(match.rank ?? "") || (match.status && match.status !== "ACCEPTED")) return null;
        const taxon = await cachedJson<GBIFTaxon>(`${GBIF}/species/${match.usageKey}`);
        if (!isAcceptedAnimalTaxon(taxon) || (taxonomicClass && taxon.class?.toLowerCase() !== taxonomicClass.toLowerCase())) return null;
        return { ...taxon, vernacularNames: [{ vernacularName: hint.commonName, language: "eng" }, ...(taxon.vernacularNames ?? [])], slug: String(taxon.key) };
      } catch { return null; }
    }));
    const merged = new Map<number, GBIFTaxon>();
    for (const taxon of animals) merged.set(taxon.key, taxon);
    for (const taxon of hintTaxa.filter(Boolean) as GBIFTaxon[]) {
      const existing = merged.get(taxon.key);
      merged.set(taxon.key, existing ? {
        ...existing,
        vernacularNames: [...(taxon.vernacularNames ?? []), ...(existing.vernacularNames ?? [])],
      } : taxon);
    }
    const results = await Promise.all([...merged.values()].map(getTaxonNames));
    if (results.length === 0) throw new Error("No matching GBIF taxa; try the secondary checklist.");
    const ranked = results.map((taxon) => ({ taxon, score: nameMatchScore(query, taxon) }))
      .filter((item) => Number.isFinite(item.score))
      .sort((a, b) => a.score - b.score || Number(a.taxon.rank !== "SPECIES") - Number(b.taxon.rank !== "SPECIES") || (a.taxon.commonName ?? a.taxon.scientificName).localeCompare(b.taxon.commonName ?? b.taxon.scientificName));
    if (ranked.length === 0) throw new Error("No verified matching animal names in GBIF.");
    const exact = ranked.filter((item) => item.score === 0);
    const broadQuery = ["shark", "sharks"].includes(normalizedQuery);
    const selected = exact.length && !broadQuery ? [exact[0].taxon] : ranked.map((item) => item.taxon);
    const start = (page - 1) * pageSize;
    return { results: selected.slice(start, start + pageSize), count: selected.length, page, pageSize, source: "GBIF Backbone Taxonomy with common-name discovery cross-checked against iNaturalist", retrievedAt: new Date().toISOString(), fallback: false };
  } catch {
    // COL's current Extended Release is a secondary name index. Resolve its candidate
    // names through GBIF before returning them so details use a validated animal taxon key.
    try {
      const colUrl = new URL(`${COL}/nameusage/search`);
      colUrl.searchParams.set("q", query);
      if (taxonomicClass) colUrl.searchParams.set("class", taxonomicClass);
      colUrl.searchParams.set("limit", "100");
      colUrl.searchParams.set("offset", "0");
      const col = await cachedJson<{ result?: Array<Record<string, unknown>>; results?: Array<Record<string, unknown>>; count?: number }>(colUrl.toString());
      const candidates = col.result ?? col.results ?? [];
      const animalCandidates = candidates.filter((item) => {
        const name = item.name && typeof item.name === "object" ? item.name as Record<string, unknown> : {};
        const rank = String(item.rank ?? name.rank ?? "").toUpperCase();
        const status = String(item.status ?? name.status ?? "accepted").toLowerCase();
        const extinct = item.extinct === true || item.isExtinct === true;
        const classification = Array.isArray(item.classification) ? item.classification as Array<Record<string, unknown>> : [];
        return rank === "SPECIES" && status.includes("accept") && (!extinctOnly || extinct) && classification.some((entry) => String(entry.name ?? entry.scientificName ?? "").toLowerCase() === "animalia");
      });
      const resolved = await Promise.all(animalCandidates.slice(0, 100).map(async (item) => {
        const name = item.name && typeof item.name === "object" ? item.name as Record<string, unknown> : {};
        const scientificName = String(name.scientificName ?? item.scientificName ?? "").trim();
        if (!scientificName) return null;
        try {
          const match = await cachedJson<{ usageKey?: number; rank?: string; status?: string }>(`${GBIF}/species/match?name=${encodeURIComponent(scientificName)}&kingdom=Animalia`);
          if (!match.usageKey || match.rank !== "SPECIES" || (match.status && match.status !== "ACCEPTED")) return null;
          const taxon = await cachedJson<GBIFTaxon>(`${GBIF}/species/${match.usageKey}`);
          if (taxon.kingdom?.toLowerCase() !== "animalia" || taxon.rank !== "SPECIES" || (taxon.taxonomicStatus && taxon.taxonomicStatus !== "ACCEPTED")) return null;
          if (extinctOnly && taxon.extinct !== true) return null;
          return { ...taxon, commonName: typeof item.vernacularName === "string" ? item.vernacularName : null, slug: String(taxon.key) };
        } catch { return null; }
      }));
      const ranked = resolved.filter((item): item is NonNullable<typeof item> => item !== null)
        .map((taxon) => ({ taxon, score: nameMatchScore(query, taxon) }))
        .filter((item) => Number.isFinite(item.score))
        .sort((a, b) => a.score - b.score || (a.taxon.commonName ?? a.taxon.scientificName).localeCompare(b.taxon.commonName ?? b.taxon.scientificName));
      const exact = ranked.filter((item) => item.score === 0);
      const broadQuery = ["shark", "sharks"].includes(normalizedQuery);
      const selected = exact.length && !broadQuery ? [exact[0].taxon] : ranked.map((item) => item.taxon);
      const start = (page - 1) * pageSize;
      return { results: selected.slice(start, start + pageSize), count: selected.length, page, pageSize, source: "Catalogue of Life Extended Release, cross-validated against GBIF", retrievedAt: new Date().toISOString(), fallback: true };
    } catch {
      return { results: [], count: 0, page, pageSize, source: "GBIF Backbone Taxonomy and Catalogue of Life", retrievedAt: new Date().toISOString(), fallback: true };
    }
  }
}

export async function searchGBIFByClass(taxonomicClass: string, page: number, pageSize: number, extinctOnly = false): Promise<SearchResult> {
  const url = new URL(`${GBIF}/species/search`);
  url.searchParams.set("class", taxonomicClass);
  url.searchParams.set("rank", "SPECIES");
  url.searchParams.set("highertaxon_key", "1");
  url.searchParams.set("status", "ACCEPTED");
  url.searchParams.set("limit", String(pageSize));
  url.searchParams.set("offset", String((page - 1) * pageSize));
  if (extinctOnly) url.searchParams.set("isExtinct", "true");
  const data = await cachedJson<{ results?: GBIFTaxon[]; count?: number }>(url.toString());
  const taxa = (data.results ?? []).filter(isAcceptedAnimalSpecies);
  const results = await Promise.all(taxa.map(getTaxonNames));
  return { results, count: data.count ?? results.length, page, pageSize, source: "GBIF Backbone Taxonomy class filter", retrievedAt: new Date().toISOString(), fallback: false };
}

async function searchINaturalistNameHints(query: string): Promise<Array<{ scientificName: string; commonName: string }>> {
  const hintTaxa = ["1"];
  const responses = await Promise.all(hintTaxa.map(async (taxonId) => {
    const url = new URL(`${INAT}/taxa/autocomplete`);
    url.searchParams.set("q", query.slice(0, 120));
    url.searchParams.set("rank", "species,subspecies");
    url.searchParams.set("taxon_id", taxonId); // Mammalia boosts primary animal common names; Animalia broadens the fallback.
    url.searchParams.set("per_page", "30");
    return cachedJson<{ results?: Array<{ name?: string; preferred_common_name?: string; matched_term?: string; rank?: string; is_active?: boolean; extinct?: boolean; ancestry?: string; iconic_taxon_name?: string }> }>(url.toString()).catch(() => ({ results: [] }));
  }));
  const needle = query.trim().toLocaleLowerCase();
  const seen = new Set<string>();
  return responses.flatMap((response) => response.results ?? [])
    .filter((item) => item.name && ["species", "subspecies"].includes(item.rank ?? "") && item.is_active !== false && item.ancestry?.split("/").includes("1"))
    .map((item) => ({ scientificName: item.name as string, commonName: item.preferred_common_name ?? item.matched_term ?? item.name as string }))
    .filter((item) => { const key = item.scientificName.toLowerCase(); if (seen.has(key)) return false; seen.add(key); return true; })
    .filter((item) => item.commonName.toLocaleLowerCase().includes(needle) || item.scientificName.toLocaleLowerCase().includes(needle))
    .slice(0, 12);
}

export interface SpeciesDetail {
  taxon: GBIFTaxon;
  commonNames: string[];
  parent: Array<{ key: number; scientificName: string; rank: string; kingdom?: string; phylum?: string; class?: string; order?: string; family?: string; genus?: string }>;
  occurrence: { count: number; countries: Array<{ country: string; count: number }> } | null;
  iucnAssessment: IUCNAssessment | null;
  historicalRecords: Array<{ startYear: number; endYear: number; recordCount: number | null; countryCount: number | null }>;
  descriptions: Array<{ type: string; description: string; source?: string; sourceUrl: string; retrievedAt: string }>;
  distributions: Array<{ locality?: string; country?: string; status?: string; source?: string }>;
  subspecies: GBIFTaxon[];
  synonyms: GBIFTaxon[];
  familySpecies: GBIFTaxon[];
  wikipedia: EncyclopediaSummary | null;
  eolTexts: EOLText[];
  photos: SpeciesPhoto[];
  taxonomyAuthorities: { views: AuthorityView[]; disagreement: boolean; unavailable: string[] };
  sources: Array<{ name: string; url: string; accessedAt: string }>;
}

export interface GBIFOccurrencePoint {
  key: number;
  scientificName?: string;
  decimalLatitude: number;
  decimalLongitude: number;
  eventDate?: string;
  country?: string;
  basisOfRecord?: string;
  datasetName?: string;
  recordedBy?: string;
  coordinateUncertaintyInMeters?: number;
  license?: string;
}

export async function getGBIFOccurrencePoints(key: string, options: { limit?: number; offset?: number; country?: string; bbox?: string } = {}) {
  if (!/^\d{1,12}$/.test(key)) throw new Error("Invalid GBIF taxon key.");
  const boundedLimit = Math.max(1, Math.min(300, Math.trunc(options.limit ?? 100)));
  const offset = Math.max(0, Math.min(99_999, Math.trunc(options.offset ?? 0)));
  const url = new URL(`${GBIF}/occurrence/search`);
  url.searchParams.set("taxonKey", key);
  url.searchParams.set("hasCoordinate", "true");
  url.searchParams.set("hasGeospatialIssue", "false");
  url.searchParams.set("occurrenceStatus", "PRESENT");
  url.searchParams.set("fields", "key,scientificName,decimalLatitude,decimalLongitude,eventDate,country,basisOfRecord,datasetName,recordedBy,coordinateUncertaintyInMeters,license");
  url.searchParams.set("limit", String(boundedLimit));
  url.searchParams.set("offset", String(offset));
  if (options.country && /^[A-Z]{2}$/.test(options.country)) url.searchParams.set("country", options.country);
  if (options.bbox) {
    const bounds = options.bbox.split(",").map(Number);
    if (bounds.length === 4 && bounds.every(Number.isFinite) && bounds[0] >= -180 && bounds[2] <= 180 && bounds[1] >= -90 && bounds[3] <= 90 && bounds[0] < bounds[2] && bounds[1] < bounds[3]) {
      url.searchParams.set("decimalLongitude", `${bounds[0]},${bounds[2]}`);
      url.searchParams.set("decimalLatitude", `${bounds[1]},${bounds[3]}`);
    }
  }
  const result = await cachedJson<{ count?: number; results?: GBIFOccurrencePoint[] }>(url.toString());
  const results = (result.results ?? []).filter((item) => Number.isFinite(item.decimalLatitude) && Number.isFinite(item.decimalLongitude)
    && Math.abs(item.decimalLatitude) <= 90 && Math.abs(item.decimalLongitude) <= 180
    && !(item.decimalLatitude === 0 && item.decimalLongitude === 0)).map((item) => ({
      key: item.key,
      scientificName: item.scientificName,
      decimalLatitude: item.decimalLatitude,
      decimalLongitude: item.decimalLongitude,
      eventDate: item.eventDate,
      country: item.country,
      basisOfRecord: item.basisOfRecord,
      datasetName: item.datasetName,
      recordedBy: item.recordedBy,
      coordinateUncertaintyInMeters: item.coordinateUncertaintyInMeters,
      license: item.license,
    }));
  return { results, count: result.count ?? results.length, offset, pageSize: boundedLimit, totalReturned: results.length, hasMore: offset + results.length < (result.count ?? results.length), source: "GBIF occurrence API", retrievedAt: new Date().toISOString() };
}

async function getFamilySpecies(familyKey?: number): Promise<GBIFTaxon[]> {
  if (!familyKey) return [];
  const url = new URL(`${GBIF}/species/search`);
  url.searchParams.set("highertaxon_key", String(familyKey));
  url.searchParams.set("rank", "SPECIES");
  url.searchParams.set("status", "ACCEPTED");
  url.searchParams.set("limit", "100");
  const first = await cachedJson<{ results?: GBIFTaxon[]; count?: number }>(url.toString()).catch(() => ({ results: [] as GBIFTaxon[], count: 0 }));
  const results = first.results ?? [];
  const count = first.count ?? results.length;
  for (let offset = 100; offset < count && offset < 500; offset += 100) {
    url.searchParams.set("offset", String(offset));
    const next = await cachedJson<{ results?: GBIFTaxon[] }>(url.toString()).catch(() => ({ results: [] as GBIFTaxon[] }));
    results.push(...(next.results ?? []));
    if (!next.results?.length) break;
  }
  return results;
}

async function loadGBIFDetail(key: string): Promise<SpeciesDetail | null> {
  if (!/^\d{1,12}$/.test(key)) return null;
  const taxon = await cachedJson<GBIFTaxon>(`${GBIF}/species/${key}`);
  if (!isAcceptedAnimalTaxon(taxon)) return null;
  if (taxon.extinct !== true) {
    const name = taxon.canonicalName ?? taxon.scientificName;
    const flagUrl = new URL(`${GBIF}/species/search`);
    flagUrl.searchParams.set("q", name);
    flagUrl.searchParams.set("rank", taxon.rank);
    flagUrl.searchParams.set("highertaxon_key", "1");
    flagUrl.searchParams.set("status", "ACCEPTED");
    flagUrl.searchParams.set("limit", "100");
    const matchingTaxa = await cachedJson<{ results?: GBIFTaxon[] }>(flagUrl.toString()).catch(() => ({ results: [] }));
    if (matchingTaxa.results?.some((match) => match.key === taxon.key && match.extinct === true)) taxon.extinct = true;
  }
  const accessedAt = new Date().toISOString();
  const parent = await cachedJson<Array<{ key: number; scientificName: string; rank: string; kingdom?: string; phylum?: string; class?: string; order?: string; family?: string; genus?: string }>>(`${GBIF}/species/${key}/parents`).catch(() => []);
  const familyKey = parent.find((item) => item.rank === "FAMILY")?.key;
  const currentYear = new Date().getUTCFullYear();
  const firstDecade = Math.floor((currentYear - 69) / 10) * 10;
  const decades = Array.from({ length: Math.ceil((currentYear - firstDecade + 1) / 10) }, (_, index) => {
    const startYear = firstDecade + index * 10;
    return { startYear, endYear: Math.min(startYear + 9, currentYear) };
  });
  const scientificName = taxon.canonicalName ?? taxon.scientificName;
  const [namesResponse, occurrence, historyResponses, descriptionData, childrenData, synonymData, distributionData, familyData, wikipedia, photos, iucnAssessment, taxonomyAuthorities, eolTexts, preferredCommonName] = await Promise.all([
    cachedJson<{ results?: Array<{ vernacularName?: string; language?: string }> } | Array<{ vernacularName?: string; language?: string }>>(`${GBIF}/species/${key}/vernacularNames`).catch(() => []),
    cachedJson<{ count?: number; facets?: Array<{ field?: string; counts?: Array<{ name?: string; count?: number }> }> }>(`${GBIF}/occurrence/search?taxonKey=${key}&limit=0&facet=country&facetLimit=10`).catch(() => null),
    Promise.all(decades.map(({ startYear, endYear }) => {
      const url = new URL(`${GBIF}/occurrence/search`);
      url.searchParams.set("taxonKey", key);
      url.searchParams.set("year", `${startYear},${endYear}`);
      url.searchParams.set("limit", "0");
      url.searchParams.set("facet", "country");
      url.searchParams.set("facetLimit", "300");
      return cachedJson<{ count?: number; facets?: Array<{ field?: string; counts?: Array<{ name?: string; count?: number }> }> }>(url.toString()).catch(() => null);
    })),
    cachedJson<{ results?: Array<{ type?: string; language?: string; description?: string; source?: string }> }>(`${GBIF}/species/${key}/descriptions?limit=100`).catch(() => ({ results: [] })),
    cachedJson<{ results?: GBIFTaxon[] }>(`${GBIF}/species/${key}/children?rank=SUBSPECIES&limit=100`).catch(() => ({ results: [] })),
    cachedJson<{ results?: GBIFTaxon[] }>(`${GBIF}/species/${key}/synonyms?limit=100`).catch(() => ({ results: [] })),
    cachedJson<{ results?: Array<{ locality?: string; country?: string; status?: string; source?: string }> }>(`${GBIF}/species/${key}/distributions?limit=100`).catch(() => ({ results: [] })),
    getFamilySpecies(familyKey),
    getTaxonNames(taxon).then(async (named) => getEncyclopediaSummary(scientificName, await getINaturalistCommonName(scientificName) ?? named.commonName)).catch(() => null),
    getSpeciesPhotos(scientificName, taxon.vernacularNames?.[0]?.vernacularName ?? null),
    getIUCNAssessment(scientificName).catch(() => null),
    getTaxonomyAuthorityViews(scientificName, scientificName, [taxon.class, taxon.order].filter(Boolean).join(" "), taxon.rank, [...parent.map((item) => ({ name: item.scientificName, rank: item.rank, status: "accepted" })), { name: taxon.scientificName, rank: taxon.rank, status: "accepted" }]),
    getEOLTexts(scientificName),
    getINaturalistCommonName(scientificName),
  ]);
  const names = Array.isArray(namesResponse) ? namesResponse : namesResponse.results ?? [];
  const usefulDescriptionTypes = new Set(["biology_ecology", "distribution", "activity", "breeding", "feeding", "description", "discussion", "child_taxa", "biology", "ecology", "habitat", "migration", "life_history", "reproduction", "general_characters", "form_and_function", "diagnosis", "genetics", "population"]);
  const descriptions = (descriptionData.results ?? [])
    .filter((item) => item.description && usefulDescriptionTypes.has((item.type ?? "").toLowerCase()) && item.type?.toLowerCase() !== "conservation" && (!item.language || item.language.toLowerCase().startsWith("en")))
    .filter((item, index, all) => all.findIndex((candidate) => candidate.description === item.description) === index)
    .map((item) => ({ type: item.type ?? "description", description: item.description as string, source: item.source, sourceUrl: `${GBIF}/species/${key}/descriptions`, retrievedAt: accessedAt }));
  const accepted = (item: GBIFTaxon) => (item.taxonomicStatus ?? item.status ?? "ACCEPTED").toUpperCase() === "ACCEPTED";
  const subspecies = (childrenData.results ?? []).filter((item) => item.rank === "SUBSPECIES" && accepted(item));
  const synonyms = (synonymData.results ?? []).filter((item) => (item.taxonomicStatus ?? item.status ?? "").toUpperCase().includes("SYNONYM"));
  const familySpecies = familyData.filter((item) => item.key !== taxon.key && item.rank === "SPECIES" && item.kingdom?.toLowerCase() === "animalia" && accepted(item) && item.extinct !== true);
  const distributions = (distributionData.results ?? []).filter((item) => item.locality || item.country);
  const historicalRecords = decades.map((decade, index) => {
    const response = historyResponses[index];
    const countryFacet = response?.facets?.find((facet) => facet.field?.toLowerCase() === "country");
    return {
      ...decade,
      recordCount: response ? response.count ?? 0 : null,
      countryCount: response ? countryFacet?.counts?.filter((item) => item.name && item.name !== "UNKNOWN").length ?? 0 : null,
    };
  });
  return {
    taxon,
    commonNames: preferredCommonName
      ? [preferredCommonName]
      : [...new Set(names.filter((name) => name.vernacularName && name.language?.toLowerCase().startsWith("en")).map((name) => name.vernacularName as string))].slice(0, 12),
    parent,
    occurrence: occurrence ? { count: occurrence.count ?? 0, countries: (occurrence.facets ?? []).flatMap((facet) => facet.counts ?? []).filter((item) => item.name).map((item) => ({ country: item.name as string, count: item.count ?? 0 })) } : null,
    iucnAssessment,
    historicalRecords,
    descriptions,
    distributions,
    subspecies,
    synonyms,
    familySpecies,
    wikipedia,
    eolTexts,
    photos,
    taxonomyAuthorities,
    sources: [
      { name: "GBIF taxonomy, profiles, and distributions", url: `${GBIF}/species/${key}`, accessedAt },
      { name: "GBIF occurrence API", url: `${GBIF}/occurrence/search?taxonKey=${key}`, accessedAt },
      { name: "GBIF decade-binned occurrence records", url: `${GBIF}/occurrence/search?taxonKey=${key}&year=${firstDecade},${currentYear}`, accessedAt },
      ...taxonomyAuthorities.views.filter((view) => view.authority !== "GBIF Backbone Taxonomy").map((view) => ({ name: view.authority, url: view.url, accessedAt: view.retrievedAt })),
      ...(iucnAssessment ? [{ name: `IUCN Red List assessment · ${iucnAssessment.code}`, url: iucnAssessment.url, accessedAt }] : []),
      ...(wikipedia ? [{ name: `Wikipedia: ${wikipedia.title}`, url: wikipedia.pageUrl, accessedAt }] : []),
      ...eolTexts.map((item) => ({ name: `Encyclopedia of Life · ${item.sourceName}`, url: item.sourceUrl, accessedAt: item.retrievedAt })),
      ...(photos.length > 0 ? [{ name: "Wikimedia Commons media search", url: "https://commons.wikimedia.org/", accessedAt }] : []),
    ],
  };
}

export function getGBIFDetail(key: string): Promise<SpeciesDetail | null> {
  if (!/^\d{1,12}$/.test(key)) return Promise.resolve(null);
  return cachedSourceJson(`profile:${key}`, 60 * 60 * 1000, () => loadGBIFDetail(key));
}
