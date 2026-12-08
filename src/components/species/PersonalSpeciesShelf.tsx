"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Clock3 } from "lucide-react";

type SpeciesItem = { key: number; name: string; scientificName: string };

function readItems(storageKey: string): SpeciesItem[] {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? "[]") as Array<SpeciesItem | number>;
    return value.filter((item): item is SpeciesItem => typeof item === "object" && typeof item.key === "number");
  } catch { return []; }
}

export function PersonalSpeciesShelf() {
  const [saved, setSaved] = useState<SpeciesItem[]>([]);
  const [recent, setRecent] = useState<SpeciesItem[]>([]);

  useEffect(() => {
    setSaved(readItems("wildlife-atlas:favorites"));
    setRecent(readItems("wildlife-atlas:recent"));
  }, []);

  if (!saved.length && !recent.length) return null;
  return <section className="mx-auto grid max-w-7xl gap-5 px-4 pt-8 sm:grid-cols-2 sm:px-6 lg:px-8" aria-label="Your animal shelf">
    {saved.length > 0 && <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] p-5">
      <h2 className="flex items-center gap-2 font-semibold text-foreground"><Bookmark className="h-4 w-4 text-forest-700 dark:text-forest-300" />Saved species</h2>
      <ul className="mt-3 flex flex-wrap gap-2">{saved.map((item) => <li key={item.key}><Link href={`/species/${item.key}`} className="inline-flex items-center gap-2 rounded-full bg-forest-500/10 px-3 py-2 text-sm font-medium text-forest-900 transition hover:bg-forest-500/20 dark:text-forest-100">{item.name}<span className="text-xs italic opacity-70">{item.scientificName}</span></Link></li>)}</ul>
    </div>}
    {recent.length > 0 && <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] p-5">
      <h2 className="flex items-center gap-2 font-semibold text-foreground"><Clock3 className="h-4 w-4 text-forest-700 dark:text-forest-300" />Recently viewed</h2>
      <ul className="mt-3 flex flex-wrap gap-2">{recent.slice(0, 6).map((item) => <li key={item.key}><Link href={`/species/${item.key}`} className="inline-flex items-center gap-2 rounded-full border border-[var(--card-border)] px-3 py-2 text-sm font-medium text-foreground transition hover:border-forest-500/40">{item.name}<span className="text-xs italic text-[var(--muted)]">{item.scientificName}</span></Link></li>)}</ul>
    </div>}
  </section>;
}
