"use client";

import { useCallback, useState } from "react";
import type { Cabecalho, Gabarito, ProvaCompleta, Questao } from "@/lib/prova/tipos";
import { HeaderForm } from "./HeaderForm";
import { QuestaoCard } from "./QuestaoCard";
import { GabaritoAccordion } from "./GabaritoAccordion";
import { Button } from "@/components/ui";

export type GabaritoFragmento = Partial<Pick<Gabarito, "objetivas" | "discursivas">>;

export function ProvaView({ prova, onQuestaoTrocada }: {
  prova: ProvaCompleta;
  onQuestaoTrocada: (id: string, nova: Questao, gabFrag: GabaritoFragmento) => Promise<void>;
}) {
  const [cabecalho, setCabecalho] = useState<Cabecalho>(prova.cabecalho);
  const [trocandoId, setTrocandoId] = useState<string | null>(null);
  const [trocaErro, setTrocaErro] = useState<{ id: string; mensagem: string } | null>(null);

  const fazerTroca = useCallback(async (questaoId: string) => {
    setTrocandoId(questaoId);
    try {
      const res = await fetch("/api/replace-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provaId: prova.id, questaoId }),
      });
      if (!res.ok) {
        const e = (await res.json().catch(() => ({}))) as { erro?: string };
        setTrocaErro({ id: questaoId, mensagem: e.erro ?? "Falha ao trocar questão." });
        return;
      }
      setTrocaErro(null);
      const data = (await res.json()) as { questao: Questao; gabarito: GabaritoFragmento };
      await onQuestaoTrocada(questaoId, data.questao, data.gabarito);
    } finally {
      setTrocandoId(null);
    }
  }, [prova.id, onQuestaoTrocada]);

  const query = new URLSearchParams({
    escola: cabecalho.escola, aluno: cabecalho.aluno, turma: cabecalho.turma, nota: cabecalho.nota, data: cabecalho.data,
  }).toString();

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">{prova.titulo}</h1>
        <p className="mt-1 text-sm text-slate-600">
          {prova.materia} · {prova.ano} · <span className="capitalize">{prova.dificuldade}</span>
        </p>
      </div>
      <HeaderForm cabecalho={cabecalho} onChange={setCabecalho} />
      {trocaErro && (
        <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm font-medium text-red-700">{trocaErro.mensagem}</p>
          <div className="flex shrink-0 gap-2">
            <Button variant="secondary" onClick={() => fazerTroca(trocaErro.id)}>Tentar novamente</Button>
            <Button variant="ghost" onClick={() => setTrocaErro(null)}>Fechar</Button>
          </div>
        </div>
      )}
      <section className="mt-6 space-y-4">
        {prova.questoes.map((q, i) => (
          <QuestaoCard key={q.id} questao={q} index={i} onTrocar={fazerTroca} trocando={trocandoId === q.id} />
        ))}
      </section>
      <GabaritoAccordion prova={prova} />
      <div className="mt-8 flex gap-3">
        <a className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark" href={`/api/prova/${prova.id}/download?format=pdf&${query}`}>Baixar PDF</a>
        <a className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50" href={`/api/prova/${prova.id}/download?format=docx&${query}`}>Baixar Word</a>
      </div>
    </main>
  );
}
