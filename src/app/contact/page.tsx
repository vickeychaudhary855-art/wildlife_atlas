import Link from "next/link";
import { ArrowUpRight, MessageSquare } from "lucide-react";

export const metadata = { title: "Contact — Wildlife Atlas", description: "Contact the Wildlife Atlas project team." };

export default function ContactPage() {
  return <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6"><div className="rounded-3xl border border-[var(--card-border)] bg-[var(--card-bg)] p-7 sm:p-10"><MessageSquare className="h-8 w-8 text-forest-700 dark:text-forest-300" /><p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-forest-700 dark:text-forest-300">Contact and data corrections</p><h1 className="mt-2 text-3xl font-bold text-foreground">Get in touch</h1><p className="mt-3 text-sm leading-6 text-[var(--muted)]">This site does not have a contact submission service configured. Messages entered here would not be delivered. Use the project issue page to report a bug or suggest a correction.</p><a href="https://github.com/vickeychaudhary855-art/wildlife_atlas/issues/new" target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-forest-800 px-5 py-3 text-sm font-semibold text-white">Open project issue page <ArrowUpRight className="h-4 w-4" /></a><p className="mt-5 text-xs text-[var(--muted)]">This opens GitHub, a third-party service. Do not include private or sensitive information in a public issue.</p><Link href="/privacy" className="mt-5 block text-sm text-forest-700 underline dark:text-forest-300">Read the privacy policy</Link></div></main>;
}
