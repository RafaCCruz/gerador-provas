"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui";
import type { ProvaCompleta, Questao } from "@/lib/prova/tipos";
import { ProvaView, type GabaritoFragmento } from "@/components/prova/ProvaView";

export default function ProvaPage() {
  const { id } = useParams<{ id: string }>();
  const [prova, setProva] = useState<ProvaCompleta | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  const carregar = useCallback(async () => {
    if (!id) return;
    setCarregando(true);
    setErro(null);
    try {
      const res = await fetch(`/api/prova/${id}`);
      if (!res.ok) {
        setErro(res.status === 404 ? "Prova não encontrada." : "Não foi possível carregar a prova.");
        return;
      }
      setProva(await res.json());
    } catch {
      setErro("Não foi possível carregar a prova.");
    } finally {
      setCarregando(false);
    }
  }, [id]);

  useEffect(() => { carregar(); }, [carregar]);

  const aplicarTroca = useCallback(async (_id: string, nova: Questao, gabFrag: GabaritoFragmento) => {
    setProva((p) => p
      ? {
          ...p,
          questoes: p.questoes.map((q) => q.id === _id ? nova : q),
          gabarito: {
            objetivas: { ...p.gabarito.objetivas, ...(gabFrag.objetivas ?? {}) },
            discursivas: { ...p.gabarito.discursivas, ...(gabFrag.discursivas ?? {}) },
          },
        }
      : p);
  }, []);

  if (erro) {
    return (
      <main className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="text-sm font-medium text-red-600">{erro}</p>
        <div className="mt-4"><Button onClick={carregar} loading={carregando}>Tentar novamente</Button></div>
      </main>
    );
  }
  if (!prova) return <main className="mx-auto max-w-md px-4 py-20 text-center text-sm text-slate-600">Carregando...</main>;
  return <ProvaView prova={prova} onQuestaoTrocada={aplicarTroca} />;
}
