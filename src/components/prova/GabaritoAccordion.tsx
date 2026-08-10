"use client";

import type { ProvaCompleta } from "@/lib/prova/tipos";

export function GabaritoAccordion({ prova }: { prova: ProvaCompleta }) {
  const itens = prova.questoes.map((q, i) => ({
    numero: i + 1,
    resposta: q.tipo === "objetiva" ? prova.gabarito.objetivas[q.id] : prova.gabarito.discursivas[q.id],
  }));
  return (
    <details className="rounded-2xl border border-slate-200 bg-white">
      <summary className="cursor-pointer select-none px-5 py-3 text-sm font-semibold text-slate-700">Gabarito</summary>
      <div className="space-y-1 border-t border-slate-100 px-5 py-4">
        {itens.map(({ numero, resposta }) => (
          <p key={numero} className="text-sm text-slate-700">
            <span className="mr-2 font-semibold text-slate-500">{numero}.</span>
            {resposta ?? "—"}
          </p>
        ))}
      </div>
    </details>
  );
}
