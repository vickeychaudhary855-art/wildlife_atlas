"use client";

import { useMemo, useState } from "react";

type HistoricalRecord = {
  startYear: number;
  endYear: number;
  recordCount: number | null;
  countryCount: number | null;
};
type GraphType = "bar" | "line" | "area";

function formatCount(value: number | null) {
  return value === null ? "Unavailable" : value.toLocaleString("en");
}

function SeriesChart({
  title,
  description,
  records,
  valueFor,
  graphType,
  onGraphTypeChange,
}: {
  title: string;
  description: string;
  records: HistoricalRecord[];
  valueFor: (record: HistoricalRecord) => number | null;
  graphType: GraphType;
  onGraphTypeChange: (value: GraphType) => void;
}) {
  const values = records.map(valueFor);
  const max = Math.max(1, ...values.filter((value): value is number => value !== null));
  const points = useMemo(() => values.map((value, index) => ({
    x: records.length <= 1 ? 50 : 5 + (index / (records.length - 1)) * 90,
    y: value === null ? null : 92 - (value / max) * 78,
  })), [records, values, max]);
  const line = points.filter((point) => point.y !== null).map((point) => `${point.x},${point.y}`).join(" ");
  const area = `${line} 95,92 5,92`;

  return <figure className="rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] p-4 sm:p-6">
    <figcaption className="flex flex-wrap items-start justify-between gap-3">
      <div><h3 className="font-semibold text-foreground">{title}</h3><p className="mt-1 text-xs leading-5 text-[var(--muted)]">{description}</p></div>
      <fieldset className="flex items-center gap-1 rounded-full border border-[var(--card-border)] p-1 text-xs" aria-label={`${title} graph type`}>
        {(["bar", "line", "area"] as const).map((type) => <button key={type} type="button" aria-pressed={graphType === type} onClick={() => onGraphTypeChange(type)} className={`rounded-full px-3 py-1.5 capitalize transition ${graphType === type ? "bg-forest-800 text-white" : "text-[var(--muted)] hover:bg-forest-500/10"}`}>{type}</button>)}
      </fieldset>
    </figcaption>

    {graphType === "bar" ? <div role="img" aria-label={`${title} bar chart`} className="mt-5 grid h-56 grid-cols-8 items-end gap-1 border-b border-l border-[var(--card-border)] bg-[linear-gradient(to_top,rgba(100,116,107,0.09)_1px,transparent_1px)] bg-[length:100%_25%] px-1 pb-2 pt-3 sm:gap-3 sm:px-3">
      {records.map((record, index) => {
        const value = values[index];
        const height = value === null ? 0 : Math.max(2, (value / max) * 100);
        return <div key={record.startYear} className="group flex h-full min-w-0 flex-col items-center justify-end gap-1" title={`${record.startYear}–${record.endYear}: ${formatCount(value)}`}>
          <span className="text-[9px] font-medium tabular-nums text-[var(--muted)] sm:text-xs">{value === null ? "—" : value.toLocaleString("en")}</span>
          <div className="flex h-full w-full items-end justify-center"><div className={`w-full max-w-10 rounded-t-lg transition duration-300 group-hover:brightness-110 ${value === null ? "bg-slate-300/40 dark:bg-slate-600/30" : "bg-gradient-to-t from-emerald-800 via-emerald-600 to-lime-400 dark:from-emerald-700 dark:via-emerald-500 dark:to-lime-300"}`} style={{ height: value === null ? "2px" : `${height}%` }} /></div>
          <span className="whitespace-nowrap text-[9px] text-[var(--muted)] sm:text-[10px]">{record.startYear}s</span>
        </div>;
      })}
    </div> : <div className="mt-5">
      <svg role="img" aria-label={`${title} ${graphType} chart`} viewBox="0 0 100 100" preserveAspectRatio="none" className="h-56 w-full overflow-visible border-b border-l border-[var(--card-border)] bg-[linear-gradient(to_top,rgba(100,116,107,0.09)_1px,transparent_1px)] bg-[length:100%_25%]">
        {graphType === "area" && <polygon points={area} fill="rgba(16, 120, 78, .18)" />}
        <polyline points={line} fill="none" stroke="rgb(16, 120, 78)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((point, index) => point.y === null ? null : <circle key={records[index].startYear} cx={point.x} cy={point.y} r="1.3" fill="rgb(132, 204, 22)" stroke="rgb(16, 120, 78)" strokeWidth=".7" vectorEffect="non-scaling-stroke"><title>{records[index].startYear}–{records[index].endYear}: {formatCount(values[index])}</title></circle>)}
      </svg>
      <div className="mt-2 grid grid-cols-8 gap-1 text-center text-[9px] text-[var(--muted)] sm:text-[10px]">{records.map((record) => <span key={record.startYear}>{record.startYear}s</span>)}</div>
      <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-8">{records.map((record, index) => <div key={record.startYear} className="text-center"><span className="text-[10px] tabular-nums text-foreground sm:text-xs">{formatCount(values[index])}</span></div>)}</div>
    </div>}
  </figure>;
}

export function HistoricalRecords({ records }: { records: HistoricalRecord[] }) {
  const [graphType, setGraphType] = useState<GraphType>("bar");
  return <section className="rounded-[1.75rem] border border-[var(--card-border)] bg-forest-950/[0.035] p-4 sm:p-7 dark:bg-forest-950/30">
    <div className="rounded-[1.5rem] bg-gradient-to-br from-[#10251b] via-[#173b2b] to-[#27553a] p-5 text-white sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">Historical records · GBIF</p><h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">What the timeline can tell us</h2></div><span className="rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-xs font-semibold text-emerald-50">{records[0]?.startYear}–{records[records.length - 1]?.endYear} · decade view</span></div>
      <p className="mt-3 max-w-4xl text-sm leading-6 text-emerald-50/75">Choose a graph style for the numeric records below. These count indexed observations and specimens by decade, not animals alive; changes can reflect survey effort, digitization, or reporting.</p>
    </div>
    <div className="mt-5 grid gap-4 lg:grid-cols-2">
      <SeriesChart title="Occurrence records by decade" description="Number of GBIF records indexed for this taxon during each period." records={records} valueFor={(record) => record.recordCount} graphType={graphType} onGraphTypeChange={setGraphType} />
      <SeriesChart title="Countries represented in records" description="Countries with at least one indexed record in each period. This does not measure range or habitat area." records={records} valueFor={(record) => record.countryCount} graphType={graphType} onGraphTypeChange={setGraphType} />
    </div>
    <div className="mt-5 grid gap-3 sm:grid-cols-2">
      <div className="rounded-2xl border border-amber-500/15 bg-amber-500/[0.06] p-4 text-sm leading-6 text-[var(--muted)] sm:p-5"><strong className="text-foreground">Population history:</strong> exact species population counts require repeated, standardized field surveys. GBIF record totals cannot provide those counts; no licensed population time-series is connected here. <a className="font-medium text-forest-700 underline dark:text-forest-300" href="https://livingplanetindex.org/search" target="_blank" rel="noreferrer">Check the Living Planet Index database</a> for measured populations (its data-use terms apply).</div>
      <div className="rounded-2xl border border-amber-500/15 bg-amber-500/[0.06] p-4 text-sm leading-6 text-[var(--muted)] sm:p-5"><strong className="text-foreground">Habitat history:</strong> these occurrence records do not measure habitat loss or gain. A species-specific habitat-area series is not available from the connected sources.</div>
    </div>
    <p className="mt-4 text-xs text-[var(--muted)]">Source: GBIF occurrence API · Retrieved with the species profile. A dash means that decade&apos;s query was unavailable; zero means GBIF returned no matching records.</p>
  </section>;
}
