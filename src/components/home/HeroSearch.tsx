"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Search, Sparkles } from "lucide-react";
import { AnimalRushBackground } from "@/components/home/AnimalRushBackground";

const QUICK_SEARCHES = ["Lion", "Elephant", "Snow leopard"];

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const goToSearch = (term: string) => {
    const value = term.trim();
    router.push(value ? `/explore?q=${encodeURIComponent(value)}` : "/explore");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    goToSearch(query);
  };

  return (
    <section className="relative isolate min-h-[650px] overflow-hidden bg-[#030403] text-white sm:min-h-[700px] lg:min-h-[735px]">
      <AnimalRushBackground />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_48%,rgba(138,150,140,0.11),transparent_58%)]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/75 via-black/42 to-black/10" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

      <div className="relative mx-auto flex min-h-[650px] max-w-7xl flex-col justify-center px-4 pb-20 pt-12 sm:min-h-[700px] sm:px-6 lg:min-h-[735px] lg:px-8">
        <div className="max-w-3xl">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-100 backdrop-blur sm:text-sm">
            <Sparkles className="h-4 w-4 text-lime-300" /> A field guide to the animal world
          </p>
          <h1 className="font-serif text-5xl font-medium leading-[0.98] tracking-tight text-white sm:text-7xl lg:text-[5.8rem]">
            There is a wild
            <br />
            <span className="italic text-lime-200">world to meet.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
            Find an animal by name. Follow its story through taxonomy, photographs, range, and the evidence researchers have recorded.
          </p>

          <form onSubmit={handleSubmit} className="mt-9 w-full max-w-2xl">
            <label htmlFor="home-animal-search" className="sr-only">Search animal species</label>
            <div className="flex rounded-2xl border border-white/15 bg-[#101b14]/90 p-2 shadow-[0_28px_90px_rgba(0,0,0,0.35)] ring-1 ring-white/10 backdrop-blur-xl transition focus-within:ring-4 focus-within:ring-lime-200/25">
              <Search className="ml-3 mt-3.5 h-5 w-5 shrink-0 text-emerald-200" aria-hidden="true" />
              <input
                id="home-animal-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search for a lion, whale, butterfly..."
                className="min-w-0 flex-1 bg-transparent px-3 py-3 text-base text-white outline-none placeholder:text-white/45 sm:px-4 sm:text-lg"
              />
              <button type="submit" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#214b34] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#2e6747] sm:px-6 sm:text-base">
                Discover <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 text-sm">
            <span className="mr-1 text-white/55">Try a search</span>
            {QUICK_SEARCHES.map((name) => <button key={name} type="button" onClick={() => goToSearch(name)} className="rounded-full border border-white/20 bg-white/[0.07] px-3.5 py-1.5 text-white/90 backdrop-blur transition hover:border-lime-200/60 hover:bg-lime-200/15 hover:text-white">{name}</button>)}
          </div>
        </div>

        <div className="absolute bottom-5 left-4 right-4 flex items-end justify-between gap-5 text-xs text-white/70 sm:bottom-7 sm:left-6 sm:right-6 lg:left-8 lg:right-8">
          <span className="max-w-xs text-white/45">Wildlife in motion</span>
          <a href="#discover" className="inline-flex items-center gap-2 font-semibold uppercase tracking-[0.15em] transition hover:text-lime-200">Scroll to explore <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </section>
  );
}
