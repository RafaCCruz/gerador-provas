import { describe, expect, it } from "vitest";
import { MATERIAS, ANOS, topicosDaMateria } from "@/lib/prova/conteudos";

describe("conteudos", () => {
  it("tem as matérias principais", () => {
    const nomes = MATERIAS.map((m) => m.nome);
    for (const n of ["Matemática", "Português", "História", "Biologia", "Física"]) {
      expect(nomes).toContain(n);
    }
  });

  it("tem anos do fundamental ao médio", () => {
    expect(ANOS).toContain("1º ano fundamental");
    expect(ANOS).toContain("3º ano ensino médio");
  });

  it("retorna tópicos para uma matéria", () => {
    expect(topicosDaMateria("matematica").length).toBeGreaterThan(3);
  });

  it("toda matéria tem tópicos", () => {
    for (const m of MATERIAS) {
      expect(topicosDaMateria(m.id).length).toBeGreaterThan(0);
    }
  });
});
