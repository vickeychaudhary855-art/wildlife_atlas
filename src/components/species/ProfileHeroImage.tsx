"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";

export function ProfileHeroImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);
  const [broken, setBroken] = useState(false);
  if (broken) return <div className="absolute inset-0 flex items-center justify-center bg-[#10251b] text-sm text-white/70"><ImageOff className="mr-2 h-5 w-5" />Photograph unavailable</div>;
  return <>
    {!loaded && <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#233b2d] via-[#15271d] to-[#0c1710]" aria-label="Loading photograph" />}
    <Image src={src} alt={alt} fill priority unoptimized sizes="100vw" onLoad={() => setLoaded(true)} onError={() => setBroken(true)} className={`object-cover transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`} />
  </>;
}
