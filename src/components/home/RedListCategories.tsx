import Link from "next/link";
import { ArrowUpRight, CircleHelp, ExternalLink } from "lucide-react";

const categories = [
  { code: "EX", name: "Extinct", meaning: "No reasonable doubt that the last individual has died.", tone: "from-stone-700 to-stone-500" },
  { code: "EW", name: "Extinct in the Wild", meaning: "Survives only in captivity, cultivation, or outside its historical range.", tone: "from-slate-700 to-slate-500" },
  { code: "CR", name: "Critically Endangered", meaning: "Faces an extremely high risk of extinction in the wild.", tone: "from-rose-800 to-rose-500" },
  { code: "EN", name: "Endangered", meaning: "Faces a very high risk of extinction in the wild.", tone: "from-orange-800 to-orange-500" },
  { code: "VU", name: "Vulnerable", meaning: "Faces a high risk of extinction in the wild.", tone: "from-amber-800 to-amber-500" },
  { code: "NT", name: "Near Threatened", meaning: "Close to qualifying for a threatened category in the near future.", tone: "from-yellow-800 to-yellow-500" },
  { code: "LC", name: "Least Concern", meaning: "Evaluated and does not qualify for a threatened or Near Threatened category.", tone: "from-lime-800 to-lime-500" },
  { code: "DD", name: "Data Deficient", meaning: "Available information is insufficient to assess extinction risk.", tone: "from-sky-800 to-sky-500" },
  { code: "NE", name: "Not Evaluated", meaning: "Not yet assessed against the IUCN Red List criteria.", tone: "from-indigo-800 to-indigo-500" },
];

export function RedListCategories() {
  return <section id="discover" className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
    <div className="mx-auto max-w-7xl">
      <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-forest-700 dark:text-forest-300">Choose a conservation story</p><h2 className="max-w-2xl font-serif text-4xl font-medium leading-tight tracking-tight text-foreground sm:text-5xl">Nine ways to describe extinction risk.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)] sm:text-base">Open a category to see what it means, then search for an animal. An animal’s status appears only when a current, authorized assessment can be verified.</p></div>
        <Link href="/explore" className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--card-border)] px-5 py-3 text-sm font-semibold text-foreground transition hover:border-forest-500/50 hover:bg-forest-500/5">Search species <ArrowUpRight className="h-4 w-4" /></Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category, index) => <article key={category.code} id={`category-${category.code}`} className={`group scroll-mt-28 relative overflow-hidden rounded-[1.5rem] border border-[var(--card-border)] bg-[var(--card-bg)] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-forest-950/5 sm:p-6 ${index === 0 || index === 2 ? "lg:col-span-1" : ""}`}>
          <div className={`absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br ${category.tone} opacity-[0.11] transition group-hover:scale-125`} />
          <div className="relative flex items-start justify-between gap-3"><span className={`inline-flex rounded-full bg-gradient-to-r ${category.tone} px-3 py-1.5 text-xs font-black tracking-[0.12em] text-white`}>{category.code}</span><span className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[var(--muted)]">IUCN Red List</span></div>
          <h3 className="relative mt-5 font-serif text-xl font-semibold text-foreground">{category.name}</h3>
          <p className="relative mt-2 min-h-[3.25rem] text-sm leading-6 text-[var(--muted)]">{category.meaning}</p>
          <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--card-border)] pt-4"><a className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 underline dark:text-forest-300" href="https://www.iucnredlist.org/" target="_blank" rel="noreferrer">Official category guide <ExternalLink className="h-3 w-3" /></a><span className="text-[10px] text-[var(--muted)]">{category.code === "NE" ? "No assessment" : "Assessment required"}</span></div>
        </article>)}
      </div>
      <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl border border-amber-500/20 bg-amber-500/[0.05] p-4 sm:flex-row sm:items-center sm:p-5"><div className="flex items-start gap-3 text-xs leading-5 text-[var(--muted)]"><CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" /><p><strong className="text-foreground">Verified examples:</strong> the IUCN API needs a token, permission for the deployment’s use, and attribution. Until configured, the homepage explains all nine categories without assigning animals to categories from memory. Extinct taxa can still be searched from GBIF’s checklist records; that coverage is incomplete.</p></div><Link href="/explore?q=dodo&extinct=true" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-forest-800 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-forest-700">Try an extinct species <ArrowUpRight className="h-3.5 w-3.5" /></Link></div>
    </div>
  </section>;
}
