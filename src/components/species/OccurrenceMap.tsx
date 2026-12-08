"use client";

import Image from "next/image";
import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, LoaderCircle, MapPin, Search } from "lucide-react";

type Taxon = { key: number; scientificName: string; canonicalName?: string; rank: string; commonName: string | null };
type Point = { key: number; scientificName?: string; decimalLatitude: number; decimalLongitude: number; eventDate?: string; country?: string; basisOfRecord?: string; datasetName?: string; recordedBy?: string; coordinateUncertaintyInMeters?: number; license?: string };
type SearchData = { results?: Taxon[]; error?: string };
type OccurrenceData = { results: Point[]; count: number; offset: number; pageSize: number; totalReturned: number; hasMore: boolean; source: string; retrievedAt: string };

function mapPoint(point: Point) {
  const latitude = Math.max(-85.0511, Math.min(85.0511, point.decimalLatitude)) * Math.PI / 180;
  return { x: ((point.decimalLongitude + 180) / 360) * 512, y: ((1 - Math.log(Math.tan(latitude) + 1 / Math.cos(latitude)) / Math.PI) / 2) * 512 };
}

function clusterPoints(points: Point[]) {
  const groups = new Map<string, { x: number; y: number; points: Point[] }>();
  for (const point of points) {
    const { x, y } = mapPoint(point); const id = `${Math.floor(x / 20)}:${Math.floor(y / 20)}`;
    const group = groups.get(id) ?? { x: 0, y: 0, points: [] }; group.x += x; group.y += y; group.points.push(point); groups.set(id, group);
  }
  return [...groups.values()].map((group) => ({ x: group.x / group.points.length, y: group.y / group.points.length, points: group.points }));
}

export function OccurrenceMap() {
  const [query, setQuery] = useState(""); const [taxon, setTaxon] = useState<Taxon | null>(null); const [data, setData] = useState<OccurrenceData | null>(null);
  const [loading, setLoading] = useState(false); const [error, setError] = useState(""); const [searching, setSearching] = useState(false); const [baseMapError, setBaseMapError] = useState(false);
  const [limit, setLimit] = useState(100); const [offset, setOffset] = useState(0); const [country, setCountry] = useState(""); const [bbox, setBbox] = useState("");
  const clusters = useMemo(() => clusterPoints(data?.results ?? []), [data]);

  useEffect(() => {
    if (!taxon) { setData(null); return; }
    const controller = new AbortController(); setLoading(true); setError("");
    const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    if (country.trim()) params.set("country", country.trim().toUpperCase()); if (bbox.trim()) params.set("bbox", bbox.trim());
    fetch(`/api/species/${taxon.key}/occurrences?${params}`, { signal: controller.signal })
      .then(async (response) => { const result = await response.json() as OccurrenceData & { error?: string }; if (!response.ok) throw new Error(result.error || "Occurrence locations are unavailable."); return result; })
      .then(setData).catch((reason: unknown) => { if ((reason as Error).name !== "AbortError") setError((reason as Error).message || "Occurrence locations are unavailable."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [taxon, limit, offset, country, bbox]);

  async function search(event: FormEvent) {
    event.preventDefault(); const value = query.trim(); if (value.length < 2) { setError("Enter at least two characters to search."); return; }
    setSearching(true); setError(""); setTaxon(null); setOffset(0); setBaseMapError(false);
    try {
      const response = await fetch(`/api/species/search?q=${encodeURIComponent(value)}&limit=10`); const result = await response.json() as SearchData;
      if (!response.ok) throw new Error(result.error || "Taxonomy search is unavailable."); if (!result.results?.length) throw new Error("No accepted animal taxon matched that name.");
      const normalizedValue = value.toLocaleLowerCase().replace(/[\s_]+/g, " ").trim();
      const picked = result.results.find((item) => item.commonName?.toLocaleLowerCase() === normalizedValue) ?? result.results.find((item) => item.scientificName.replace(/\s*\([^)]*\)/g, "").toLocaleLowerCase() === normalizedValue) ?? result.results[0];
      setTaxon(picked);
    } catch (reason) { setError((reason as Error).message || "Taxonomy search is unavailable."); } finally { setSearching(false); }
  }

  return <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8" aria-labelledby="occurrence-map-title"><div className="rounded-3xl border border-[var(--card-border)] bg-[var(--card-bg)] p-5 shadow-sm sm:p-8">
    <h2 id="occurrence-map-title" className="text-xl font-semibold text-foreground">Explore recorded locations</h2>
    <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--muted)]">Search a taxon to plot georeferenced GBIF occurrence records. These records are not a confirmed native range, current presence, or population estimate.</p>
    <form onSubmit={search} className="mt-5 flex max-w-3xl gap-2"><label htmlFor="map-taxon-search" className="sr-only">Search a species for occurrence locations</label><div className="flex min-w-0 flex-1 items-center rounded-xl border border-[var(--card-border)] bg-[var(--background)] px-3"><Search className="h-4 w-4 shrink-0 text-[var(--muted)]" /><input id="map-taxon-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try Panthera tigris or lion" className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-foreground outline-none" /></div><button type="submit" disabled={searching} className="inline-flex items-center gap-2 rounded-xl bg-forest-800 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">{searching ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}Find records</button></form>
    {error && <p role="alert" className="mt-4 rounded-xl border border-rose-500/25 bg-rose-500/10 p-4 text-sm text-rose-800 dark:text-rose-200">{error}</p>}
    {taxon && <div className="mt-6 overflow-hidden rounded-2xl border border-[var(--card-border)]"><header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--card-border)] bg-[var(--background)] p-4"><div><h3 className="font-semibold text-foreground">{taxon.commonName || taxon.canonicalName || taxon.scientificName}</h3><p className="text-sm italic text-[var(--muted)]">{taxon.scientificName} · {taxon.rank.toLowerCase()}</p></div><Link href={`/species/${taxon.key}`} className="inline-flex items-center gap-1 text-sm font-semibold text-forest-700 underline dark:text-forest-300">Open profile <ArrowUpRight className="h-4 w-4" /></Link></header>
      <div className="grid gap-2 border-b border-[var(--card-border)] p-4 sm:grid-cols-4"><label className="text-xs text-[var(--muted)]">Records per page<select value={limit} onChange={(event) => { setLimit(Number(event.target.value)); setOffset(0); }} className="mt-1 block w-full rounded-lg border border-[var(--card-border)] bg-[var(--background)] p-2 text-foreground"><option value={50}>50</option><option value={100}>100</option><option value={200}>200</option><option value={300}>300</option></select></label><label className="text-xs text-[var(--muted)]">Country code (ISO 2 letters)<input value={country} maxLength={2} onChange={(event) => { setCountry(event.target.value.toUpperCase()); setOffset(0); }} placeholder="IN" className="mt-1 block w-full rounded-lg border border-[var(--card-border)] bg-[var(--background)] p-2 text-foreground" /></label><label className="text-xs text-[var(--muted)] sm:col-span-2">Bounds: west,south,east,north<input value={bbox} onChange={(event) => { setBbox(event.target.value); setOffset(0); }} placeholder="68,7,97,36" className="mt-1 block w-full rounded-lg border border-[var(--card-border)] bg-[var(--background)] p-2 text-foreground" /></label></div>
      {loading && <div className="flex min-h-64 items-center justify-center gap-3 bg-slate-950 text-sm text-white"><LoaderCircle className="h-5 w-5 animate-spin" />Loading GBIF location records…</div>}
      {!loading && data && <>{data.results.length > 0 ? <div className="overflow-hidden bg-[#0d2118]"><div className="relative mx-auto aspect-square w-full max-w-[700px] overflow-hidden bg-[#d7e3df]"><div className="absolute inset-0 grid grid-cols-2 grid-rows-2">{[[0,0],[1,0],[0,1],[1,1]].map(([x,y]) => <div className="relative" key={`${x}-${y}`} aria-hidden="true"><Image src={`https://tile.openstreetmap.org/1/${x}/${y}.png`} alt="" fill unoptimized sizes="50vw" onError={() => setBaseMapError(true)} className="object-cover" /></div>)}</div><svg viewBox="0 0 512 512" role="img" aria-label={`${clusters.length} clusters representing ${data.results.length} GBIF records`} className="absolute inset-0 block h-full w-full">{clusters.map((cluster, index) => { const point = cluster.points[0]; const count = cluster.points.length; const radius = count > 1 ? Math.min(16, 6 + Math.log2(count) * 2) : 4; return <g key={`${index}-${point.key}`}><circle cx={cluster.x} cy={cluster.y} r={radius} fill="#84cc16" fillOpacity=".85" stroke="#14261a" strokeWidth="1.4"><title>{count > 1 ? `${count} occurrence records clustered in this map cell` : `${point.scientificName || taxon.scientificName} · ${point.decimalLatitude.toFixed(4)}, ${point.decimalLongitude.toFixed(4)}${point.country ? ` · ${point.country}` : ""}${point.eventDate ? ` · ${point.eventDate}` : ""}`}</title></circle>{count > 1 && <text x={cluster.x} y={cluster.y + 3} textAnchor="middle" fontSize="8" fontWeight="bold" fill="#14261a">{count}</text>}</g>; })}</svg>{baseMapError && <p className="absolute left-2 top-2 rounded bg-white/90 px-2 py-1 text-[10px] text-slate-800">Map tiles unavailable; occurrence coordinates remain plotted.</p>}</div><div className="flex flex-wrap items-center justify-between gap-2 bg-black/20 px-4 py-3 text-xs text-emerald-50/80"><span><MapPin className="mr-1 inline h-3.5 w-3.5" />Fetched {data.totalReturned}; displayed {data.results.length} records in {clusters.length} clusters · {data.count.toLocaleString()} match filters</span><span>GBIF occurrences · coordinates may be generalized</span></div><p className="px-4 pb-3 text-right text-[10px] text-emerald-50/70">Basemap © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">OpenStreetMap contributors</a></p></div> : <p className="p-8 text-center text-sm text-[var(--muted)]">GBIF has no coordinate records for this taxon under the selected filters.</p>}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--card-border)] px-4 py-3 text-xs text-[var(--muted)]"><a className="underline" href={`https://www.gbif.org/occurrence/search?taxon_key=${taxon.key}&has_coordinate=true&has_geospatial_issue=false`} target="_blank" rel="noreferrer">Source: GBIF occurrence search</a><span>Offset {data.offset} · retrieved {new Date(data.retrievedAt).toLocaleString()}</span></div><div className="flex items-center justify-between border-t border-[var(--card-border)] px-4 py-3"><button disabled={offset === 0 || loading} onClick={() => setOffset(Math.max(0, offset - limit))} className="rounded-lg border border-[var(--card-border)] px-3 py-2 text-sm disabled:opacity-40">Previous</button><span className="text-xs text-[var(--muted)]">Records {offset + 1}–{offset + data.totalReturned} of {data.count.toLocaleString()}</span><button disabled={!data.hasMore || loading} onClick={() => setOffset(offset + limit)} className="rounded-lg border border-[var(--card-border)] px-3 py-2 text-sm disabled:opacity-40">Next</button></div></>}
      {!loading && error && <p className="p-8 text-center text-sm text-[var(--muted)]">The map could not load. Adjust the filters or retry the lookup.</p>}
    </div>}
  </div></section>;
}
