import "server-only";
import { cachedSourceJson } from "@/lib/biodiversity/sharedCache";

export type AuthorityView = {
  authority: string;
  scientificName: string;
  acceptedName: string;
  rank: string;
  status: string;
  synonyms: string[];
  classification: Array<{ name: string; rank: string; status: string }>;
  url: string;
  retrievedAt: string;
  note?: string;
};

const COL = "https://api.checklistbank.org/dataset/3LXR";
const WORMS = "https://www.marinespecies.org/rest";
const normalize = (value: string) => value.toLocaleLowerCase().replace(/\s+/g, " ").trim();
function comparableTaxonName(value: string, rank: string) {
  const words = value.replace(/\([^)]*\)/g, " ").trim().split(/\s+/).filter(Boolean);
  const significantWords = rank.toLowerCase() === "species" ? 2 : rank.toLowerCase() === "subspecies" ? 3 : 1;
  return normalize(words.slice(0, significantWords).join(" "));
}

async function getCol(name: string): Promise<AuthorityView | null> {
  const url = new URL(`${COL}/nameusage/search`); url.searchParams.set("q", name); url.searchParams.set("limit", "25");
  const response = await cachedSourceJson<Record<string, unknown>>(`authority:${url}`, 86_400_000, async () => {
    const result = await fetch(url, { signal: AbortSignal.timeout(10_000) }); if (!result.ok) throw new Error(`Catalogue of Life returned ${result.status}`); return result.json();
  }).catch(() => null);
  if (!response) return null;
  const results = (Array.isArray(response.result) ? response.result : Array.isArray(response.results) ? response.results : []) as Array<Record<string, unknown>>;
  const exact = results.filter((item) => {
    const usage = (item.usage && typeof item.usage === "object" ? item.usage : item) as Record<string, unknown>;
    const scientific = (usage.name && typeof usage.name === "object" ? usage.name : usage) as Record<string, unknown>;
    return normalize(String(scientific.scientificName ?? scientific.name ?? "")) === normalize(name);
  }).sort((a, b) => Number(String(a.status ?? "").toLowerCase().includes("accept")) - Number(String(b.status ?? "").toLowerCase().includes("accept")));
  const item = exact.find((entry) => {
    const usage = (entry.usage && typeof entry.usage === "object" ? entry.usage : entry) as Record<string, unknown>;
    return !/synonym/i.test(String(usage.status ?? entry.status ?? ""));
  }) ?? exact[0]; if (!item) return null;
  const data = (item.usage && typeof item.usage === "object" ? item.usage : item) as Record<string, unknown>;
  const usageName = (data.name && typeof data.name === "object" ? data.name : data) as Record<string, unknown>;
  const scientificName = String(usageName.scientificName ?? usageName.name ?? name);
  const classification = Array.isArray(item.classification) ? item.classification as Array<Record<string, unknown>> : [];
  const rank = String(usageName.rank ?? data.rank ?? "unknown");
  const acceptedClassification = [...classification].reverse().find((entry) => String(entry.status ?? "").toLowerCase() === "accepted" && String(entry.rank ?? "").toLowerCase() === rank.toLowerCase());
  const acceptedValue = data.acceptedName ?? data.acceptedNameUsage ?? acceptedClassification?.name ?? scientificName;
  const accepted = typeof acceptedValue === "object" && acceptedValue !== null ? String((acceptedValue as Record<string, unknown>).scientificName ?? (acceptedValue as Record<string, unknown>).name ?? scientificName) : String(acceptedValue);
  const id = String(item.id ?? item.usageId ?? item.nameId ?? "");
  return { authority: "Catalogue of Life · Extended Release", scientificName, acceptedName: accepted, rank, status: String(data.status ?? item.status ?? "unreported"), synonyms: [], classification: classification.map((entry) => ({ name: String(entry.name ?? ""), rank: String(entry.rank ?? "unknown"), status: String(entry.status ?? "unreported") })), url: id ? `https://www.catalogueoflife.org/data/taxon/${encodeURIComponent(id)}` : `https://www.catalogueoflife.org/data/search?query=${encodeURIComponent(name)}`, retrievedAt: new Date().toISOString(), note: "An independent checklist opinion; kept separate from GBIF." };
}

async function getWorms(name: string): Promise<AuthorityView | null> {
  const url = `${WORMS}/AphiaRecordsByName/${encodeURIComponent(name)}?like=false&marine_only=true`;
  const results = await cachedSourceJson<Array<Record<string, unknown>> | Record<string, unknown>>(`authority:${url}`, 86_400_000, async () => {
    const response = await fetch(url, { signal: AbortSignal.timeout(10_000) }); if (!response.ok) throw new Error(`WoRMS returned ${response.status}`); return response.json();
  }).catch(() => null);
  const records = Array.isArray(results) ? results : results && Object.keys(results).length ? [results] : [];
  const match = records.find((entry) => normalize(String(entry.scientificname ?? entry.scientificName ?? "")) === normalize(name));
  if (!match) return null;
  const scientificName = String(match.scientificname ?? match.scientificName ?? name);
  const accepted = String(match.valid_name ?? match.validName ?? scientificName);
  const id = match.AphiaID ?? match.aphiaId;
  const hierarchy = id ? await cachedSourceJson<Array<Record<string, unknown>>>(`authority:${WORMS}/AphiaClassificationByAphiaID/${id}`, 86_400_000, async () => {
    const response = await fetch(`${WORMS}/AphiaClassificationByAphiaID/${id}`, { signal: AbortSignal.timeout(10_000) }); if (!response.ok) throw new Error(`WoRMS classification returned ${response.status}`); return response.json();
  }).catch(() => []) : [];
  return { authority: "WoRMS · World Register of Marine Species", scientificName, acceptedName: accepted, rank: String(match.rank ?? "unknown"), status: String(match.status ?? (accepted === scientificName ? "accepted" : "synonym")), synonyms: [], classification: hierarchy.map((entry) => ({ name: String(entry.scientificname ?? entry.scientificName ?? ""), rank: String(entry.rank ?? "unknown"), status: "accepted" })), url: id ? `https://www.marinespecies.org/aphia.php?p=taxdetails&id=${encodeURIComponent(String(id))}` : "https://www.marinespecies.org/", retrievedAt: new Date().toISOString(), note: "Marine checklist lookup. Its result is shown only when WoRMS returns an exact name." };
}

export async function getTaxonomyAuthorityViews(name: string, gbifAcceptedName: string, taxonomy: string, gbifRank: string, gbifClassification: Array<{ name: string; rank: string; status: string }> = []) {
  const marineClass = /actinopterygii|chondrichthyes|elasmobranchii|cephalopoda|gastropoda|bivalvia|polychaeta|hydrozoa|anthoz?oa|echinoidea|asteroidea|malacostraca|holothuroidea|cetacea|sirenia|pinnipedia/i.test(taxonomy);
  const col = await getCol(name);
  const worms = marineClass ? await getWorms(name) : null;
  const views = [col, worms].filter((view): view is AuthorityView => Boolean(view));
  const all = [{ authority: "GBIF Backbone Taxonomy", scientificName: gbifAcceptedName, acceptedName: gbifAcceptedName, rank: gbifRank, status: "accepted in GBIF Backbone", synonyms: [], classification: gbifClassification, url: `https://www.gbif.org/species/search?q=${encodeURIComponent(name)}`, retrievedAt: new Date().toISOString() }, ...views];
  const acceptedNames = new Set(all.map((view) => comparableTaxonName(view.acceptedName, view.rank)));
  const sharedRanks = new Set(all.flatMap((view) => view.classification.map((entry) => normalize(entry.rank))).filter((rank) => all.every((view) => view.classification.some((entry) => normalize(entry.rank) === rank))));
  const rankDisagreement = [...sharedRanks].some((rank) => new Set(all.map((view) => { const entry = view.classification.find((item) => normalize(item.rank) === rank); return comparableTaxonName(entry?.name ?? "", rank); })).size > 1);
  return { views: all, disagreement: acceptedNames.size > 1 || rankDisagreement, unavailable: ["Catalogue of Life", ...(marineClass ? ["WoRMS"] : [])].filter((authority) => !views.some((view) => view.authority.startsWith(authority))) };
}
