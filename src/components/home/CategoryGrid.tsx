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
    <section id="explore" className="relative overflow-hidden bg-[#0A0F0D] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-[#D99B52]/[0.08]" />
      <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full border border-white/[0.04]" />
      <div className="relative mx-auto max-w-7xl">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:mb-12 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-[#D99B52]">Find your corner of the wild</p>
            <h2 className="max-w-xl font-serif text-4xl font-medium leading-tight tracking-tight text-foreground sm:text-5xl">A world of animals, one trail at a time.</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)] sm:text-base">Choose a group to start exploring. Search the full catalog whenever you have a name in mind.</p>
          </div>
          <Link href="/categories" className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--card-border)] bg-white/[0.03] px-5 py-3 text-sm font-semibold text-foreground transition hover:border-forest-500/40">All animal groups <ArrowUpRight className="h-4 w-4" /></Link>
        </div>

        <div className="grid auto-rows-[minmax(150px,auto)] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[138px]">
          {HOME_GROUPS.map((group, index) => <Link key={group.slug} href={`/categories/${group.slug}`} style={{ animationDelay: `${index * 65}ms` }} className={`editorial-in editorial-card group relative isolate flex min-h-[150px] items-end overflow-hidden rounded-[1.4rem] p-5 sm:p-6 hover:scale-[1.012] ${index === 0 ? "lg:col-span-6 lg:row-span-2 lg:min-h-[288px]" : index === 1 ? "lg:col-span-6" : "lg:col-span-3"}`}>
            <div aria-hidden="true" className={`absolute inset-0 -z-10 opacity-80 transition duration-500 group-hover:scale-105 ${index % 3 === 0 ? "bg-[radial-gradient(ellipse_at_85%_15%,rgba(217,155,82,.18),transparent_48%),linear-gradient(135deg,#18241D,#101612)]" : index % 3 === 1 ? "bg-[radial-gradient(ellipse_at_85%_12%,rgba(46,139,87,.22),transparent_50%),linear-gradient(145deg,#18241D,#101612)]" : "bg-[radial-gradient(ellipse_at_90%_0%,rgba(224,232,220,.08),transparent_45%),linear-gradient(140deg,#17211B,#101612)]"}`} />
            <div aria-hidden="true" className="absolute right-5 top-5 text-white/[0.13] transition duration-500 group-hover:scale-110 group-hover:text-[#D99B52]/35">{ICON_MAP[group.iconName] || <Sparkles className="h-5 w-5" />}<span className="absolute -inset-5 rounded-full border border-current opacity-50" /></div>
            <div className="relative min-w-0 flex-1">
              <p className="mb-2 font-mono text-[9px] uppercase tracking-[0.2em] text-[#AEB8B0]">{group.scientificClass}</p>
              <h3 className={`font-serif font-medium leading-none tracking-tight text-[#F4F2EC] ${index === 0 ? "text-4xl sm:text-5xl lg:text-6xl" : "text-3xl"}`}>{group.commonName}</h3>
              <div className="mt-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D99B52]">Explore group <span aria-hidden="true" className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#D99B52]/30 transition group-hover:translate-x-1 group-hover:bg-[#D99B52] group-hover:text-[#101510]">↗</span></div>
            </div>
          </Link>)}
        </div>
        <Link href="/conservation" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#B9C7BE] transition hover:text-[#D99B52]">Explore conservation categories and data <ArrowUpRight className="h-4 w-4" /></Link>
      </div>
    </section>
  );
}
