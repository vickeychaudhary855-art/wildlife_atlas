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
    <section className="relative isolate min-h-[650px] overflow-hidden bg-[#0A0F0D] text-[#F4F2EC] sm:min-h-[700px] lg:min-h-[735px]">
      <AnimalRushBackground />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0A0F0D]/90 via-[#0A0F0D]/65 to-[#0A0F0D]/20" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#0A0F0D] to-transparent" />

      <div className="relative mx-auto flex min-h-[650px] max-w-7xl flex-col justify-center px-4 pb-20 pt-12 sm:min-h-[700px] sm:px-6 lg:min-h-[735px] lg:px-8">
        <div className="editorial-in max-w-3xl">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-200/20 bg-white/[0.045] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D6D4CB] backdrop-blur-md sm:text-xs">
            <Sparkles className="h-4 w-4 text-[#D99B52]" /> A field guide to the animal world
          </p>
          <h1 className="max-w-4xl font-serif text-6xl font-medium leading-[0.88] tracking-[-0.045em] text-[#F4F2EC] sm:text-8xl lg:text-[7rem]">
            There is a wild
            <br />
            <span className="italic text-[#D9B37B]">world to meet.</span>
          </h1>
          <p className="mt-7 max-w-xl text-sm leading-7 text-[#B6C0B9] sm:text-base sm:leading-8">
            Find an animal by name. Follow its story through taxonomy, photographs, range, and the evidence researchers have recorded.
          </p>

          <form onSubmit={handleSubmit} className="mt-9 w-full max-w-2xl">
            <label htmlFor="home-animal-search" className="sr-only">Search animal species</label>
            <div className="flex rounded-full border border-white/[0.12] bg-[#121A16]/85 p-2 shadow-[0_28px_90px_rgba(0,0,0,0.48)] ring-1 ring-white/[0.04] backdrop-blur-md transition duration-300 focus-within:border-[#D99B52]/50 focus-within:shadow-[0_0_0_4px_rgba(217,155,82,.09),0_28px_90px_rgba(0,0,0,.5)]">
              <Search className="ml-4 mt-3.5 h-5 w-5 shrink-0 text-[#D99B52]" aria-hidden="true" />
              <input
                id="home-animal-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search for a lion, whale, butterfly..."
                className="min-w-0 flex-1 bg-transparent px-3 py-3 text-base text-[#F4F2EC] outline-none placeholder:text-[#87958D] sm:px-4 sm:text-lg"
              />
              <button type="submit" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#D99B52] px-5 py-3 text-sm font-semibold text-[#111710] transition duration-200 hover:bg-[#E6B36F] hover:shadow-[0_5px_24px_rgba(217,155,82,.2)] sm:px-7 sm:text-base">
                Discover <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 text-sm">
            <span className="mr-1 text-[#9CA8A1]">Start with</span>
            {QUICK_SEARCHES.map((name) => <button key={name} type="button" onClick={() => goToSearch(name)} className="rounded-full border border-white/[0.12] bg-white/[0.035] px-4 py-2 text-xs text-[#D1D5CE] backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:border-[#D99B52]/50 hover:bg-[#D99B52]/10 hover:text-[#F4F2EC]">{name}</button>)}
          </div>
        </div>

        <div className="absolute bottom-5 left-4 right-4 flex items-end justify-between gap-5 text-xs text-white/70 sm:bottom-7 sm:left-6 sm:right-6 lg:left-8 lg:right-8">
          <span className="max-w-xs font-mono text-[10px] uppercase tracking-[0.16em] text-[#849188]">Field notes · Species · Evidence</span>
          <a href="#discover" className="inline-flex items-center gap-2 font-semibold uppercase tracking-[0.15em] text-[#C5C8BF] transition hover:text-[#D99B52]">Scroll to explore <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </section>
  );
}
