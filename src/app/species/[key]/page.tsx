import Link from "next/link";
import { ArrowDown, ArrowUpRight, BookOpen, Compass, Dna, Leaf, MapPin, ShieldAlert, Sparkles } from "lucide-react";
import { notFound } from "next/navigation";
import { getGBIFDetail } from "@/lib/biodiversity/gbif";
import { HistoricalRecords } from "@/components/species/HistoricalRecords";
import { CountryRecordsChart } from "@/components/species/CountryRecordsChart";
import { SpeciesPersonalTools } from "@/components/species/SpeciesPersonalTools";
import { PhotoGallery } from "@/components/species/PhotoGallery";
import { ProfileHeroImage } from "@/components/species/ProfileHeroImage";

const sectionTitles: Record<string, string> = {
  biology_ecology: "Habitat & ecology",
  distribution: "Range & distribution",
  activity: "Behavior & activity",
  breeding: "Breeding & reproduction",
  feeding: "Diet & feeding",
  description: "Physical description",
  biology: "Biology",
  life_history: "Life history",
  migration: "Movement & migration",
  child_taxa: "Taxonomic notes",
};

function titleFor(type: string) {
  return sectionTitles[type.toLowerCase()] ?? type.replace(/[_-]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value: string | null) {
  if (!value) return "date not provided";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en", { dateStyle: "medium", timeZone: "UTC" });
}

function FactCard({ icon, label, value, detail }: { icon: React.ReactNode; label: string; value: string; detail?: string }) {
  return <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-forest-950/5">
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-500/10 text-forest-700 dark:text-forest-300">{icon}</div>
    <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">{label}</p>
    <p className="mt-1 text-lg font-semibold text-foreground">{value}</p>
    {detail && <p className="mt-1 text-xs text-[var(--muted)]">{detail}</p>}
  </div>;
}

function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return <div className="mb-6 max-w-3xl">
    <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700 dark:text-forest-300">{eyebrow}</p>
    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{title}</h2>
    {text && <p className="mt-2 text-sm leading-6 text-[var(--muted)] sm:text-base">{text}</p>}
  </div>;
}

export default async function SpeciesPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const detail = await getGBIFDetail(key);
  if (!detail) notFound();

  const { taxon, commonNames, parent, occurrence, historicalRecords, descriptions, distributions, subspecies, synonyms, familySpecies, wikipedia, eolTexts, photos, sources, iucnAssessment, taxonomyAuthorities } = detail;
  const acceptedName = taxon.canonicalName ?? taxon.scientificName;
  const heroName = commonNames[0] || acceptedName;
  const taxonomy = [...parent].reverse().concat([{ key: taxon.key, scientificName: taxon.scientificName, rank: taxon.rank, kingdom: taxon.kingdom, phylum: taxon.phylum, class: taxon.class, order: taxon.order, family: taxon.family, genus: taxon.genus }]);
  const grouped = new Map<string, typeof descriptions>();
  for (const item of descriptions) {
    if (item.type.toLowerCase() === "child_taxa") continue;
    grouped.set(item.type, [...(grouped.get(item.type) ?? []), item]);
  }
  const familyName = parent.find((item) => item.rank === "FAMILY")?.scientificName;
  const className = parent.find((item) => item.rank === "CLASS")?.scientificName ?? taxon.class;
  const uniqueCommonNames = [...new Set(commonNames)];
  const heroPhoto = photos[0];
  const categoryLabels: Record<string, string> = { EX: "Extinct", EW: "Extinct in the Wild", CR: "Critically Endangered", EN: "Endangered", VU: "Vulnerable", NT: "Near Threatened", LC: "Least Concern", DD: "Data Deficient", NE: "Not Evaluated" };
  const iucnConfigured = Boolean(process.env.IUCN_RED_LIST_API_TOKEN);

  return <div className="min-h-screen px-4 pb-20 pt-24 sm:px-6 sm:pt-28 lg:px-8"><article className="mx-auto max-w-7xl">
    <Link href="/explore" className="inline-flex items-center gap-2 rounded-full border border-[var(--card-border)] bg-[var(--card-bg)] px-4 py-2 text-sm font-medium text-foreground transition hover:border-forest-500/40 hover:text-forest-700 dark:hover:text-forest-300">
      <span aria-hidden="true">←</span> Back to animal search
    </Link>

    <header className="relative mt-5 min-h-[440px] overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[#111914] shadow-[0_28px_90px_rgba(0,0,0,.25)] sm:min-h-[500px] lg:min-h-[560px]">
      {heroPhoto && <ProfileHeroImage src={heroPhoto.url} alt={heroPhoto.description || heroPhoto.title} />}
      <div className="absolute inset-0 bg-gradient-to-r from-[#08170f]/95 via-[#10251b]/75 to-[#10251b]/15" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#08170f]/75 via-transparent to-black/10" />
      <div className="relative z-10 flex min-h-[440px] flex-col justify-between p-6 sm:min-h-[500px] sm:p-10 lg:min-h-[560px] lg:p-14">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur">Accepted {taxon.rank.toLowerCase()}</span>
          {className && <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur">{className}</span>}
          {taxon.extinct && <span className="rounded-full border border-stone-200/25 bg-stone-100/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">Listed extinct by taxonomic source</span>}
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur">GBIF taxon {taxon.key}</span>
        </div>
        <div className="max-w-3xl pb-5">
          <p className="mb-3 flex items-center gap-2 text-sm font-medium text-emerald-200"><Sparkles className="h-4 w-4" /> A closer look at one animal</p>
          <h1 className="text-4xl font-bold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-7xl">{heroName}</h1>
          <p className="mt-4 text-lg italic text-emerald-50/85 sm:text-2xl">{taxon.scientificName}</p>
          <div className="mt-5"><SpeciesPersonalTools species={{ key: taxon.key, name: heroName, scientificName: taxon.scientificName, viewedAt: new Date().toISOString() }} /></div>
          <p className="mt-5 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">
            Follow its accepted taxonomy, recorded range, and the evidence available for this species.
          </p>
          <a href="#field-notes" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-300 px-5 py-3 text-sm font-bold text-[#10251b] transition hover:bg-emerald-200">
            Explore the field guide <ArrowDown className="h-4 w-4" />
          </a>
        </div>
        {!heroPhoto && <div className="absolute bottom-5 right-5 rounded-lg bg-black/35 px-3 py-2 text-xs text-white/80 backdrop-blur">No verified photograph available</div>}
        {heroPhoto && <div className="absolute bottom-4 right-5 max-w-[45%] rounded-lg bg-black/35 px-3 py-2 text-right text-[10px] leading-4 text-white/80 backdrop-blur sm:bottom-6 sm:right-7 sm:text-xs">
          Photo by {heroPhoto.creator} · <a className="underline" href={heroPhoto.fileUrl} target="_blank" rel="noreferrer">{heroPhoto.license}</a>
        </div>}
      </div>
    </header>

    <nav aria-label="Species page sections" className="sticky top-16 z-20 -mx-4 mt-5 overflow-x-auto border-y border-[var(--card-border)] bg-[var(--background)]/95 px-4 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-3">
      <div className="mx-auto flex w-max items-center gap-1 py-2 text-sm font-medium text-[var(--muted)] sm:w-auto sm:justify-center">
        {[{ href: "#field-notes", label: "Field notes" }, { href: "#history", label: "History" }, { href: "#taxonomy", label: "Taxonomy" }, { href: "#related", label: "Related" }, { href: "#sources", label: "Sources" }].map((item) => <a key={item.href} href={item.href} className="rounded-full px-4 py-2 transition hover:bg-forest-500/10 hover:text-forest-800 dark:hover:text-forest-200">{item.label}</a>)}
      </div>
    </nav>

    <section className="mt-8 grid gap-4 sm:grid-cols-2" aria-label="Species at a glance">
      <FactCard icon={<Dna className="h-5 w-5" />} label="Taxonomic group" value={className ?? taxon.rank} detail={familyName ? `Family: ${familyName}` : "Accepted GBIF classification"} />
      <FactCard icon={<MapPin className="h-5 w-5" />} label="Observation history" value="View the graphs below" detail="GBIF records · not a population count" />
    </section>

    <section id="field-notes" className="scroll-mt-36 mt-16">
      <SectionHeading eyebrow="Field notes" title="Get to know this animal" text="A sourced overview and natural-history notes, gathered from the references available for this taxon." />
      <div className="grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
        <section className="rounded-[1.75rem] border border-[var(--card-border)] bg-[var(--card-bg)] p-6 sm:p-8">
          <div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-500/10 text-forest-700 dark:text-forest-300"><BookOpen className="h-5 w-5" /></div><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">Species story</p><h3 className="font-semibold text-foreground">Overview</h3></div></div>
          {wikipedia ? <><p className="mt-5 text-base leading-8 text-foreground/85">{wikipedia.extract}</p><p className="mt-5 border-t border-[var(--card-border)] pt-4 text-xs leading-5 text-[var(--muted)]">From <a className="font-medium underline" href={wikipedia.pageUrl} target="_blank" rel="noreferrer">Wikipedia: {wikipedia.title}</a> · updated {formatDate(wikipedia.updatedAt)} · <a className="underline" href={wikipedia.licenseUrl} target="_blank" rel="noreferrer">{wikipedia.license}</a></p></> : <p className="mt-5 leading-7 text-[var(--muted)]">No encyclopedia summary is available for this species yet. See the sourced notes alongside for available details.</p>}
          {eolTexts.map((item, index) => <details key={`${item.sourceUrl}-${index}`} className="mt-5 border-t border-[var(--card-border)] pt-4"><summary className="cursor-pointer font-medium text-foreground">{item.title}</summary><p className="mt-3 whitespace-pre-line text-sm leading-7 text-[var(--muted)]">{item.text}</p><p className="mt-3 text-xs text-[var(--muted)]">EOL content partner: {item.sourceName} · <a className="underline" href={item.sourceUrl} target="_blank" rel="noreferrer">Original source</a> · {item.license} · retrieved {formatDate(item.retrievedAt)} UTC</p></details>)}
          {eolTexts.length === 0 && <p className="mt-4 text-xs text-[var(--muted)]">No Encyclopedia of Life text with complete source and reusable-license metadata was returned for this taxon. Its structured trait API requires an EOL key and is not configured here.</p>}
        </section>
        <section className="rounded-[1.75rem] border border-[var(--card-border)] bg-[var(--card-bg)] p-6 sm:p-8">
          <div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"><Leaf className="h-5 w-5" /></div><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">Names & identity</p><h3 className="font-semibold text-foreground">A few ways it is known</h3></div></div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">Scientific name</p><p className="mt-1 text-lg italic text-foreground">{taxon.scientificName}</p>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">Recorded common names</p>
          {uniqueCommonNames.length ? <div className="mt-3 flex flex-wrap gap-2">{uniqueCommonNames.slice(0, 8).map((name) => <span key={name} className="rounded-full bg-forest-500/10 px-3 py-1.5 text-sm text-forest-900 dark:text-forest-100">{name}</span>)}</div> : <p className="mt-2 text-sm text-[var(--muted)]">No common names were provided by GBIF.</p>}
          {synonyms.length > 0 && <div className="mt-5"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">Synonyms recorded in GBIF</p><ul className="mt-2 flex flex-wrap gap-2">{synonyms.slice(0, 12).map((item) => <li key={item.key} className="rounded-full border border-[var(--card-border)] px-3 py-1.5 text-sm italic text-[var(--muted)]">{item.scientificName} <span className="not-italic text-xs">· synonym</span></li>)}</ul><p className="mt-2 text-xs text-[var(--muted)]">These names are source-listed synonyms or prior usages, not separate accepted species.</p></div>}
          <p className="mt-5 text-xs leading-5 text-[var(--muted)]">Name records can vary by language and checklist. This page follows the accepted taxon in GBIF.</p>
        </section>
      </div>

      {grouped.size > 0 && <div className="mt-5 rounded-[1.75rem] border border-[var(--card-border)] bg-[var(--card-bg)] p-6 sm:p-8">
        <div className="mb-5 flex items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">Curiosity cabinet</p><h3 className="mt-1 text-xl font-semibold text-foreground">Dive into the details</h3></div><Compass className="hidden h-7 w-7 text-forest-600 sm:block" /></div>
        <div className="grid gap-3 md:grid-cols-2">{[...grouped.entries()].map(([type, items]) => <details key={type} className="group rounded-2xl border border-[var(--card-border)] bg-[var(--background)] p-4 transition hover:border-forest-500/40">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-foreground marker:hidden"><span>{titleFor(type)} <span className="ml-1 text-xs font-normal text-[var(--muted)]">{items.length} note{items.length === 1 ? "" : "s"}</span></span><span className="text-xl leading-none text-forest-700 transition group-open:rotate-45 dark:text-forest-300">+</span></summary>
          <div className="mt-4 space-y-4">{items.map((item, index) => <div key={`${type}-${index}`} className="border-t border-[var(--card-border)] pt-4 first:border-0 first:pt-0"><p className="whitespace-pre-line text-sm leading-7 text-[var(--muted)]">{item.description}</p><p className="mt-3 text-[11px] text-[var(--muted)]">GBIF verbatim source{item.source ? `: ${item.source}` : " (not supplied)"} · retrieved {formatDate(item.retrievedAt)} · <a className="underline" href={item.sourceUrl} target="_blank" rel="noreferrer">Original GBIF record</a></p></div>)}</div>
        </details>)}</div>
      </div>}
    </section>

    <section id="history" className="scroll-mt-36 mt-16">
      <SectionHeading eyebrow="The evidence" title="A timeline of what we have recorded" text="Compare decades of records. The pattern can tell us how documentation changed; it cannot by itself tell us how many animals were alive." />
      <HistoricalRecords records={historicalRecords} />
    </section>

    <section id="taxonomy" className="scroll-mt-36 mt-16">
      <SectionHeading eyebrow="The family tree" title="Where it fits in the animal kingdom" text="Follow the accepted classification from kingdom down to this taxon." />
      <div className="overflow-hidden rounded-[1.75rem] border border-[var(--card-border)] bg-[var(--card-bg)] p-5 sm:p-8">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{taxonomy.map((rank, index) => <li key={`${rank.rank}-${rank.key}`} className="relative rounded-2xl border border-[var(--card-border)] bg-[var(--background)] p-4">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest-700 dark:text-forest-300">{rank.rank.toLowerCase()}</span>
          <p className="mt-2 font-medium text-foreground">{rank.scientificName}</p>
          {index < taxonomy.length - 1 && <span aria-hidden="true" className="absolute -bottom-4 left-1/2 z-10 hidden -translate-x-1/2 text-forest-500 lg:block">↓</span>}
        </li>)}</ol>
        <div className="mt-7 border-t border-[var(--card-border)] pt-6"><h3 className="font-semibold text-foreground">Other authority views</h3><p className="mt-1 text-sm text-[var(--muted)]">Classifications below are kept separate. A disagreement is shown as an alternative source opinion, not automatically reconciled.</p>{taxonomyAuthorities.disagreement && <p role="status" className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-900 dark:text-amber-200">Taxonomic disagreement: authorities differ in accepted name or shared rank assignments.</p>}<ul className="mt-4 grid gap-3 md:grid-cols-2">{taxonomyAuthorities.views.map((view) => <li key={view.authority} className="rounded-xl border border-[var(--card-border)] bg-[var(--background)] p-4"><a className="font-semibold text-forest-700 underline dark:text-forest-300" href={view.url} target="_blank" rel="noreferrer">{view.authority}</a><p className="mt-2 italic text-foreground">{view.acceptedName}</p><p className="mt-1 text-xs text-[var(--muted)]">Name record: {view.scientificName} · rank {view.rank} · status {view.status}</p>{view.classification.length > 0 && <p className="mt-1 text-xs leading-5 text-[var(--muted)]">Classification: {view.classification.map((entry) => `${entry.rank}: ${entry.name}`).join(" → ")}</p>}<p className="mt-1 text-xs text-[var(--muted)]">Retrieved {formatDate(view.retrievedAt)} UTC{view.note ? ` · ${view.note}` : ""}</p></li>)}</ul>{taxonomyAuthorities.unavailable.length > 0 && <p className="mt-3 text-xs text-[var(--muted)]">Unavailable or no exact record for this lookup: {taxonomyAuthorities.unavailable.join(", ")}.</p>}</div>
      </div>
    </section>

    <section id="related" className="scroll-mt-36 mt-16 grid gap-5 lg:grid-cols-[1fr_.85fr]">
      <div>
        <SectionHeading eyebrow="Where it has been recorded" title="Its documented range" text="Records show where this taxon has been observed or collected. They do not confirm current presence or complete range." />
        <div className="rounded-[1.75rem] border border-[var(--card-border)] bg-[var(--card-bg)] p-6 sm:p-8">
          <p className="text-sm text-[var(--muted)]">Country totals are shown as a graph; decade-by-decade records appear in the history section.</p>
          {occurrence?.countries.length ? <CountryRecordsChart countries={occurrence.countries} /> : <p className="mt-4 text-sm text-[var(--muted)]">No country-level occurrence summary is available.</p>}
          <p className="mt-5 text-xs leading-5 text-[var(--muted)]">Records can be unevenly distributed because reporting and collection effort varies by place and year.</p>
        </div>
      </div>
      <div className="space-y-5">
        <section className="rounded-[1.75rem] border border-[var(--card-border)] bg-[var(--card-bg)] p-6 sm:p-8"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-700 dark:text-amber-300"><ShieldAlert className="h-5 w-5" /></div><p className="mt-4 text-xs font-bold uppercase tracking-[0.15em] text-[var(--muted)]">Conservation status</p><h3 className="mt-1 text-xl font-semibold text-foreground">{iucnAssessment ? `${categoryLabels[iucnAssessment.code] ?? iucnAssessment.code} (${iucnAssessment.code})` : "Assessment unavailable"}</h3><p className="mt-3 text-sm leading-6 text-[var(--muted)]">{iucnAssessment ? `Global IUCN Red List assessment · assessed ${formatDate(iucnAssessment.assessmentDate)}.` : iucnConfigured ? "No verified global assessment was returned by IUCN for this name. This does not indicate a conservation category." : "IUCN assessment lookup is not configured. Set IUCN_RED_LIST_API_TOKEN on the server to retrieve authorized assessments; no category is inferred."}</p>{iucnAssessment ? <a className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-forest-700 underline dark:text-forest-300" href={iucnAssessment.url} target="_blank" rel="noreferrer">Open IUCN assessment <ArrowUpRight className="h-4 w-4" /></a> : <a className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-forest-700 underline dark:text-forest-300" href={`https://www.iucnredlist.org/search?query=${encodeURIComponent(taxon.scientificName)}`} target="_blank" rel="noreferrer">Check IUCN Red List <ArrowUpRight className="h-4 w-4" /></a>}</section>
        {distributions.length > 0 && <section className="rounded-[1.75rem] border border-[var(--card-border)] bg-[var(--card-bg)] p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--muted)]">Checklist range notes</p><ul className="mt-4 space-y-3">{distributions.slice(0, 8).map((item, index) => <li key={`${item.locality}-${item.country}-${index}`} className="border-l-2 border-emerald-500/50 pl-3 text-sm leading-5 text-[var(--muted)]">{[item.locality, item.country, item.status].filter(Boolean).join(" · ")}{item.source ? <span className="block text-xs">{item.source}</span> : null}</li>)}</ul>{distributions.length > 8 && <p className="mt-3 text-xs text-[var(--muted)]">Showing 8 of {distributions.length} checklist notes.</p>}</section>}
      </div>
    </section>

    {photos.length > 0 && <section className="mt-16"><SectionHeading eyebrow="In the wild" title="Photograph gallery" text="Open an image for a larger view. Photographer, license, and source details are retained with each photograph." /><PhotoGallery photos={photos} /></section>}

    {(subspecies.length > 0 || familySpecies.length > 0) && <section className="mt-16"><SectionHeading eyebrow="Keep exploring" title="Close relatives and subspecies" text="Taxonomic relatives are presented as related species, not as domestic breeds." /><div className="grid gap-5 lg:grid-cols-2">
      {subspecies.length > 0 && <section className="rounded-[1.75rem] border border-[var(--card-border)] bg-[var(--card-bg)] p-6 sm:p-8"><h3 className="text-lg font-semibold text-foreground">Accepted subspecies of {acceptedName}</h3><ul className="mt-4 space-y-3">{subspecies.map((item) => <li key={item.key} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--card-border)] pb-3 last:border-0"><Link className="font-medium text-forest-700 underline dark:text-forest-300" href={`/species/${item.key}`}>{item.vernacularNames?.[0]?.vernacularName ?? item.canonicalName ?? item.scientificName}</Link><span className="text-sm italic text-[var(--muted)]">{item.scientificName}</span></li>)}</ul></section>}
      {familySpecies.length > 0 && <details className="group rounded-[1.75rem] border border-[var(--card-border)] bg-[var(--card-bg)] p-6 sm:p-8"><summary className="cursor-pointer list-none font-semibold text-foreground marker:hidden">Browse {familyName ?? "family"} relatives <span className="ml-1 text-sm font-normal text-[var(--muted)]">({familySpecies.length} listed)</span></summary><p className="mt-2 text-sm text-[var(--muted)]">Other accepted species in this taxonomic family.</p><ul className="mt-4 grid max-h-80 gap-3 overflow-auto sm:grid-cols-2">{familySpecies.map((item) => <li key={item.key} className="rounded-xl bg-[var(--background)] p-3"><Link className="font-medium text-forest-700 underline dark:text-forest-300" href={`/species/${item.key}`}>{item.vernacularNames?.[0]?.vernacularName ?? item.canonicalName ?? item.scientificName}</Link><span className="mt-1 block text-xs italic text-[var(--muted)]">{item.canonicalName ?? item.scientificName}</span></li>)}</ul></details>}
    </div></section>}

    <section id="sources" className="editorial-surface scroll-mt-36 mt-16 rounded-[1.75rem] bg-gradient-to-br from-[#17231B] to-[#101612] p-6 text-[#F4F2EC] sm:p-9">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between"><div className="max-w-xl"><p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">Follow the evidence</p><h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Sources & update notes</h2><p className="mt-3 text-sm leading-6 text-emerald-50/70">This field guide combines linked source records. Coverage varies by species, and missing facts are left blank instead of guessed.</p></div><span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-2 text-xs text-emerald-50/80"><Sparkles className="h-3.5 w-3.5 text-emerald-300" /> GBIF taxon {taxon.key}</span></div>
      <ul className="mt-7 grid gap-3 sm:grid-cols-2">{sources.map((source) => <li key={source.url} className="rounded-xl border border-white/10 bg-white/[0.04] p-4"><a className="inline-flex items-center gap-1 text-sm font-semibold text-white underline decoration-emerald-300/60 underline-offset-4" href={source.url} target="_blank" rel="noreferrer">{source.name}<ArrowUpRight className="h-3.5 w-3.5" /></a><p className="mt-2 text-xs text-emerald-50/60">Retrieved {formatDate(source.accessedAt)} UTC</p></li>)}</ul>
    </section>
  </article></div>;
}
