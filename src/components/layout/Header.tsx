"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, Menu, X, User, Shield, ArrowUpRight } from "lucide-react";
import { NAV_LINKS, SITE } from "@/lib/constants";
import { useAuth } from "@/lib/auth/AuthContext";

export default function Header() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return <header className="fixed inset-x-0 top-0 z-50 h-[72px] border-b border-white/[0.08] bg-[#0A0F0D]/80 shadow-[0_8px_30px_rgba(0,0,0,.16)] backdrop-blur-md">
    <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
      <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label={`${SITE.name} home`}>
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D99B52]/30 bg-[#D99B52]/10 text-[#D99B52] shadow-sm transition group-hover:-rotate-6 group-hover:bg-[#D99B52]/15"><Leaf className="h-5 w-5" /></span>
        <span className="flex flex-col leading-none"><span className="font-serif text-xl font-medium tracking-tight text-[#F4F2EC] sm:text-2xl">Wildlife Atlas</span><span className="mt-1 hidden font-mono text-[8px] uppercase tracking-[0.2em] text-[#9CA8A1] sm:block">A field guide to life</span></span>
      </Link>

      <nav className="hidden items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.025] p-1 backdrop-blur-md md:flex" aria-label="Main navigation">
        {NAV_LINKS.map((link) => { const active = pathname === link.href || pathname.startsWith(`${link.href}/`); return <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined} className={`rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition ${active ? "bg-[#D99B52]/15 text-[#E6B36F] shadow-sm" : "text-[#AAB5AE] hover:bg-white/[0.06] hover:text-[#F4F2EC]"}`}>{link.label}</Link>; })}
      </nav>

      <div className="flex shrink-0 items-center gap-2">
        {user?.role === "admin" && <Link href="/admin" className="hidden items-center gap-1 rounded-full border border-[#D99B52]/20 bg-[#D99B52]/10 px-3 py-2 text-xs font-bold text-[#E6B36F] lg:inline-flex"><Shield className="h-3.5 w-3.5" /> Admin</Link>}
        {user ? <Link href="/account" className="hidden items-center gap-2 rounded-full bg-[#2E8B57] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#379B65] sm:inline-flex"><User className="h-3.5 w-3.5" /><span className="max-w-[100px] truncate">{user.name.split(" ")[0]}</span></Link> : <Link href="/login" className="hidden items-center gap-1 rounded-full bg-[#2E8B57] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#379B65] sm:inline-flex">Sign in <ArrowUpRight className="h-3.5 w-3.5" /></Link>}
        <button onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle mobile menu" aria-expanded={mobileOpen} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--card-border)] text-[#CFD5CF] transition hover:border-[#D99B52]/30 hover:bg-white/[0.06] md:hidden">{mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </div>
    </div>

    {mobileOpen && <div className="editorial-surface absolute inset-x-0 top-[72px] border-x-0 border-t-0 bg-[#0A0F0D]/95 px-4 pb-5 pt-3 shadow-xl md:hidden">
      <nav aria-label="Mobile navigation" className="space-y-1">{NAV_LINKS.map((link) => <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className="block rounded-xl px-4 py-3 text-sm font-semibold text-foreground transition hover:bg-forest-500/10">{link.label}</Link>)}</nav>
      {user?.role === "admin" && <Link href="/admin" onClick={() => setMobileOpen(false)} className="mt-1 block rounded-xl px-4 py-3 text-sm font-semibold text-forest-800 dark:text-forest-200">Admin dashboard</Link>}
      <div className="mt-3 border-t border-[var(--card-border)] pt-3">{user ? <Link href="/account" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-foreground"><User className="h-4 w-4 text-forest-700" />Account ({user.name})</Link> : <Link href="/login" onClick={() => setMobileOpen(false)} className="flex items-center justify-between rounded-xl bg-forest-800 px-4 py-3 text-sm font-semibold text-white">Sign in <ArrowUpRight className="h-4 w-4" /></Link>}</div>
    </div>}
  </header>;
}
