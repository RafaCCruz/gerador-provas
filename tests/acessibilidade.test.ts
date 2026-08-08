import { describe, expect, it } from "vitest";
import { ACCESSIBILIDADE, layoutAcessibilidade, promptAcessibilidade } from "@/lib/prova/acessibilidade";

describe("acessibilidade", () => {
  it("nenhum usa fonte padrão", () => {
    expect(layoutAcessibilidade("nenhum")).toEqual({ fonte: "sans-serif", tamanho: 12, espacamento: 1.4 });
  });

  it("baixa visão usa fonte maior", () => {
    const l = layoutAcessibilidade("baixa_visao");
    expect(l.tamanho).toBeGreaterThanOrEqual(16);
  });

  it("surdez gera instrução de letra de forma", () => {
    expect(promptAcessibilidade("surdez").toLowerCase()).toContain("letra de forma");
  });

  it("todo tipo tem label", () => {
    for (const t of Object.keys(ACCESSIBILIDADE) as (keyof typeof ACCESSIBILIDADE)[]) {
      expect(ACCESSIBILIDADE[t].label.length).toBeGreaterThan(0);
    }
  });
});
