"use client";

import { Input, Select } from "@/components/ui";
import type { EstruturaProva } from "@/lib/prova/tipos";

const DIFICULDADES: { id: EstruturaProva["dificuldade"]; label: string }[] = [
  { id: "facil", label: "Fácil" },
  { id: "media", label: "Média" },
  { id: "dificil", label: "Difícil" },
];

type Props = {
  estrutura: EstruturaProva;
  onChange: (e: EstruturaProva) => void;
};

export function StepEstrutura({ estrutura, onChange }: Props) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="objetivas" className="mb-1 block text-sm font-medium text-slate-700">Questões objetivas</label>
          <Input
            id="objetivas"
            type="number"
            min={1}
            max={30}
            step={1}
            value={estrutura.objetivas}
            onChange={(e) => onChange({ ...estrutura, objetivas: Number(e.target.value) })}
          />
        </div>
        <div>
          <label htmlFor="discursivas" className="mb-1 block text-sm font-medium text-slate-700">Questões discursivas</label>
          <Input
            id="discursivas"
            type="number"
            min={0}
            max={20}
            step={1}
            value={estrutura.discursivas}
            onChange={(e) => onChange({ ...estrutura, discursivas: Number(e.target.value) })}
          />
        </div>
      </div>
      <div>
        <label htmlFor="dificuldade" className="mb-1 block text-sm font-medium text-slate-700">Dificuldade</label>
        <Select
          id="dificuldade"
          value={estrutura.dificuldade}
          onChange={(e) => onChange({ ...estrutura, dificuldade: e.target.value as EstruturaProva["dificuldade"] })}
        >
          {DIFICULDADES.map((d) => (
            <option key={d.id} value={d.id}>{d.label}</option>
          ))}
        </Select>
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={estrutura.imagens}
          onChange={(e) => onChange({ ...estrutura, imagens: e.target.checked })}
          className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
        />
        Incluir imagens nas questões
      </label>
    </div>
  );
}
