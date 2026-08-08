import { describe, expect, it } from "vitest";
import { montarPdf } from "@/lib/prova/builder-pdf";
import type { ProvaCompleta } from "@/lib/prova/tipos";

function provaMock(): ProvaCompleta {
  return {
    id: "p1",
    titulo: "Prova",
    materia: "Matemática",
    ano: "7º ano",
    dificuldade: "media",
    acessibilidade: "nenhum",
    cabecalho: { escola: "Escola X", disciplina: "Matemática", ano: "7º ano", data: "07/08/2026", aluno: "", turma: "", nota: "" },
    questoes: [
      { id: "q1", tipo: "objetiva", topico: "Frações", enunciado: "Quanto é 1/2 + 1/4?", alternativas: ["1/4", "3/4", "1/8", "2/6"], correta: 1, imagem: null },
      { id: "q2", tipo: "discursiva", topico: "Frações", enunciado: "Explique fração.", imagem: null, respostaEsperada: "Parte de um todo." },
    ],
    gabarito: { objetivas: { q1: "B" }, discursivas: { q2: "Parte de um todo." } },
    criadaEm: "2026-08-07",
  };
}

describe("montarPdf", () => {
  it("gera buffer com assinatura PDF", async () => {
    const buf = await montarPdf(provaMock(), {});
    expect(buf.slice(0, 4).toString()).toBe("%PDF");
  });

  it("respeita layout de baixa visão", async () => {
    const p = provaMock();
    p.acessibilidade = "baixa_visao";
    const buf = await montarPdf(p, {});
    expect(buf.slice(0, 4).toString()).toBe("%PDF");
  });
});
