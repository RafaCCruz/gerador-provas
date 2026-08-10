// Converte LaTeX de matemática para texto legível (sem renderizador).
// O gemini/LLMs devolvem \frac{3}{8}, x^2, \sqrt{2}, etc. — o site renderiza texto puro,
// então normalizamos para formas que qualquer leitor entende.

/** Remove delimitadores de math mode ($...$, \(...\)) e converte comandos comuns. */
export function latexParaTexto(s: string): string {
  return (
    s
      // math mode inline/bloco
      .replace(/\\\(|\\\)|\$\$|\$/g, "")
      // frações: \frac{3}{8} -> 3/8
      .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2")
      // potência: x^{2} -> x², x^2 -> x²
      .replace(/\^\{([^{}]*)\}/g, (_, e: string) => superIndice(e))
      .replace(/\^([0-9a-zA-Z])(?![0-9])/g, (_, e: string) => superIndice(e))
      // raiz: \sqrt{2} -> √2, \sqrt[3]{8} -> ∛8
      .replace(/\\sqrt\[3\]\{([^{}]*)\}/g, "∛$1")
      .replace(/\\sqrt\{([^{}]*)\}/g, "√$1")
      // subscrito: x_{1} -> x₁
      .replace(/_\{([^{}]*)\}/g, (_, e: string) => subIndice(e))
      .replace(/_([0-9a-zA-Z])(?![0-9])/g, (_, e: string) => subIndice(e))
      // multiplicação \cdot e \times
      .replace(/\\cdot/g, "·")
      .replace(/\\times/g, "×")
      // símbolos gregos e operadores comuns
      .replace(/\\pi/g, "π")
      .replace(/\\alpha/g, "α")
      .replace(/\\beta/g, "β")
      .replace(/\\theta/g, "θ")
      .replace(/\\Delta/g, "Δ")
      .replace(/\\infty/g, "∞")
      .replace(/\\leq/g, "≤")
      .replace(/\\geq/g, "≥")
      .replace(/\\neq/g, "≠")
      .replace(/\\approx/g, "≈")
      .replace(/\\pm/g, "±")
      .replace(/\\%|\\percent/g, "%")
      // espaços de comando remanescentes e chaves soltas
      .replace(/\\[a-zA-Z]+/g, "")
      .replace(/[{}]/g, "")
      .replace(/\s+/g, " ")
      .trim()
  );
}

const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "+": "⁺", "-": "⁻", "n": "ⁿ" };
function superIndice(e: string): string {
  if (e.length === 1 && SUP[e]) return SUP[e];
  if (/^\d+$/.test(e)) return [...e].map((c) => SUP[c]).join("");
  return `^${e}`;
}

const SUB: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
function subIndice(e: string): string {
  if (/^\d+$/.test(e)) return [...e].map((c) => SUB[c]).join("");
  return `_${e}`;
}
