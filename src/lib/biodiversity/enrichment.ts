import { cachedSourceJson } from "@/lib/biodiversity/sharedCache";

const WIKIMEDIA_AGENT = "WildlifeAtlas/1.0 (https://github.com/vickeychaudhary855-art/wildlife_atlas)";

export interface SpeciesPhoto {
  url: string;
  fileUrl: string;
  title: string;
  description: string;
  creator: string;
  license: string;
  licenseUrl: string;
  source: "Wikimedia Commons";
}

export interface EncyclopediaSummary {
  title: string;
  extract: string;
  pageUrl: string;
  updatedAt: string | null;
  license: string;
  licenseUrl: string;
}

export interface EOLText {
  title: string;
  text: string;
  sourceName: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
  retrievedAt: string;
}

type CommonsImage = {
  title?: string;
  imageinfo?: Array<{
    thumburl?: string;
    descriptionurl?: string;
    extmetadata?: Record<string, { value?: string }>;
  }>;
};

function textFromHtml(value: string | undefined): string {
  return (value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizedTitle(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().replace(/[_–—-]+/g, " ").replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");
}

async function wikimediaJson<T>(url: string): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8_000);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        next: { revalidate: 86_400 },
        headers: { "User-Agent": WIKIMEDIA_AGENT, "Api-User-Agent": WIKIMEDIA_AGENT },
      });
      if (!response.ok) {
        if (response.status < 500 && response.status !== 429) throw new Error(`Wikimedia returned ${response.status}`);
        throw new Error(`Wikimedia temporarily returned ${response.status}`);
      }
      return await response.json() as T;
    } catch (error) {
      lastError = error;
      if (error instanceof Error && /^Wikimedia returned 4\d\d$/.test(error.message)) break;
      if (attempt < 1) await new Promise((resolve) => setTimeout(resolve, 200));
    } finally { clearTimeout(timeout); }
  }
  throw lastError instanceof Error ? lastError : new Error("Wikimedia request failed");
}

export async function getEncyclopediaSummary(scientificName: string, commonName?: string | null): Promise<EncyclopediaSummary | null> {
  const candidates = [scientificName, commonName].filter((value): value is string => Boolean(value?.trim()));
  for (const name of [...new Set(candidates)]) {
    try {
      const title = name.trim().replace(/\s+/g, "_");
      const summary = await wikimediaJson<{
        title?: string;
        extract?: string;
        timestamp?: string;
        content_urls?: { desktop?: { page?: string } };
      }>(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`);
      if (!summary.extract || !summary.content_urls?.desktop?.page) continue;
      const returnedTitle = normalizedTitle(summary.title ?? "");
      const verifiedCandidates = candidates.map(normalizedTitle);
      if (!verifiedCandidates.includes(returnedTitle)) continue;
      return {
        title: summary.title ?? name,
        extract: summary.extract,
        pageUrl: summary.content_urls.desktop.page,
        updatedAt: summary.timestamp ?? null,
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      };
    } catch {
      // Try the recorded common name if the scientific-name article is unavailable.
    }
  }
  return null;
}

function eolReusableLicense(value: string) {
  const license = value.toLowerCase();
  if (/by-nc|by-nd|non.?commercial|no.?derivatives|all rights reserved/.test(license)) return false;
  return /cc0|public domain|creativecommons\.org\/licenses\/by(?:-sa)?(?:\/|$)|cc by(?:-sa)?(?:\s|$)/.test(license);
}

/** EOL classic text API; retain only objects whose own license and source attribution are available. */
export async function getEOLTexts(scientificName: string): Promise<EOLText[]> {
  try {
    const searchUrl = new URL("https://eol.org/api/search/1.0.json"); searchUrl.searchParams.set("q", scientificName); searchUrl.searchParams.set("page", "1"); searchUrl.searchParams.set("exact", "true");
    const search = await cachedSourceJson<{ results?: Array<{ id?: number; title?: string; link?: string; content?: string }> }>(`eol:${searchUrl}`, 86_400_000, async () => {
      const response = await fetch(searchUrl, { signal: AbortSignal.timeout(10_000) }); if (!response.ok) throw new Error(`EOL search returned ${response.status}`); return response.json();
    });
    const exact = (search.results ?? []).find((item) => normalizedTitle(item.title ?? "") === normalizedTitle(scientificName) && item.id);
    if (!exact?.id) return [];
    const pageUrl = new URL(`https://eol.org/api/pages/1.0/${exact.id}.json`); pageUrl.searchParams.set("details", "true"); pageUrl.searchParams.set("texts_per_page", "20"); pageUrl.searchParams.set("subjects", "overview,description,biology,habitat,behavior,feeding,life history,reproduction,conservation"); pageUrl.searchParams.set("references", "true");
    const page = await cachedSourceJson<{ dataObjects?: Array<Record<string, unknown>> }>(`eol:${pageUrl}`, 86_400_000, async () => {
      const response = await fetch(pageUrl, { signal: AbortSignal.timeout(10_000) }); if (!response.ok) throw new Error(`EOL page returned ${response.status}`); return response.json();
    });
    return (page.dataObjects ?? []).flatMap((item) => {
      const text = String(item.description ?? "").trim(); const license = String(item.license ?? item.rights ?? "");
      const sourceUrl = String(item.source_url ?? item.reference ?? exact.link ?? `https://eol.org/pages/${exact.id}`);
      const licenseUrl = String(item.license_url ?? ""); const sourceName = String(item.source ?? item.title ?? "Encyclopedia of Life content partner");
      if (!text || !license || !eolReusableLicense(`${license} ${licenseUrl}`) || !/^https?:\/\//i.test(sourceUrl)) return [];
      return [{ title: String(item.title ?? "Natural history"), text, sourceName, sourceUrl, license, licenseUrl, retrievedAt: new Date().toISOString() }];
    }).slice(0, 10);
  } catch { return []; }
}

function hasReusableLicense(license: string, licenseUrl: string, copyrighted: string): boolean {
  const value = `${license} ${licenseUrl}`.toLowerCase();
  if (/by-nc|by-nd|non.?commercial|no.?derivatives|all rights reserved/.test(value)) return false;
  if (/cc0|public domain|united states government/.test(value) || copyrighted.toLowerCase() === "false") return true;
  return /creativecommons\.org\/licenses\/by(?:-sa)?\//.test(value) || /cc by(?:-sa)?(?:\s|$)/i.test(license);
}

export async function getSpeciesPhotos(scientificName: string, commonName?: string | null): Promise<SpeciesPhoto[]> {
  const queryName = scientificName.trim();
  const query = new URL("https://commons.wikimedia.org/w/api.php");
  query.searchParams.set("action", "query");
  query.searchParams.set("generator", "search");
  query.searchParams.set("gsrsearch", `filetype:bitmap "${queryName}"`);
  query.searchParams.set("gsrnamespace", "6");
  query.searchParams.set("gsrlimit", "20");
  query.searchParams.set("prop", "imageinfo");
  query.searchParams.set("iiprop", "url|extmetadata");
  query.searchParams.set("iiurlwidth", "1200");
  query.searchParams.set("format", "json");
  query.searchParams.set("formatversion", "2");
  try {
    const data = await wikimediaJson<{ query?: { pages?: CommonsImage[] } }>(query.toString());
    const target = queryName.toLowerCase();
    const alternate = commonName?.toLowerCase();
    const pages = data.query?.pages ?? [];
    const photos = pages.flatMap((page): SpeciesPhoto[] => {
      const info = page.imageinfo?.[0];
      const meta = info?.extmetadata ?? {};
      const title = textFromHtml(meta.ObjectName?.value) || (page.title ?? "").replace(/^File:/, "");
      const description = textFromHtml(meta.ImageDescription?.value);
      const searchable = `${page.title ?? ""} ${title} ${description}`.toLowerCase();
      const exactTaxonMatch = searchable.includes(target) || Boolean(alternate && searchable.includes(alternate));
      const license = textFromHtml(meta.LicenseShortName?.value) || textFromHtml(meta.UsageTerms?.value);
      const licenseUrl = textFromHtml(meta.LicenseUrl?.value);
      if (!info?.thumburl || !info.descriptionurl || !exactTaxonMatch || !hasReusableLicense(license, licenseUrl, meta.Copyrighted?.value ?? "")) return [];
      const creator = textFromHtml(meta.Attribution?.value) || textFromHtml(meta.Artist?.value) || textFromHtml(meta.Credit?.value) || "Creator not listed";
      return [{ url: info.thumburl, fileUrl: info.descriptionurl, title, description, creator, license, licenseUrl, source: "Wikimedia Commons" }];
    });
    const unique = new Map(photos.map((photo) => [photo.fileUrl, photo]));
    return [...unique.values()].slice(0, 6);
  } catch {
    return [];
  }
}
