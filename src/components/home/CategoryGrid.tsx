import Link from "next/link";
import {
  Footprints, Feather, Eye, Droplets, Fish, Waves,
  Anchor, Bug, Compass, Shell, Shield, Sparkles, ArrowUpRight,
} from "lucide-react";
import { TAXONOMIC_GROUPS } from "@/data/taxonomyGroups";

const HOME_GROUPS = TAXONOMIC_GROUPS.slice(0, 6);

const ICON_MAP: Record<string, React.ReactNode> = {
  Footprints: <Footprints className="h-5 w-5" />,
  Feather: <Feather className="h-5 w-5" />,
  Eye: <Eye className="h-5 w-5" />,
  Droplets: <Droplets className="h-5 w-5" />,
  Fish: <Fish className="h-5 w-5" />,
  Waves: <Waves className="h-5 w-5" />,
  Anchor: <Anchor className="h-5 w-5" />,
  Bug: <Bug className="h-5 w-5" />,
  Compass: <Compass className="h-5 w-5" />,
  Shell: <Shell className="h-5 w-5" />,
  Shield: <Shield className="h-5 w-5" />,
  Sparkles: <Sparkles className="h-5 w-5" />,
};

export function CategoryGrid() {
  return (
    <section id="explore" className="relative overflow-hidden bg-[#0e1912] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-forest-900/[0.06] dark:border-white/[0.04]" />
      <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full border border-forest-900/[0.06] dark:border-white/[0.04]" />
      <div className="relative mx-auto max-w-7xl">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:mb-12 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-forest-300">Find your corner of the wild</p>
            <h2 className="max-w-xl font-serif text-4xl font-medium leading-tight tracking-tight text-foreground sm:text-5xl">A world of animals, one trail at a time.</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)] sm:text-base">Choose a group to start exploring. Search the full catalog whenever you have a name in mind.</p>
          </div>
          <Link href="/categories" className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--card-border)] bg-white/[0.03] px-5 py-3 text-sm font-semibold text-foreground transition hover:border-forest-500/40">All animal groups <ArrowUpRight className="h-4 w-4" /></Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {HOME_GROUPS.map((group) => <Link key={group.slug} href={`/categories/${group.slug}`} className="group relative flex min-h-[125px] items-center gap-4 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#142219] p-4 transition duration-300 hover:-translate-y-1 hover:border-forest-300/30 hover:bg-[#182b20] hover:shadow-xl hover:shadow-black/20 sm:p-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-forest-100 to-emerald-50 text-forest-800 transition group-hover:rotate-[-4deg] group-hover:scale-105 dark:from-forest-900 dark:to-emerald-950 dark:text-emerald-200">{ICON_MAP[group.iconName] || <Sparkles className="h-5 w-5" />}</div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold leading-tight text-foreground">{group.commonName}</h3>
              <p className="mt-1 truncate text-xs italic text-[var(--muted)]">{group.scientificClass}</p>
              <p className="mt-2 text-[11px] font-semibold text-forest-300">Explore group <span aria-hidden="true" className="inline-block transition group-hover:translate-x-1">→</span></p>
            </div>
          </Link>)}
        </div>
        <Link href="/conservation" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-emerald-200 transition hover:text-lime-200">Explore conservation categories and data <ArrowUpRight className="h-4 w-4" /></Link>
      </div>
    </section>
  );
}
