import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { baixarImagem, gerarArquivo } from "@/lib/prova/download";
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
    questoes: [{ id: "q1", tipo: "objetiva", topico: "Frações", enunciado: "Quanto é 1/2 + 1/4?", alternativas: ["1/4", "3/4", "1/8", "2/6"], correta: 1, imagem: null }],
    gabarito: { objetivas: { q1: "B" }, discursivas: {} },
    criadaEm: "2026-08-07",
  };
}

describe("baixarImagem", () => {
  it("rejeita URL fora da allowlist (substring não conta)", async () => {
    await expect(baixarImagem("https://wikimedia.org.evil.com/x.png")).resolves.toBeNull();
    await expect(baixarImagem("https://evil.com/wikimedia.org/x.png")).resolves.toBeNull();
  });

  it("rejeita URL inválida", async () => {
    await expect(baixarImagem("não é url")).resolves.toBeNull();
  });
});

describe("gerarArquivo", () => {
  it("gera nome de arquivo sanitizado para pdf", async () => {
    const { buffer, nome } = await gerarArquivo(provaMock(), "pdf");
    expect(nome).toBe("Prova_Matematica_7_ano.pdf");
    expect(buffer.slice(0, 4).toString()).toBe("%PDF");
  });
});
