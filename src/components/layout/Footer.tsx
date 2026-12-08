import Link from "next/link";
import { ArrowUpRight, Leaf, Mail, Search } from "lucide-react";
import { SITE } from "@/lib/constants";

const FOOTER_COLUMNS = [
  { title: "Discover", links: [{ label: "Search animals", href: "/explore" }, { label: "Animal groups", href: "/categories" }, { label: "Conservation data", href: "/conservation" }] },
  { title: "The Atlas", links: [{ label: "About", href: "/about" }, { label: "Methodology", href: "/methodology" }, { label: "Data sources", href: "/methodology" }, { label: "Contact", href: "/contact" }] },
  { title: "Information", links: [{ label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms" }, { label: "Account", href: "/account" }] },
] as const;

export default function Footer() {
  return <footer className="border-t border-white/[0.07] bg-[#080C0A] text-[#F4F2EC]">
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-12 sm:px-6 sm:pt-16 lg:px-8">
      <div className="editorial-surface flex flex-col justify-between gap-6 rounded-[1.75rem] bg-gradient-to-br from-[#17231B] to-[#101612] p-6 sm:flex-row sm:items-center sm:p-8">
        <div><p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#D99B52]">Keep exploring</p><h2 className="mt-2 font-serif text-3xl font-medium sm:text-4xl">Your next discovery is out there.</h2><p className="mt-2 text-sm text-[#9CA8A1]">Search for a species and follow the source trail.</p></div>
        <Link href="/explore" className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#D99B52] px-5 py-3 text-sm font-bold text-[#111710] transition hover:bg-[#E6B36F]"><Search className="h-4 w-4" /> Explore animals <ArrowUpRight className="h-4 w-4" /></Link>
      </div>

      <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.35fr_repeat(3,1fr)]">
        <div className="max-w-xs"><Link href="/" className="inline-flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D99B52]/30 bg-[#D99B52]/10 text-[#D99B52]"><Leaf className="h-5 w-5" /></span><span className="font-serif text-xl font-medium text-[#F4F2EC]">{SITE.name}</span></Link><p className="mt-4 text-sm leading-6 text-[#9CA8A1]">A visual field guide to animal species, taxonomy, and the evidence collected about them.</p><Link href="/contact" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#D9B37B] hover:text-[#F4F2EC]"><Mail className="h-4 w-4" /> Get in touch</Link></div>
        {FOOTER_COLUMNS.map((column) => <div key={column.title}><h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#D99B52]">{column.title}</h3><ul className="mt-4 space-y-3">{column.links.map((link) => <li key={link.href + link.label}><Link href={link.href} className="text-sm text-[#9CA8A1] transition hover:text-[#F4F2EC]">{link.label}</Link></li>)}</ul></div>)}
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 text-xs leading-5 text-[#8E9B93] sm:p-5"><p><strong className="text-[#CED4CD]">About the data:</strong> Taxonomy and occurrence records come from biodiversity sources including GBIF and Catalogue of Life. Search coverage varies. Occurrence records are not population estimates, and conservation categories appear only when an authorized assessment source is available.</p><div className="mt-4 flex flex-col justify-between gap-2 border-t border-white/[0.08] pt-4 sm:flex-row"><span>© {new Date().getFullYear()} {SITE.name}</span><Link href="https://github.com/vickeychaudhary855-art/wildlife_atlas" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-[#D99B52]">View project on GitHub <ArrowUpRight className="h-3.5 w-3.5" /></Link></div></div>
    </div>
  </footer>;
}
