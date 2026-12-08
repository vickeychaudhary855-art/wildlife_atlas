"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { AuthChangeEvent, Session, User } from "@supabase/supabase-js";
import { getBrowserSupabase } from "@/lib/supabase/client";

export interface UserSession { id: string; email: string; name: string; role: "free" | "admin"; avatarUrl?: string; joinedAt: string; accessToken: string }
interface AuthContextType {
  user: UserSession | null; isLoading: boolean; isConfigured: boolean; isPasswordRecovery: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  resetPassword: (email: string) => Promise<void>; updatePassword: (password: string) => Promise<void>;
  logout: () => Promise<void>;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);
const client = getBrowserSupabase();

function mapUser(user: User, session?: Session | null): UserSession {
  return {
    id: user.id,
    email: user.email ?? "",
    name: String(user.user_metadata?.full_name ?? user.user_metadata?.name ?? user.email?.split("@")[0] ?? "Researcher"),
    role: user.app_metadata?.role === "admin" ? "admin" : "free",
    avatarUrl: typeof user.user_metadata?.avatar_url === "string" ? user.user_metadata.avatar_url : undefined,
    joinedAt: user.created_at,
    accessToken: session?.access_token ?? "",
  };
}

function requireClient() {
  if (!client) throw new Error("Accounts are unavailable until Supabase URL and anonymous key are configured.");
  return client;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  useEffect(() => {
    if (!client) { setIsLoading(false); return; }
    let alive = true;
    client.auth.getSession().then(({ data }) => { if (alive) { setUser(data.session ? mapUser(data.session.user, data.session) : null); setIsLoading(false); } }).catch(() => { if (alive) { setUser(null); setIsLoading(false); } });
    const { data: { subscription } } = client.auth.onAuthStateChange((event: AuthChangeEvent, session) => {
      setUser(session ? mapUser(session.user, session) : null);
      setIsPasswordRecovery(event === "PASSWORD_RECOVERY");
      setIsLoading(false);
    });
    return () => { alive = false; subscription.unsubscribe(); };
  }, []);

  const value = useMemo<AuthContextType>(() => ({
    user, isLoading, isConfigured: Boolean(client), isPasswordRecovery,
    login: async (email, password) => {
      const { error } = await requireClient().auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw new Error(error.message);
    },
    register: async (name, email, password) => {
      const { data, error } = await requireClient().auth.signUp({ email: email.trim(), password, options: { data: { full_name: name.trim() }, emailRedirectTo: `${window.location.origin}/account` } });
      if (error) throw new Error(error.message);
      if (data.session && data.user) setUser(mapUser(data.user, data.session));
      return Boolean(data.session);
    },
    resetPassword: async (email) => {
      const { error } = await requireClient().auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
      if (error) throw new Error(error.message);
    },
    updatePassword: async (password) => {
      const { error } = await requireClient().auth.updateUser({ password });
      if (error) throw new Error(error.message);
      setIsPasswordRecovery(false);
    },
    logout: async () => { if (client) await client.auth.signOut(); setUser(null); },
  }), [user, isLoading, isPasswordRecovery]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() { const context = useContext(AuthContext); if (!context) throw new Error("useAuth must be used within an AuthProvider"); return context; }
