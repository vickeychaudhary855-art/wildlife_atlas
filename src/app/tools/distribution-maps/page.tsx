import Link from "next/link";
import { ArrowLeft, Map } from "lucide-react";
import { OccurrenceMap } from "@/components/species/OccurrenceMap";

export default function DistributionMapsPage() {
  return <main className="min-h-screen py-10">
    <div className="mx-auto mb-8 max-w-6xl px-4 sm:px-6 lg:px-8">
      <Link href="/tools" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest-700 transition-colors hover:text-forest-500 dark:text-forest-300"><ArrowLeft className="h-4 w-4" />Back to Research Tools</Link>
      <div className="mx-auto mt-8 max-w-3xl text-center"><h1 className="flex items-center justify-center gap-3 font-serif text-3xl font-medium tracking-tight text-foreground sm:text-5xl"><Map className="h-8 w-8 text-forest-600" />Occurrence location explorer</h1><p className="mt-3 text-sm leading-6 text-[var(--muted)]">Explore real, quality-filtered coordinate records. This visualization does not infer native range or current occupancy.</p></div>
    </div>
    <OccurrenceMap />
  </main>;
}
