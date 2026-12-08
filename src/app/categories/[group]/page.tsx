import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Compass, Search, Sparkles } from "lucide-react";
import { getTaxonomicGroupBySlug } from "@/lib/data/speciesRepository";

interface CategoryPageProps { params: Promise<{ group: string }> }
const CLASS_FILTER: Record<string, string> = {
  mammals: "Mammalia", birds: "Aves", reptiles: "Reptilia", amphibians: "Amphibia", fish: "Actinopterygii", "sharks-rays": "Chondrichthyes", "marine-mammals": "Mammalia", insects: "Insecta", arachnids: "Arachnida", molluscs: "Mollusca", crustaceans: "Crustacea",
};

export async function generateMetadata({ params }: CategoryPageProps) {
  const { group } = await params;
  const item = await getTaxonomicGroupBySlug(group);
  if (!item) return { title: "Animal Group — Wildlife Atlas" };
  return { title: `${item.commonName} — Wildlife Atlas`, description: `Explore the ${item.commonName.toLowerCase()} group and find accepted species records.` };
}

export default async function CategoryDetailPage({ params }: CategoryPageProps) {
  const { group } = await params;
  const item = await getTaxonomicGroupBySlug(group);
  if (!item) notFound();
  const classFilter = CLASS_FILTER[group];
  const exploreHref = classFilter ? `/explore?class=${encodeURIComponent(classFilter)}` : "/explore";
  return <div className="min-h-screen pb-20">
    <section className="relative overflow-hidden bg-[#10251b] px-4 py-12 text-white sm:px-6 sm:py-16 lg:px-8">
      <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full border border-white/[0.07]" /><div className="absolute -right-8 -top-20 h-72 w-72 rounded-full border border-white/[0.06]" />
      <div className="relative mx-auto max-w-7xl"><Link href="/categories" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-100/75 transition hover:text-white"><ArrowLeft className="h-4 w-4" /> All animal groups</Link>
        <div className="mt-10 max-w-4xl"><p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-100"><Compass className="h-4 w-4" /> {item.scientificClass}</p><h1 className="mt-5 font-serif text-5xl font-medium tracking-tight sm:text-7xl">{item.commonName}</h1><p className="mt-5 max-w-3xl text-base leading-8 text-emerald-50/75">Browse the live accepted taxon records available for this group. Search coverage and group boundaries vary by taxonomy authority.</p></div>
        <div className="mt-8 flex flex-wrap gap-3"><Link href={exploreHref} className="inline-flex items-center gap-2 rounded-full bg-[#D99B52] px-5 py-3 text-sm font-bold text-[#111710] transition hover:bg-[#E6B36F]">{classFilter ? `Search ${item.commonName}` : "Search animal species"} <ArrowRight className="h-4 w-4" /></Link><Link href="/explore" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.035] px-5 py-3 text-sm font-semibold text-[#E1E2DA] transition hover:bg-white/10"><Search className="h-4 w-4" /> Search by name</Link></div>
      </div>
    </section>
    <section className="mx-auto grid max-w-7xl gap-5 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_.75fr] lg:px-8">
      <div className="rounded-[1.5rem] border border-[var(--card-border)] bg-[var(--card-bg)] p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700 dark:text-forest-300">Follow the trail</p><h2 className="mt-2 font-serif text-3xl font-medium text-foreground">Find a species in this group.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">Search common or scientific names in the live taxonomy catalog. The source decides which accepted species records are available, so this page does not invent a species count.</p><Link href={exploreHref} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-forest-700 underline dark:text-forest-300">Open species search <ArrowUpRight className="h-4 w-4" /></Link></div>
      <aside className="rounded-[1.5rem] border border-forest-900/5 bg-[#f1eee5] p-6 dark:border-white/[0.05] dark:bg-[#142219] sm:p-8"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-500/10 text-forest-700 dark:text-forest-300"><Sparkles className="h-5 w-5" /></div><h2 className="mt-4 font-serif text-2xl font-medium text-foreground">A note on taxonomy</h2><p className="mt-2 text-sm leading-6 text-[var(--muted)]">Common group names can include several scientific classes or orders. Search results follow the accepted taxonomic record, and coverage can differ across biodiversity sources.</p></aside>
    </section>
  </div>;
}
