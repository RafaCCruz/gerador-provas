import { describe, expect, it } from "vitest";
import { latexParaTexto } from "@/lib/ia/latex";

describe("latexParaTexto", () => {
  it("converte fração", () => {
    expect(latexParaTexto("\\frac{3}{8}")).toBe("3/8");
  });

  it("converte potência", () => {
    expect(latexParaTexto("x^{2} + x^2")).toBe("x² + x²");
  });

  it("converte raiz", () => {
    expect(latexParaTexto("\\sqrt{2} e \\sqrt[3]{8}")).toBe("√2 e ∛8");
  });

  it("remove delimitadores de math mode", () => {
    expect(latexParaTexto("$x^2$ e \\(y_1\\)")).toBe("x² e y₁");
  });

  it("converte símbolos comuns", () => {
    expect(latexParaTexto("\\pi \\leq 3.14 \\approx 3 \\times 2 \\cdot 3")).toBe("π ≤ 3.14 ≈ 3 × 2 · 3");
  });

  it("mantém texto simples intacto", () => {
    expect(latexParaTexto("Qual é a fração?")).toBe("Qual é a fração?");
  });
});
