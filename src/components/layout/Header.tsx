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

  return <header className="fixed inset-x-0 top-0 z-50 h-[72px] border-b border-white/[0.08] bg-[#0b130e]/90 backdrop-blur-xl">
    <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
      <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label={`${SITE.name} home`}>
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-forest-800 text-lime-200 shadow-sm transition group-hover:-rotate-6 dark:bg-forest-700"><Leaf className="h-5 w-5" /></span>
        <span className="flex flex-col leading-none"><span className="font-serif text-lg font-bold tracking-tight text-forest-950 dark:text-white sm:text-xl">Wildlife Atlas</span><span className="mt-1 hidden text-[9px] font-bold uppercase tracking-[0.18em] text-forest-700/70 dark:text-emerald-100/60 sm:block">A field guide to life</span></span>
      </Link>

      <nav className="hidden items-center gap-1 rounded-full border border-[var(--card-border)] bg-white/[0.03] p-1 md:flex" aria-label="Main navigation">
        {NAV_LINKS.map((link) => { const active = pathname === link.href || pathname.startsWith(`${link.href}/`); return <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined} className={`rounded-full px-4 py-2 text-[13px] font-semibold transition ${active ? "bg-forest-800 text-white shadow-sm dark:bg-forest-600" : "text-sage-700 hover:bg-forest-500/10 hover:text-forest-900 dark:text-sage-200 dark:hover:text-white"}`}>{link.label}</Link>; })}
      </nav>

      <div className="flex shrink-0 items-center gap-2">
        {user?.role === "admin" && <Link href="/admin" className="hidden items-center gap-1 rounded-full border border-forest-500/20 bg-forest-500/10 px-3 py-2 text-xs font-bold text-forest-800 dark:text-forest-200 lg:inline-flex"><Shield className="h-3.5 w-3.5" /> Admin</Link>}
        {user ? <Link href="/account" className="hidden items-center gap-2 rounded-full bg-forest-800 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-forest-700 sm:inline-flex"><User className="h-3.5 w-3.5" /><span className="max-w-[100px] truncate">{user.name.split(" ")[0]}</span></Link> : <Link href="/login" className="hidden items-center gap-1 rounded-full bg-forest-800 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-forest-700 sm:inline-flex">Sign in <ArrowUpRight className="h-3.5 w-3.5" /></Link>}
        <button onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle mobile menu" aria-expanded={mobileOpen} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--card-border)] text-sage-700 transition hover:bg-forest-500/10 dark:text-sage-200 md:hidden">{mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </div>
    </div>

    {mobileOpen && <div className="absolute inset-x-0 top-[72px] border-b border-[var(--card-border)] bg-[#0b130e] px-4 pb-5 pt-3 shadow-xl md:hidden">
      <nav aria-label="Mobile navigation" className="space-y-1">{NAV_LINKS.map((link) => <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className="block rounded-xl px-4 py-3 text-sm font-semibold text-foreground transition hover:bg-forest-500/10">{link.label}</Link>)}</nav>
      {user?.role === "admin" && <Link href="/admin" onClick={() => setMobileOpen(false)} className="mt-1 block rounded-xl px-4 py-3 text-sm font-semibold text-forest-800 dark:text-forest-200">Admin dashboard</Link>}
      <div className="mt-3 border-t border-[var(--card-border)] pt-3">{user ? <Link href="/account" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-foreground"><User className="h-4 w-4 text-forest-700" />Account ({user.name})</Link> : <Link href="/login" onClick={() => setMobileOpen(false)} className="flex items-center justify-between rounded-xl bg-forest-800 px-4 py-3 text-sm font-semibold text-white">Sign in <ArrowUpRight className="h-4 w-4" /></Link>}</div>
    </div>}
  </header>;
}
