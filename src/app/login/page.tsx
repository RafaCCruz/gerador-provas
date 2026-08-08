"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { browserClient } from "@/lib/supabase/client";
import { Button, Input } from "@/components/ui";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = browserClient();

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setErro("");
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
    if (error) { setErro(error.message); setLoading(false); return; }
    router.push("/gerar");
    router.refresh();
  }

  async function entrarGoogle() {
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: new URL("/api/auth/callback", location.origin).toString() } });
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="mb-6 text-2xl font-bold">Entrar</h1>
      <form onSubmit={entrar} className="space-y-4">
        <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input type="password" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} required />
        {erro ? <p className="text-sm text-red-600">{erro}</p> : null}
        <Button type="submit" loading={loading} className="w-full">Entrar</Button>
      </form>
      <div className="my-4 text-center text-sm text-slate-400">ou</div>
      <Button variant="secondary" onClick={entrarGoogle} className="w-full">Continuar com Google</Button>
      <p className="mt-6 text-center text-sm">Não tem conta? <Link href="/cadastro" className="text-brand underline">Cadastre-se</Link></p>
    </main>
  );
}
