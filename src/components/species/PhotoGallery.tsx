"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ImageOff, X } from "lucide-react";

export type GalleryPhoto = { url: string; fileUrl: string; title: string; description: string; creator: string; license: string; licenseUrl: string; source: string };

function Attribution({ photo }: { photo: GalleryPhoto }) {
  return <div className="space-y-1 text-xs leading-5 text-[var(--muted)]"><p><span className="font-semibold text-foreground">Photographer/credit:</span> {photo.creator}</p><p><a className="underline" href={photo.fileUrl} target="_blank" rel="noreferrer">Original source: {photo.title}</a></p><p>{photo.license}{photo.licenseUrl ? <> · <a className="underline" href={photo.licenseUrl} target="_blank" rel="noreferrer">license details</a></> : " · license URL not supplied"} · {photo.source}</p></div>;
}

export function PhotoGallery({ photos }: { photos: GalleryPhoto[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  const [broken, setBroken] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (active === null) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowRight") setActive((index) => index === null ? null : (index + 1) % photos.length);
      if (event.key === "ArrowLeft") setActive((index) => index === null ? null : (index - 1 + photos.length) % photos.length);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, photos.length]);

  if (!photos.length) return null;
  const photo = active === null ? null : photos[active];
  return <>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{photos.map((item, index) => <figure key={item.fileUrl} className="overflow-hidden rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)]">
      <button type="button" onClick={() => setActive(index)} aria-label={`Expand photograph ${index + 1}: ${item.title}`} className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-200 text-left dark:bg-slate-800">
        {!loaded[item.fileUrl] && !broken[item.fileUrl] && <span className="absolute inset-0 animate-pulse bg-gradient-to-br from-slate-200 via-slate-100 to-slate-300 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800" aria-label="Loading photograph" />}
        {broken[item.fileUrl] ? <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-[var(--muted)]"><ImageOff className="h-7 w-7" />Photograph unavailable</span> : <Image src={item.url} alt={item.description || item.title} fill unoptimized sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" onLoad={() => setLoaded((state) => ({ ...state, [item.fileUrl]: true }))} onError={() => setBroken((state) => ({ ...state, [item.fileUrl]: true }))} className={`object-cover transition duration-500 hover:scale-[1.03] ${loaded[item.fileUrl] ? "opacity-100" : "opacity-0"}`} />}
        <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-3 py-1.5 text-xs font-medium text-white">Expand</span>
      </button>
      <figcaption className="p-4"><Attribution photo={item} /></figcaption>
    </figure>)}</div>

    {photo && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 sm:p-8" role="dialog" aria-modal="true" aria-label={`Photograph viewer: ${photo.title}`} onMouseDown={(event) => { if (event.target === event.currentTarget) setActive(null); }}>
      <button type="button" autoFocus onClick={() => setActive(null)} aria-label="Close photo viewer" className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"><X className="h-5 w-5" /></button>
      {photos.length > 1 && <button type="button" onClick={() => setActive((index) => index === null ? null : (index - 1 + photos.length) % photos.length)} aria-label="Previous photograph" className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 sm:left-8"><ArrowLeft className="h-6 w-6" /></button>}
      <div className="flex max-h-full w-full max-w-6xl flex-col items-center">
        <div className="relative h-[65vh] min-h-48 w-full">{broken[photo.fileUrl] ? <div className="flex h-full min-h-48 items-center justify-center text-white/70"><ImageOff className="mr-2 h-6 w-6" />Photograph unavailable</div> : <>{!loaded[photo.fileUrl] && <div className="absolute inset-0 flex animate-pulse items-center justify-center text-sm text-white/70">Loading photograph…</div>}<Image src={photo.url} alt={photo.description || photo.title} fill unoptimized sizes="100vw" onLoad={() => setLoaded((state) => ({ ...state, [photo.fileUrl]: true }))} onError={() => setBroken((state) => ({ ...state, [photo.fileUrl]: true }))} className={`object-contain ${loaded[photo.fileUrl] ? "opacity-100" : "opacity-0"}`} /></>}</div>
        <div className="mt-4 w-full max-w-4xl rounded-xl bg-white p-4"><Attribution photo={photo} /><p className="mt-2 text-xs text-[var(--muted)]">Photograph {active! + 1} of {photos.length}</p></div>
      </div>
      {photos.length > 1 && <button type="button" onClick={() => setActive((index) => index === null ? null : (index + 1) % photos.length)} aria-label="Next photograph" className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 sm:right-8"><ArrowRight className="h-6 w-6" /></button>}
    </div>}
  </>;
}
