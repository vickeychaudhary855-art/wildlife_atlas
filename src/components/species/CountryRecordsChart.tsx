"use client";

import { useMemo, useState } from "react";

type Country = { country: string; count: number };
type View = "bar" | "donut";
const COLORS = ["#15803d", "#65a30d", "#0f766e", "#4d7c0f", "#0e7490", "#84cc16"];

export function CountryRecordsChart({ countries }: { countries: Country[] }) {
  const [view, setView] = useState<View>("bar");
  const places = countries.slice(0, 6);
  const total = places.reduce((sum, place) => sum + place.count, 0);
  const max = Math.max(1, ...places.map((place) => place.count));
  const conic = useMemo(() => {
    let cursor = 0;
    const stops = places.map((place, index) => {
      const start = cursor;
      cursor += total ? (place.count / total) * 100 : 0;
      return `${COLORS[index % COLORS.length]} ${start}% ${cursor}%`;
    });
    return `conic-gradient(${stops.join(", ")})`;
  }, [places, total]);

  return <section className="mt-5 rounded-2xl border border-[var(--card-border)] bg-[var(--background)] p-4 sm:p-5">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-sm font-semibold text-foreground">Countries with the most records · GBIF</h3><p className="mt-1 text-xs text-[var(--muted)]">Records are collection and observation records, not animal counts.</p></div><fieldset className="flex items-center gap-1 rounded-full border border-[var(--card-border)] p-1 text-xs" aria-label="Country graph type">{(["bar", "donut"] as const).map((type) => <button type="button" key={type} aria-pressed={view === type} onClick={() => setView(type)} className={`rounded-full px-3 py-1.5 capitalize ${view === type ? "bg-forest-800 text-white" : "text-[var(--muted)] hover:bg-forest-500/10"}`}>{type}</button>)}</fieldset></div>
    {view === "bar" ? <ul role="img" aria-label="Horizontal bar chart of GBIF records by country" className="mt-5 space-y-3">{places.map((item, index) => <li key={item.country}><div className="mb-1 flex justify-between gap-3 text-xs"><span className="text-foreground">{item.country}</span><span className="tabular-nums text-[var(--muted)]">{item.count.toLocaleString("en")}</span></div><div className="h-2.5 overflow-hidden rounded-full bg-forest-500/10"><div className="h-full rounded-full transition-all" style={{ width: `${Math.max(2, (item.count / max) * 100)}%`, backgroundColor: COLORS[index % COLORS.length] }} /></div></li>)}</ul> : <div className="mt-5 grid items-center gap-5 sm:grid-cols-[180px_1fr]"><div role="img" aria-label="Donut chart of the six countries with the most records" className="relative mx-auto h-40 w-40 rounded-full" style={{ background: conic }}><div className="absolute inset-5 flex flex-col items-center justify-center rounded-full bg-[var(--card-bg)] text-center"><span className="font-serif text-2xl font-semibold text-foreground">{total.toLocaleString("en")}</span><span className="text-[10px] text-[var(--muted)]">records shown</span></div></div><ul className="space-y-2">{places.map((item, index) => <li key={item.country} className="flex items-center justify-between gap-3 text-xs"><span className="inline-flex items-center gap-2 text-foreground"><i className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />{item.country}</span><span className="tabular-nums text-[var(--muted)]">{item.count.toLocaleString("en")}</span></li>)}</ul></div>}
  </section>;
}
