"use client";

import type { Cabecalho } from "@/lib/prova/tipos";
import { Input } from "@/components/ui";

export function HeaderForm({ cabecalho, onChange }: { cabecalho: Cabecalho; onChange: (c: Cabecalho) => void }) {
  const set = (k: keyof Cabecalho) => (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...cabecalho, [k]: e.target.value });
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-semibold text-slate-500" htmlFor="cab-escola">Escola <Input id="cab-escola" value={cabecalho.escola} onChange={set("escola")} placeholder="Nome da escola" /></label>
        <label className="text-xs font-semibold text-slate-500" htmlFor="cab-disciplina">Disciplina <Input id="cab-disciplina" value={cabecalho.disciplina} readOnly /></label>
        <label className="text-xs font-semibold text-slate-500" htmlFor="cab-ano">Ano <Input id="cab-ano" value={cabecalho.ano} readOnly /></label>
        <label className="text-xs font-semibold text-slate-500" htmlFor="cab-data">Data <Input id="cab-data" value={cabecalho.data} onChange={set("data")} /></label>
        <label className="text-xs font-semibold text-slate-500" htmlFor="cab-aluno">Aluno <Input id="cab-aluno" value={cabecalho.aluno} onChange={set("aluno")} placeholder="Nome do aluno" /></label>
        <label className="text-xs font-semibold text-slate-500" htmlFor="cab-turma">Turma <Input id="cab-turma" value={cabecalho.turma} onChange={set("turma")} /></label>
        <label className="text-xs font-semibold text-slate-500" htmlFor="cab-nota">Nota <Input id="cab-nota" value={cabecalho.nota} onChange={set("nota")} /></label>
      </div>
    </div>
  );
}
