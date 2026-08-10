import type { TipoDeficiencia } from "./tipos";

export type LayoutAcess = { fonte: string; tamanho: number; espacamento: number };

export const ACCESSIBILIDADE: Record<TipoDeficiencia, { label: string; promptInstrucoes: string; layout: LayoutAcess }> = {
  nenhum: {
    label: "Prova padrão",
    promptInstrucoes: "",
    layout: { fonte: "sans-serif", tamanho: 12, espacamento: 1.4 },
  },
  intelectual: {
    label: "Deficiência intelectual (adequação)",
    promptInstrucoes: "Use enunciados curtos e objetivos, linguagem simples, alternativas com uma única ideia clara e opções explicitamente distintas.",
    layout: { fonte: "sans-serif", tamanho: 13, espacamento: 1.6 },
  },
  baixa_visao: {
    label: "Baixa visão",
    promptInstrucoes: "Enunciados objetivos e linguagem clara.",
    layout: { fonte: "sans-serif", tamanho: 18, espacamento: 1.8 },
  },
  surdez: {
    label: "Surdez",
    promptInstrucoes: "Evite expressões idiomáticas e metáforas. Prefira frases curtas na ordem direta. Use letra de forma.",
    layout: { fonte: "comic sans ms, sans-serif", tamanho: 14, espacamento: 1.8 },
  },
  outro: {
    label: "Outro (necessidade específica)",
    promptInstrucoes: "Use linguagem acessível, frases curtas e termos comuns.",
    layout: { fonte: "sans-serif", tamanho: 14, espacamento: 1.6 },
  },
};

export function layoutAcessibilidade(t: TipoDeficiencia): LayoutAcess {
  return ACCESSIBILIDADE[t].layout;
}

export function promptAcessibilidade(t: TipoDeficiencia): string {
  return ACCESSIBILIDADE[t].promptInstrucoes;
}

export const TIPOS_DEFICIENCIA: { id: TipoDeficiencia; label: string }[] = Object.entries(ACCESSIBILIDADE).map(([id, v]) => ({ id: id as TipoDeficiencia, label: v.label }));
