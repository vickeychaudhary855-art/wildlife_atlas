import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getServiceSupabase } from "@/lib/supabase/server";

export default function AdminLayout() {
  const configured = Boolean(getServiceSupabase());
  return <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6"><div className="rounded-3xl border border-amber-500/25 bg-amber-500/5 p-7 sm:p-10"><ShieldAlert className="h-8 w-8 text-amber-600" /><h1 className="mt-4 text-2xl font-bold text-foreground">Administration is unavailable</h1><p className="mt-3 text-sm leading-6 text-[var(--muted)]">{configured ? "This project does not yet have persistent, production-backed administration and review workflows. No sample records are shown here." : "Configure Supabase server credentials before enabling account or administration services. No demo accounts or sample admin records are available."}</p><Link href="/explore" className="mt-6 inline-flex rounded-xl bg-forest-800 px-4 py-3 text-sm font-semibold text-white">Return to animal search</Link></div></section>;
}
