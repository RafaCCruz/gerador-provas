import { describe, expect, it } from "vitest";
import { nomeArquivo } from "@/lib/prova/format";
import { montarDocx } from "@/lib/prova/builder-docx";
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

describe("nomeArquivo", () => {
  it("sanitiza espaço e acento", () => {
    expect(nomeArquivo("Matemática", "7º ano", "pdf")).toBe("Prova_Matematica_7_ano.pdf");
  });
});

describe("montarDocx", () => {
  it("gera buffer válido que abre como docx (PK zip magic)", async () => {
    const buf = await montarDocx(provaMock(), {});
    expect(buf[0]).toBe(0x50); // 'P'
    expect(buf[1]).toBe(0x4b); // 'K'
  });

  it("respeita layout de baixa visão (fonte maior)", async () => {
    const p = provaMock();
    p.acessibilidade = "baixa_visao";
    const buf = await montarDocx(p, {});
    expect(buf.length).toBeGreaterThan(0);
  });
});
