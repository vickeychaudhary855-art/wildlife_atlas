"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight, PawPrint, Search, Sparkles } from "lucide-react";
import { PersonalSpeciesShelf } from "@/components/species/PersonalSpeciesShelf";

type Taxon = { key: number; scientificName: string; canonicalName?: string; rank: string; family?: string; order?: string; class?: string; phylum?: string; commonName: string | null; slug: string; extinct?: boolean };
type Result = { results: Taxon[]; count: number; page: number; pageSize: number; source?: string; fallback?: boolean; error?: string };
const GROUPS = [{ label: "All animals", value: "" }, { label: "Mammals", value: "Mammalia" }, { label: "Birds", value: "Aves" }, { label: "Reptiles", value: "Reptilia" }, { label: "Amphibians", value: "Amphibia" }, { label: "Fish", value: "Actinopterygii" }, { label: "Insects", value: "Insecta" }];

function ExploreContent() {
  const params = useSearchParams();
  const router = useRouter();
  const initial = params.get("q") ?? "";
  const initialClass = params.get("class") ?? "";
  const initialExtinct = params.get("extinct") === "true";
  const [query, setQuery] = useState(initial);
  const [submitted, setSubmitted] = useState(initial);
  const [page, setPage] = useState(1);
  const [selectedClass, setSelectedClass] = useState(initialClass);
  const [extinctOnly, setExtinctOnly] = useState(initialExtinct);
  const [data, setData] = useState<Result | null>(null);
  const [suggestions, setSuggestions] = useState<Taxon[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  useEffect(() => {
    try { setSearchHistory(JSON.parse(localStorage.getItem("wildlife-atlas:searches") ?? "[]") as string[]); } catch { setSearchHistory([]); }
  }, []);

  useEffect(() => { setQuery(initial); setSubmitted(initial); }, [initial]);
  useEffect(() => { setSelectedClass(initialClass); }, [initialClass]);
  useEffect(() => { setExtinctOnly(initialExtinct); }, [initialExtinct]);
  useEffect(() => {
    if (!submitted.trim() && !selectedClass) { setData(null); return; }
    const controller = new AbortController();
    setLoading(true);
    fetch(`/api/species/search?q=${encodeURIComponent(submitted)}&page=${page}&limit=20${selectedClass ? `&class=${encodeURIComponent(selectedClass)}` : ""}${extinctOnly ? "&extinct=true" : ""}`, { signal: controller.signal })
      .then(async (response) => { const result = await response.json(); if (!response.ok && !result.results) throw new Error(result.error || "Search is unavailable."); return result as Result; })
      .then(setData).catch((error: unknown) => { if ((error as Error).name !== "AbortError") setData({ results: [], count: 0, page, pageSize: 20, error: (error as Error).message }); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [submitted, page, selectedClass, extinctOnly]);

  useEffect(() => {
    const value = query.trim();
    if (value.length < 2 || value.toLocaleLowerCase() === submitted.trim().toLocaleLowerCase()) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch(`/api/species/search?q=${encodeURIComponent(value)}&limit=5${selectedClass ? `&class=${encodeURIComponent(selectedClass)}` : ""}${extinctOnly ? "&extinct=true" : ""}`, { signal: controller.signal })
        .then((response) => response.json() as Promise<Result>)
        .then((result) => setSuggestions(result.results ?? []))
        .catch((error: unknown) => { if ((error as Error).name !== "AbortError") setSuggestions([]); });
    }, 350);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [query, submitted, selectedClass, extinctOnly]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const value = query.trim();
    setPage(1); setSubmitted(value);
    if (value) {
      setSearchHistory((history) => {
        const next = [value, ...history.filter((item) => item.toLocaleLowerCase() !== value.toLocaleLowerCase())].slice(0, 8);
        try { localStorage.setItem("wildlife-atlas:searches", JSON.stringify(next)); } catch { /* Search works without browser storage. */ }
        return next;
      });
    }
    const next = new URLSearchParams();
    if (value) next.set("q", value);
    if (selectedClass) next.set("class", selectedClass);
    if (extinctOnly) next.set("extinct", "true");
    const search = next.toString();
    router.replace(`/explore${search ? `?${search}` : ""}`);
  }

  function selectGroup(value: string) {
    setSelectedClass(value); setPage(1);
    const next = new URLSearchParams();
    if (submitted.trim()) next.set("q", submitted.trim());
    if (value) next.set("class", value);
    if (extinctOnly) next.set("extinct", "true");
    const search = next.toString();
    router.replace(`/explore${search ? `?${search}` : ""}`);
  }

  function toggleExtinct(checked: boolean) {
    setExtinctOnly(checked); setPage(1);
    const next = new URLSearchParams();
    if (submitted.trim()) next.set("q", submitted.trim());
    if (selectedClass) next.set("class", selectedClass);
    if (checked) next.set("extinct", "true");
    router.replace(`/explore${next.size ? `?${next}` : ""}`);
  }

  const pages = Math.max(1, Math.ceil((data?.count ?? 0) / 20));
  const selectedLabel = GROUPS.find((group) => group.value === selectedClass)?.label;

  return <div className="min-h-screen pb-20">
    <section className="bg-[#10251b] px-4 py-14 text-white sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="mb-4 inline-flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#D9B37B]"><Sparkles className="h-4 w-4 text-[#D99B52]" /> Search the living world</p>
        <div><h1 className="max-w-3xl font-serif text-4xl font-medium leading-tight tracking-tight sm:text-6xl">A name is the beginning of a story.</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-emerald-50/70 sm:text-base">Search animals by common or scientific name. Open a result for accepted taxonomy, photographs, recorded range, and sourced notes.</p></div>
        <form onSubmit={submit} className="relative mt-8 max-w-4xl">
          <label htmlFor="species-search" className="sr-only">Search common or scientific species name</label>
          <div className="flex rounded-2xl border border-white/[0.12] bg-[#121A16]/85 p-2 shadow-xl ring-1 ring-white/[0.04] backdrop-blur-md focus-within:ring-4 focus-within:ring-[#D99B52]/15">
            <Search className="ml-3 mt-3.5 h-5 w-5 shrink-0 text-emerald-200" />
            <input id="species-search" list="recent-animal-searches" value={query} onChange={(event) => setQuery(event.target.value)} className="min-w-0 flex-1 bg-transparent px-3 py-3 text-base text-white outline-none placeholder:text-white/45 sm:px-4 sm:text-lg" placeholder="Try lion or Panthera leo" />
            <datalist id="recent-animal-searches">{searchHistory.map((item) => <option key={item} value={item} />)}</datalist>
            <button className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-forest-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-forest-700">Search <ArrowRight className="h-4 w-4" /></button>
          </div>
          {suggestions.length > 0 && <ul className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-white/15 bg-[#10251b] shadow-xl" aria-label="Animal search suggestions">{suggestions.map((item) => <li key={item.key}><Link href={`/species/${item.key}`} onClick={() => setSuggestions([])} className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3 text-left transition last:border-0 hover:bg-white/10"><span className="font-medium text-white">{item.commonName || item.canonicalName || item.scientificName}<span className="ml-3 text-sm italic text-emerald-100/70">{item.scientificName}</span></span><span className="shrink-0 text-[10px] uppercase tracking-wider text-emerald-100/60">{item.rank.toLowerCase()}</span></Link></li>)}</ul>}
        </form>
        <label className="mt-4 inline-flex cursor-pointer items-center gap-3 rounded-full border border-white/10 bg-white/[0.035] px-4 py-2.5 text-sm text-[#D1D5CE]"><input type="checkbox" checked={extinctOnly} onChange={(event) => toggleExtinct(event.target.checked)} className="h-4 w-4 accent-[#D99B52]" />Search extinct taxa in GBIF</label>
        <div className="mt-5 flex flex-wrap gap-2">{GROUPS.map((group) => <button key={group.value || "all"} onClick={() => selectGroup(group.value)} className={`rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${selectedClass === group.value ? "border border-[#D99B52]/35 bg-[#D99B52]/15 text-[#E6B36F]" : "border border-white/10 bg-white/[0.035] text-[#AAB5AE] hover:bg-white/[0.08] hover:text-[#F4F2EC]"}`}>{group.label}</button>)}</div>
      </div>
    </section>

    <PersonalSpeciesShelf />
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700 dark:text-forest-300">{submitted ? "Search results" : "Ready when you are"}</p><h2 className="mt-1 font-serif text-2xl font-medium text-foreground sm:text-3xl">{submitted ? `Looking for “${submitted}”` : selectedClass ? `${selectedLabel ?? "Animal"} search` : "What would you like to find?"}</h2></div>
        <p aria-live="polite" className="text-sm text-[var(--muted)]">{loading ? "Searching the catalog…" : data ? `${data.count.toLocaleString()} matching name${data.count === 1 ? "" : "s"}${pages > 1 ? ` · page ${page} of ${pages}` : ""}` : selectedClass ? `Search within ${selectedLabel?.toLowerCase() ?? "this group"}.` : "Enter a name to begin."}</p>
      </div>

      {data?.error && <p role="alert" className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-100">{data.error}</p>}
      {data?.fallback && <p className="mb-4 rounded-xl bg-forest-500/5 p-3 text-xs text-[var(--muted)]">Using a cross-checked fallback taxonomy source.</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data?.results.map((taxon) => <Link key={taxon.key} href={`/species/${taxon.key}`} className="group relative overflow-hidden rounded-[1.5rem] border border-[var(--card-border)] bg-[var(--card-bg)] p-5 transition duration-300 hover:-translate-y-1 hover:border-forest-500/40 hover:shadow-xl hover:shadow-forest-950/5 sm:p-6">
        <div className="absolute -right-7 -top-7 flex h-28 w-28 items-center justify-center rounded-full bg-forest-500/[0.07] text-forest-700/40 transition group-hover:scale-110 dark:text-forest-200/20"><PawPrint className="h-12 w-12" /></div>
        <div className="relative"><div className="flex flex-wrap gap-2"><span className="inline-flex rounded-full bg-forest-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-forest-800 dark:text-forest-200">Accepted {taxon.rank.toLowerCase()}</span>{taxon.extinct && <span className="inline-flex rounded-full bg-stone-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-stone-700 dark:text-stone-200">Listed extinct</span>}</div><h3 className="mt-5 font-serif text-2xl font-semibold leading-tight text-foreground">{taxon.commonName || taxon.canonicalName || taxon.scientificName}</h3><p className="mt-2 text-sm italic text-forest-700 dark:text-forest-300">{taxon.scientificName}</p><div className="mt-5 flex flex-wrap gap-1.5">{[taxon.class, taxon.order, taxon.family].filter(Boolean).map((rank) => <span key={rank} className="rounded-full border border-[var(--card-border)] px-2.5 py-1 text-[10px] text-[var(--muted)]">{rank}</span>)}</div><div className="mt-6 flex items-center justify-between border-t border-[var(--card-border)] pt-4 text-xs text-[var(--muted)]"><span>GBIF taxon {taxon.key}</span><span className="inline-flex items-center gap-1 font-semibold text-forest-700 dark:text-forest-300">Open field guide <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span></div></div>
      </Link>)}</div>

      {!loading && (submitted || selectedClass) && data?.results.length === 0 && !data.error && <div className="rounded-[1.5rem] border border-dashed border-[var(--card-border)] bg-[var(--card-bg)] px-6 py-12 text-center"><PawPrint className="mx-auto h-9 w-9 text-forest-700/40 dark:text-forest-200/40" /><h3 className="mt-4 font-serif text-2xl text-foreground">No matching animal records</h3><p className="mt-2 text-sm text-[var(--muted)]">Try another common name, scientific name, or taxonomic group.</p></div>}
      {!submitted && !selectedClass && <div className="rounded-[1.5rem] border border-dashed border-[var(--card-border)] bg-[var(--card-bg)] px-6 py-12 text-center"><Search className="mx-auto h-8 w-8 text-forest-700/40 dark:text-forest-200/40" /><h3 className="mt-4 font-serif text-2xl text-foreground">Start with any animal</h3><p className="mt-2 text-sm text-[var(--muted)]">Type a name above. The search accepts common names and scientific names.</p></div>}
      {data && pages > 1 && <nav className="mt-8 flex justify-center gap-4" aria-label="Search pages"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-full border border-[var(--card-border)] px-5 py-2 text-sm disabled:opacity-40">Previous</button><span className="py-2 text-sm text-[var(--muted)]">Page {page} of {pages}</span><button disabled={page >= pages} onClick={() => setPage(page + 1)} className="rounded-full border border-[var(--card-border)] px-5 py-2 text-sm disabled:opacity-40">Next</button></nav>}
      <p className="mt-10 text-xs leading-5 text-[var(--muted)]">Taxonomy: <a className="underline" href="https://www.gbif.org/" target="_blank" rel="noreferrer">GBIF</a> and <a className="underline" href="https://www.catalogueoflife.org/" target="_blank" rel="noreferrer">Catalogue of Life</a>. Common-name discovery also checks <a className="underline" href="https://www.inaturalist.org/" target="_blank" rel="noreferrer">iNaturalist</a>; each result is validated against GBIF.</p>
    </section>
  </div>;
}

export default function ExplorePage() { return <Suspense fallback={<div className="min-h-screen px-4 py-28 text-center text-[var(--muted)]">Loading species search…</div>}><ExploreContent /></Suspense>; }
