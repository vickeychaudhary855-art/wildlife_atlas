"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Leaf } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";

export default function LoginPage() {
  const router = useRouter(); const { login, isLoading, isConfigured } = useAuth();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault(); setError("");
    try { await login(email, password); router.push("/account"); }
    catch (reason) { setError((reason as Error).message || "Could not sign in. Check your details and try again."); }
  }
  return <div className="mx-auto min-h-[70vh] max-w-xl px-4 py-16 sm:px-6"><div className="mb-8"><Link href="/" className="inline-flex items-center gap-3"><Leaf className="h-8 w-8 text-forest-600" /><span className="font-serif text-2xl font-bold text-foreground">Wildlife Atlas</span></Link></div><h1 className="text-3xl font-bold text-foreground">Sign in</h1><p className="mt-2 text-sm text-[var(--muted)]">Sign in to your Wildlife Atlas account.</p>
    {!isConfigured && <p role="status" className="mt-6 rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-100">Account access is disabled until Supabase is configured. Animal search and profiles remain available.</p>}
    <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] p-6"><label className="block text-sm font-medium text-foreground">Email<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 block w-full rounded-xl border border-[var(--card-border)] bg-[var(--background)] px-4 py-3" /></label><label className="block text-sm font-medium text-foreground">Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 block w-full rounded-xl border border-[var(--card-border)] bg-[var(--background)] px-4 py-3" /></label>{error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}<button disabled={!isConfigured || isLoading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest-800 px-4 py-3 font-semibold text-white disabled:opacity-50">{isLoading ? "Signing in…" : "Sign in"}<ArrowRight className="h-4 w-4" /></button><div className="flex justify-between text-sm"><Link href="/reset-password" className="text-forest-700 underline dark:text-forest-300">Forgot password?</Link><Link href="/register" className="text-forest-700 underline dark:text-forest-300">Create account</Link></div></form>
  </div>;
}
