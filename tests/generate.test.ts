import { describe, expect, it, vi } from "vitest";
import { montarPromptGeracao } from "@/lib/ia/prompt";

describe("montarPromptGeracao", () => {
  it("contém matéria, ano e tópico", () => {
    const p = montarPromptGeracao({ materia: "Matemática", ano: "7º ano", topico: "Frações", dificuldade: "media", imagens: true, acessibilidade: "", qtdObjetivas: 2, qtdDiscursivas: 1 });
    expect(p).toContain("Matemática");
    expect(p).toContain("7º ano");
    expect(p).toContain("Frações");
  });

  it("instrução de dificuldade presente", () => {
    const p = montarPromptGeracao({ materia: "Matemática", ano: "7º ano", topico: "Frações", dificuldade: "dificil", imagens: false, acessibilidade: "", qtdObjetivas: 1, qtdDiscursivas: 0 });
    expect(p.toLowerCase()).toContain("difícil");
  });
});
