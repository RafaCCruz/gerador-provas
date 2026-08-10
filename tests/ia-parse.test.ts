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

  it("extrai array JSON (formato do prompt)", () => {
    const r = extrairJson('[{"enunciado":"x","alternativas":["a","b"],"correta":0}]');
    expect(Array.isArray(r)).toBe(true);
    expect((r as any[])[0].enunciado).toBe("x");
  });

  it("extrai array com texto ao redor", () => {
    const r = extrairJson("Claro! Aqui está:\n[{\"enunciado\":\"y\",\"alternativas\":[\"a\",\"b\"],\"correta\":1}]\nEspero ter ajudado.");
    expect(Array.isArray(r)).toBe(true);
    expect((r as any[])[0].enunciado).toBe("y");
  });

  it("extrai JSON com texto extra depois (gemini append)", () => {
    const r = extrairJson('{"enunciado":"x","alternativas":["a","b"],"correta":0}\n\nEssas foram as questões geradas.');
    expect((r as any).enunciado).toBe("x");
  });

  it("lança erro quando não há JSON válido", () => {
    expect(() => extrairJson("A IA não respondeu com JSON.")).toThrow(/JSON/);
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
