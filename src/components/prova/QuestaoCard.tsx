"use client";

import type { Questao } from "@/lib/prova/tipos";
import { Button } from "@/components/ui";

export function QuestaoCard({ questao, index, onTrocar, trocando }: {
  questao: Questao;
  index: number;
  onTrocar: (id: string) => void;
  trocando: boolean;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium text-slate-900">
          <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand">{index + 1}</span>
          {questao.enunciado}
        </p>
        <Button variant="ghost" onClick={() => onTrocar(questao.id)} loading={trocando} className="shrink-0 text-xs">Trocar questão</Button>
      </div>
      {questao.tipo === "objetiva" ? (
        <ul className="mt-3 space-y-1.5">
          {questao.alternativas.map((alt, i) => (
            <li key={i} className="text-sm text-slate-700">{String.fromCharCode(65 + i)}) {alt}</li>
          ))}
        </ul>
      ) : (
        <div className="mt-3">
          <p className="text-sm font-medium text-slate-500">Resposta</p>
          <div className="mt-1 min-h-24 rounded-lg border-2 border-dashed border-slate-200" aria-hidden="true" />
          <details className="mt-3">
            <summary className="cursor-pointer text-sm font-semibold text-brand">Ver resposta esperada</summary>
            <p className="mt-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{questao.respostaEsperada}</p>
          </details>
        </div>
      )}
    </article>
  );
}
