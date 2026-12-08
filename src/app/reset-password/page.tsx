"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";

export default function ResetPasswordPage() {
  const { resetPassword, updatePassword, isPasswordRecovery, isConfigured } = useAuth();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [sent, setSent] = useState(false); const [done, setDone] = useState(false); const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault(); setError("");
    try {
      if (isPasswordRecovery) { await updatePassword(password); setDone(true); }
      else { await resetPassword(email); setSent(true); }
    } catch (reason) { setError((reason as Error).message || "The password request failed."); }
  }
  return <div className="mx-auto max-w-md px-4 py-16"><h1 className="text-3xl font-bold text-foreground">{isPasswordRecovery ? "Choose a new password" : "Reset your password"}</h1><p className="mt-2 text-sm text-[var(--muted)]">{isPasswordRecovery ? "Enter a new password for your account." : "We’ll email a secure recovery link if the account exists."}</p>
    {!isConfigured && <p role="status" className="mt-6 rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-100">Password recovery is unavailable until Supabase is configured.</p>}
    {done || sent ? <div role="status" className="mt-6 rounded-2xl border border-emerald-500/20 bg-[var(--card-bg)] p-6"><CheckCircle2 className="mb-3 h-7 w-7 text-emerald-600" /><p className="text-sm text-foreground">{done ? "Your password has been updated." : "If the account exists, recovery instructions have been sent."}</p><Link href="/login" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-forest-700 underline dark:text-forest-300"><ArrowLeft className="h-4 w-4" /> Back to sign in</Link></div> : <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] p-6">{isPasswordRecovery ? <label className="block text-sm font-medium text-foreground">New password<input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 block w-full rounded-xl border border-[var(--card-border)] bg-[var(--background)] px-4 py-3" /></label> : <label className="block text-sm font-medium text-foreground">Email address<input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 block w-full rounded-xl border border-[var(--card-border)] bg-[var(--background)] px-4 py-3" /></label>}{error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}<button disabled={!isConfigured} className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest-800 px-4 py-3 font-semibold text-white disabled:opacity-50">{isPasswordRecovery ? "Update password" : "Send recovery email"}<ArrowRight className="h-4 w-4" /></button></form>}
  </div>;
}
