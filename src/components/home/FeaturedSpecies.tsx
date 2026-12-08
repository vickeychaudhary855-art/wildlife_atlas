import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MoveUpRight } from "lucide-react";
import { SAMPLE_ANIMALS } from "@/data/sampleAnimals";

export function FeaturedSpecies() {
  const featured = SAMPLE_ANIMALS.filter((animal) => animal.featured).slice(0, 4);
  if (!featured.length) return null;
  const [lead, ...rest] = featured;

  return (
    <section id="discover" className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-forest-700 dark:text-forest-300">A few wild neighbors</p>
            <h2 className="max-w-2xl font-serif text-4xl font-medium leading-tight tracking-tight text-foreground sm:text-5xl">Every animal has a story.</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)] sm:text-base">Pick one to begin. Search results lead to the accepted species record and what its sources have documented.</p>
          </div>
          <Link href="/explore" className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--card-border)] px-5 py-3 text-sm font-semibold text-foreground transition hover:border-forest-500/50 hover:bg-forest-500/5">
            Meet more species <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.08fr_.92fr]">
          <Link href={`/explore?q=${encodeURIComponent(lead.commonName)}`} className="group relative isolate min-h-[390px] overflow-hidden rounded-[1.75rem] bg-forest-950 sm:min-h-[500px]">
            <Image src={lead.imageUrl} alt={lead.imageAlt} fill className="object-cover transition duration-700 group-hover:scale-[1.035]" sizes="(max-width: 1024px) 100vw, 55vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
            <div className="absolute left-5 top-5 rounded-full border border-white/20 bg-black/25 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur">{lead.category.replaceAll("-", " ")}</div>
            <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D9B37B]">Start exploring</p>
              <h3 className="mt-2 font-serif text-4xl font-medium sm:text-5xl">{lead.commonName}</h3>
              <p className="mt-2 text-sm italic text-white/75">{lead.scientificName}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white transition group-hover:text-[#D9B37B]">Open species search <MoveUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
            </div>
          </Link>

          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            {rest.map((animal) => <Link key={animal.id} href={`/explore?q=${encodeURIComponent(animal.commonName)}`} className="group grid min-h-[150px] grid-cols-[38%_1fr] overflow-hidden rounded-[1.5rem] border border-[var(--card-border)] bg-[var(--card-bg)] transition hover:-translate-y-0.5 hover:border-forest-500/35 hover:shadow-xl hover:shadow-forest-950/5 sm:min-h-[180px] sm:grid-cols-1 lg:min-h-0 lg:grid-cols-[38%_1fr]">
              <div className="relative min-h-full overflow-hidden bg-forest-900/10">
                <Image src={animal.imageUrl} alt={animal.imageAlt} fill className="object-cover transition duration-700 group-hover:scale-105" sizes="(max-width: 640px) 40vw, (max-width: 1024px) 30vw, 20vw" />
              </div>
              <div className="flex min-w-0 flex-col justify-center p-4 sm:p-5">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest-700 dark:text-forest-300">{animal.category.replaceAll("-", " ")}</span>
                <h3 className="mt-2 font-serif text-xl font-semibold leading-tight text-foreground sm:text-2xl">{animal.commonName}</h3>
                <p className="mt-1 truncate text-xs italic text-[var(--muted)]">{animal.scientificName}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-forest-700 dark:text-forest-300">Explore <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
              </div>
            </Link>)}
          </div>
        </div>
      </div>
    </section>
  );
}
