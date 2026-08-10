import { describe, expect, it } from "vitest";
import { extrairJson, validarGeracao } from "@/lib/ia/parse";

describe("extrairJson", () => {
  it("extrai JSON puro", () => {
    const r = extrairJson(`{"enunciado":"x","alternativas":["a","b"],"correta":0}`);
    expect((r as any).enunciado).toBe("x");
  });

  it("extrai JSON dentro de markdown fences", () => {
    const r = extrairJson("Aqui:\n```json\n{\"enunciado\":\"y\"}\n```\nfim");
    expect((r as any).enunciado).toBe("y");
  });
});

describe("validarGeracao", () => {
  it("aceita objetiva válida", () => {
    const q = validarGeracao({
      topico: "Frações",
      enunciado: "Quanto é 1/2 + 1/4?",
      alternativas: ["1/4", "3/4", "1/8", "2/6"],
      correta: 1,
    });
    expect(q.tipo).toBe("objetiva");
  });

  it("aceita discursiva válida", () => {
    const q = validarGeracao({
      topico: "Frações",
      enunciado: "Explique o que é uma fração.",
      resposta_esperada: "Uma fração representa uma parte de um todo.",
    });
    expect(q.tipo).toBe("discursiva");
  });

  it("lança erro em JSON malformado", () => {
    expect(() => validarGeracao({ enunciado: "sem alternativas" })).toThrow();
  });

  it("lança erro quando correta está fora do range das alternativas", () => {
    expect(() => validarGeracao({ topico: "x", enunciado: "y", alternativas: ["a", "b", "c"], correta: 9 })).toThrow();
  });
});
