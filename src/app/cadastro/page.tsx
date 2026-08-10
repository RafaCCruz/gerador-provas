"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { browserClient } from "@/lib/supabase/client";
import { Button, Input } from "@/components/ui";

export default function CadastroPage() {
  const [nome, setNome] = useState("");
  const [escola, setEscola] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = browserClient();

  async function cadastrar(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setErro("");
    const { data, error } = await supabase.auth.signUp({ email, password: senha });
    if (error) { setErro(error.message); setLoading(false); return; }
    if (data.user) {
      const { error: perfilErr } = await supabase.from("profiles").insert({ id: data.user.id, nome, escola });
      if (perfilErr) console.error("erro ao inserir perfil:", perfilErr);
    }
    // se signUp não retornou sessão (ex: auto-confirm desligado), loga direto
    if (!data.session) {
      const { error: loginErr } = await supabase.auth.signInWithPassword({ email, password: senha });
      if (loginErr) { setErro(loginErr.message); setLoading(false); return; }
    }
    router.push("/gerar");
    router.refresh();
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="mb-6 text-2xl font-bold">Criar conta</h1>
      <form onSubmit={cadastrar} className="space-y-4">
        <Input placeholder="Nome" value={nome} onChange={(e) => setNome(e.target.value)} required />
        <Input placeholder="Escola" value={escola} onChange={(e) => setEscola(e.target.value)} required />
        <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input type="password" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} required />
        {erro ? <p className="text-sm text-red-600">{erro}</p> : null}
        <Button type="submit" loading={loading} className="w-full">Criar conta</Button>
      </form>
      <p className="mt-6 text-center text-sm">Já tem conta? <Link href="/login" className="text-brand underline">Entrar</Link></p>
    </main>
  );
}
