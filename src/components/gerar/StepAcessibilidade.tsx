"use client";

import type { TipoDeficiencia } from "@/lib/prova/tipos";
import { TIPOS_DEFICIENCIA } from "@/lib/prova/acessibilidade";

const DESC: Record<TipoDeficiencia, string> = {
  nenhum: "Sem adaptações. Formatação padrão.",
  intelectual: "Enunciados curtos, linguagem simples e alternativas bem distintas.",
  baixa_visao: "Fonte maior e espaçamento amplo.",
  surdez: "Frases curtas na ordem direta, sem expressões idiomáticas.",
  outro: "Necessidade específica. Linguagem acessível e clara.",
};

type Props = {
  valor: TipoDeficiencia;
  onChange: (v: TipoDeficiencia) => void;
};

export function StepAcessibilidade({ valor, onChange }: Props) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium text-slate-700">Acessibilidade da prova</legend>
      {TIPOS_DEFICIENCIA.map((t) => {
        const ativo = valor === t.id;
        return (
          <label
            key={t.id}
            className={
              "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition " +
              (ativo ? "border-brand bg-indigo-50" : "border-slate-200 bg-white hover:border-slate-300")
            }
          >
            <input
              type="radio"
              name="acessibilidade"
              value={t.id}
              checked={ativo}
              onChange={() => onChange(t.id)}
              className="mt-0.5 h-4 w-4 text-brand focus:ring-brand"
            />
            <span>
              <span className="block text-sm font-medium text-slate-900">{t.label}</span>
              <span className="mt-0.5 block text-xs text-slate-500">{DESC[t.id]}</span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
