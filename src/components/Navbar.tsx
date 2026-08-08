"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { browserClient } from "@/lib/supabase/client";
import { useAuth } from "./AuthProvider";

const LINKS = [
  { href: "/", label: "Início" },
  { href: "/gerar", label: "Gerar" },
  { href: "/minhas-provas", label: "Minhas provas" },
];

export function Navbar() {
  const { user, refresh } = useAuth();
  const router = useRouter();
  const supabase = browserClient();

  async function sair() {
    await supabase.auth.signOut();
    await refresh();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-lg font-bold text-brand">Gerador de Provas</Link>
          <div className="hidden items-center gap-1 sm:flex">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {user ? (
            <button onClick={sair} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
              Sair
            </button>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">Entrar</Link>
              <Link href="/cadastro" className="rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark">Cadastrar</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
