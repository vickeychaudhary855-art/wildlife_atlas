import Link from "next/link";
import { ArrowUpRight, Leaf, Mail, Search } from "lucide-react";
import { SITE } from "@/lib/constants";

const FOOTER_COLUMNS = [
  { title: "Discover", links: [{ label: "Search animals", href: "/explore" }, { label: "Animal groups", href: "/categories" }, { label: "Conservation data", href: "/conservation" }] },
  { title: "The Atlas", links: [{ label: "About", href: "/about" }, { label: "Methodology", href: "/methodology" }, { label: "Data sources", href: "/methodology" }, { label: "Contact", href: "/contact" }] },
  { title: "Information", links: [{ label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms" }, { label: "Account", href: "/account" }] },
] as const;

export default function Footer() {
  return <footer className="bg-[#0d1b12] text-emerald-50">
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-12 sm:px-6 sm:pt-16 lg:px-8">
      <div className="flex flex-col justify-between gap-6 rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-[#183c29] to-[#10251b] p-6 sm:flex-row sm:items-center sm:p-8">
        <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-lime-200">Keep exploring</p><h2 className="mt-2 font-serif text-2xl font-medium sm:text-3xl">Your next discovery is out there.</h2><p className="mt-2 text-sm text-emerald-50/65">Search for a species and follow the source trail.</p></div>
        <Link href="/explore" className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-lime-200 px-5 py-3 text-sm font-bold text-forest-950 transition hover:bg-lime-100"><Search className="h-4 w-4" /> Explore animals <ArrowUpRight className="h-4 w-4" /></Link>
      </div>

      <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.35fr_repeat(3,1fr)]">
        <div className="max-w-xs"><Link href="/" className="inline-flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-lime-200 text-forest-950"><Leaf className="h-5 w-5" /></span><span className="font-serif text-xl font-semibold text-white">{SITE.name}</span></Link><p className="mt-4 text-sm leading-6 text-emerald-50/60">A visual field guide to animal species, taxonomy, and the evidence collected about them.</p><Link href="/contact" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-lime-200 hover:text-white"><Mail className="h-4 w-4" /> Get in touch</Link></div>
        {FOOTER_COLUMNS.map((column) => <div key={column.title}><h3 className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-200/70">{column.title}</h3><ul className="mt-4 space-y-3">{column.links.map((link) => <li key={link.href + link.label}><Link href={link.href} className="text-sm text-emerald-50/65 transition hover:text-white">{link.label}</Link></li>)}</ul></div>)}
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 text-xs leading-5 text-emerald-50/55 sm:p-5"><p><strong className="text-emerald-50/85">About the data:</strong> Taxonomy and occurrence records come from biodiversity sources including GBIF and Catalogue of Life. Search coverage varies. Occurrence records are not population estimates, and conservation categories appear only when an authorized assessment source is available.</p><div className="mt-4 flex flex-col justify-between gap-2 border-t border-white/[0.08] pt-4 sm:flex-row"><span>© {new Date().getFullYear()} {SITE.name}</span><Link href="https://github.com/vickeychaudhary855-art/wildlife_atlas" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-white">View project on GitHub <ArrowUpRight className="h-3.5 w-3.5" /></Link></div></div>
    </div>
  </footer>;
}
