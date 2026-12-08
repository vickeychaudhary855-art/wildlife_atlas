import Link from "next/link";
import { getTaxonomicGroups } from "@/lib/data/speciesRepository";
import { Footprints, Feather, Eye, Droplets, Fish, Waves, Anchor, Bug, Compass, Shell, Shield, Sparkles, ArrowUpRight } from "lucide-react";

const ICONS: Record<string, React.ReactNode> = {
  Footprints: <Footprints className="h-6 w-6" />, Feather: <Feather className="h-6 w-6" />, Eye: <Eye className="h-6 w-6" />, Droplets: <Droplets className="h-6 w-6" />, Fish: <Fish className="h-6 w-6" />, Waves: <Waves className="h-6 w-6" />, Anchor: <Anchor className="h-6 w-6" />, Bug: <Bug className="h-6 w-6" />, Compass: <Compass className="h-6 w-6" />, Shell: <Shell className="h-6 w-6" />, Shield: <Shield className="h-6 w-6" />, Sparkles: <Sparkles className="h-6 w-6" />,
};

export const metadata = {
  title: "Animal Groups — Wildlife Atlas",
  description: "Explore the animal kingdom through taxonomic groups and accepted species records.",
};

export default async function CategoriesPage() {
  const groups = await getTaxonomicGroups();
  return <div className="min-h-screen pb-20">
    <section className="bg-[#10251b] px-4 py-14 text-white sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-7xl"><p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-200">Explore the animal kingdom</p><h1 className="mt-4 max-w-3xl font-serif text-4xl font-medium leading-tight sm:text-6xl">Twelve paths into the wild.</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-50/75 sm:text-base">Browse by taxonomic group, then search for a species and open its source-linked field guide.</p></div>
    </section>
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700 dark:text-forest-300">Choose a group</p><h2 className="mt-1 font-serif text-3xl font-medium text-foreground">Where would you like to begin?</h2></div><Link href="/explore" className="hidden items-center gap-1 text-sm font-semibold text-forest-700 underline dark:text-forest-300 sm:inline-flex">Search all animals <ArrowUpRight className="h-4 w-4" /></Link></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{groups.map((group) => <Link key={group.slug} href={`/categories/${group.slug}`} className="group flex min-h-[205px] flex-col rounded-[1.5rem] border border-[var(--card-border)] bg-[var(--card-bg)] p-5 transition duration-300 hover:-translate-y-1 hover:border-forest-500/40 hover:shadow-xl hover:shadow-forest-950/5 sm:p-6">
        <div className="flex items-start justify-between"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-500/10 text-forest-800 dark:text-forest-200">{ICONS[group.iconName] || <Sparkles className="h-6 w-6" />}</span><ArrowUpRight className="h-4 w-4 text-[var(--muted)] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest-700 dark:group-hover:text-forest-300" /></div>
        <h3 className="mt-5 font-serif text-2xl font-semibold text-foreground">{group.commonName}</h3><p className="mt-1 text-xs italic text-[var(--muted)]">{group.scientificClass}</p><p className="mt-3 line-clamp-2 text-sm leading-6 text-[var(--muted)]">Search accepted records in this broad group. Available names depend on the live taxonomy source.</p>
      </Link>)}</div>
    </section>
  </div>;
}
