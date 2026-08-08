"use client";

import { Textarea } from "@/components/ui";
import { topicosDaMateria } from "@/lib/prova/conteudos";

const MAX_TOPICOS = 6;

type Props = {
  materiaId: string;
  topicos: string[];
  conteudoLivre: string;
  onChange: (topicos: string[], conteudoLivre: string) => void;
};

export function StepConteudo({ materiaId, topicos, conteudoLivre, onChange }: Props) {
  const disponiveis = topicosDaMateria(materiaId);
  const selecionados = topicos.filter((t) => disponiveis.includes(t));

  function toggle(topico: string) {
    const proximo = selecionados.includes(topico)
      ? selecionados.filter((t) => t !== topico)
      : selecionados.length >= MAX_TOPICOS
        ? selecionados
        : [...selecionados, topico];
    onChange(proximo, conteudoLivre);
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-medium text-slate-700">Tópicos da matéria</p>
          <span className="text-xs text-slate-500">{selecionados.length}/{MAX_TOPICOS} selecionados</span>
        </div>
        {disponiveis.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhum tópico disponível para esta matéria. Escreva o conteúdo abaixo.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {disponiveis.map((t) => {
              const ativo = selecionados.includes(t);
              const cheio = selecionados.length >= MAX_TOPICOS && !ativo;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggle(t)}
                  disabled={cheio}
                  className={
                    "rounded-full border px-3 py-1.5 text-sm font-medium transition " +
                    (ativo ? "border-brand bg-brand text-white" : "border-slate-300 bg-white text-slate-700 hover:border-brand hover:text-brand ") +
                    (cheio ? "cursor-not-allowed opacity-40" : "")
                  }
                >
                  {t}
                </button>
              );
            })}
          </div>
        )}
      </div>
      <div>
        <label htmlFor="conteudoLivre" className="mb-1 block text-sm font-medium text-slate-700">Ou escreva o conteúdo da sua aula <span className="font-normal text-slate-400">(opcional)</span></label>
        <Textarea
          id="conteudoLivre"
          rows={4}
          maxLength={2000}
          value={conteudoLivre}
          onChange={(e) => onChange(selecionados, e.target.value)}
          placeholder="Ex.: revisão de frações com operações mistas..."
        />
      </div>
    </div>
  );
}
