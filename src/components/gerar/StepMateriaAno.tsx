"use client";

import { Select } from "@/components/ui";
import { MATERIAS, ANOS } from "@/lib/prova/conteudos";

type Props = {
  valor: { materiaId: string; ano: string };
  onChange: (v: { materiaId: string; ano: string }) => void;
};

export function StepMateriaAno({ valor, onChange }: Props) {
  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="materia" className="mb-1 block text-sm font-medium text-slate-700">Matéria</label>
        <Select id="materia" value={valor.materiaId} onChange={(e) => onChange({ ...valor, materiaId: e.target.value })}>
          <option value="">Selecione a matéria</option>
          {MATERIAS.map((m) => (
            <option key={m.id} value={m.id}>{m.nome}</option>
          ))}
        </Select>
      </div>
      <div>
        <label htmlFor="ano" className="mb-1 block text-sm font-medium text-slate-700">Ano / Série</label>
        <Select id="ano" value={valor.ano} onChange={(e) => onChange({ ...valor, ano: e.target.value })}>
          <option value="">Selecione o ano</option>
          {ANOS.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </Select>
      </div>
    </div>
  );
}
