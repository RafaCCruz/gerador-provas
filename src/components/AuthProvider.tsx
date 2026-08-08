"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { browserClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

type Perfil = { nome: string; escola: string };
type Ctx = { user: User | null; perfil: Perfil | null; loading: boolean; refresh: () => Promise<void> };
const AuthContext = createContext<Ctx>({ user: null, perfil: null, loading: true, refresh: async () => {} });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = browserClient();

  const refresh = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
    if (user) {
      const { data } = await supabase.from("profiles").select("nome, escola").eq("id", user.id).single();
      setPerfil(data as Perfil | null);
    } else setPerfil(null);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    refresh();
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
      refresh();
    });
    return () => sub.subscription.unsubscribe();
  }, [refresh]);

  return <AuthContext.Provider value={{ user, perfil, loading, refresh }}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
