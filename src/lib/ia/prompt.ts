export type ParamsPrompt = {
  materia: string;
  ano: string;
  topico: string;
  dificuldade: "facil" | "media" | "dificil";
  imagens: boolean;
  acessibilidade: string;
  qtdObjetivas: number;
  qtdDiscursivas: number;
};

const DIFICULDADE_LABEL: Record<ParamsPrompt["dificuldade"], string> = {
  facil: "fácil",
  media: "média",
  dificil: "difícil",
};

export function montarPromptGeracao(p: ParamsPrompt): string {
  const partes = [
    `Você é um professor brasileiro criando questões de prova para ${p.materia} do ${p.ano}.`,
    `Tópico: ${p.topico}.`,
    `Nível de dificuldade: ${DIFICULDADE_LABEL[p.dificuldade]}.`,
    p.acessibilidade ? `Acessibilidade: ${p.acessibilidade}` : "",
    p.imagens ? "Quando a questão exigir imagem (gráfico, figura, mapa), inclua o campo imagem com uma URL pública estável da imagem. Caso contrário, imagem: null." : "NÃO inclua imagens. imagem deve ser null.",
    `Gere ${p.qtdObjetivas} questão(ões) objetiva(s) e ${p.qtdDiscursivas} discursiva(s).`,
    "Responda SOMENTE com um objeto JSON válido, sem texto antes ou depois:",
    "Para objetiva: { \"topico\": string, \"enunciado\": string, \"alternativas\": string[], \"correta\": number, \"imagem\": string|null }.",
    "Para discursiva: { \"topico\": string, \"enunciado\": string, \"resposta_esperada\": string, \"imagem\": string|null }.",
    "O campo 'correta' é o índice (0-based) da alternativa certa no array 'alternativas'.",
    "Responda com um ARRAY JSON de questões: [ ... ].",
  ].filter(Boolean);
  return partes.join("\n");
}
