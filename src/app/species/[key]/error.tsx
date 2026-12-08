"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function SpeciesError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("Species profile failed to load", error); }, [error]);
  return <main className="mx-auto max-w-2xl px-4 py-24 text-center"><h1 className="text-2xl font-bold text-foreground">This profile could not load</h1><p className="mt-3 text-sm leading-6 text-[var(--muted)]">A biodiversity source may be temporarily unavailable. Try again in a moment or return to animal search.</p><div className="mt-6 flex justify-center gap-3"><button onClick={reset} className="rounded-xl bg-forest-800 px-4 py-3 text-sm font-semibold text-white">Try again</button><Link href="/explore" className="rounded-xl border border-[var(--card-border)] px-4 py-3 text-sm font-semibold text-foreground">Search animals</Link></div></main>;
}
