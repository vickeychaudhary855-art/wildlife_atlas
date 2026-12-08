"use client";

import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck, Share2 } from "lucide-react";

type RecentSpecies = { key: number; name: string; scientificName: string; viewedAt: string };

export function SpeciesPersonalTools({ species }: { species: RecentSpecies }) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const favorites = JSON.parse(localStorage.getItem("wildlife-atlas:favorites") ?? "[]") as number[];
      setSaved(favorites.includes(species.key));
      const recent = JSON.parse(localStorage.getItem("wildlife-atlas:recent") ?? "[]") as RecentSpecies[];
      const next = [species, ...recent.filter((item) => item.key !== species.key)].slice(0, 12);
      localStorage.setItem("wildlife-atlas:recent", JSON.stringify(next));
    } catch { /* Browser storage can be disabled; the profile still works. */ }
  }, [species]);

  function toggleFavorite() {
    try {
      const favorites = JSON.parse(localStorage.getItem("wildlife-atlas:favorites") ?? "[]") as Array<number | RecentSpecies>;
      const next = saved
        ? favorites.filter((item) => (typeof item === "number" ? item : item.key) !== species.key)
        : [...favorites.filter((item) => (typeof item === "number" ? item : item.key) !== species.key), species];
      localStorage.setItem("wildlife-atlas:favorites", JSON.stringify(next));
      setSaved(!saved);
    } catch { /* Browser storage can be disabled. */ }
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { /* Clipboard access requires browser permission. */ }
  }

  return <div className="flex flex-wrap gap-2" aria-label="Species actions">
    <button type="button" onClick={toggleFavorite} aria-pressed={saved} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.08] px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/[0.16]">
      {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}{saved ? "Saved" : "Save species"}
    </button>
    <button type="button" onClick={share} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.08] px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/[0.16]">
      <Share2 className="h-4 w-4" />{copied ? "Link copied" : "Share profile"}
    </button>
  </div>;
}
