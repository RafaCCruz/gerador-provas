import { z } from "zod";
import { latexParaTexto } from "./latex";
import type { Questao, QuestaoDiscursiva, QuestaoObjetiva } from "@/lib/prova/tipos";

export class ErroGeracao extends Error {}

export const ObjetivaSchema = z
  .object({
    topico: z.string().min(1),
    enunciado: z.string().min(1),
    alternativas: z.array(z.string().min(1)).min(2).max(6),
    correta: z.number().int().min(0),
    imagem: z.string().url().nullable().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.correta >= val.alternativas.length) {
      ctx.addIssue({
        code: "custom",
        path: ["correta"],
        message: "correta deve ser um índice válido das alternativas",
      });
    }
  });

export const DiscursivaSchema = z.object({
  topico: z.string().min(1),
  enunciado: z.string().min(1),
  resposta_esperada: z.string().min(1),
  imagem: z.string().url().nullable().optional(),
});

function tentarParse(corpo: string, abrir: string, fechar: string): unknown {
  const inicio = corpo.indexOf(abrir);
  if (inicio === -1) return undefined;
  // IAs comuns acrescentam texto antes/depois do JSON — tenta do último fechamento pra
  // trás, recuando quando o parse falha (ex: "...} texto extra" depois do bloco).
  let fim = corpo.lastIndexOf(fechar);
  while (fim > inicio) {
    try {
      return JSON.parse(corpo.slice(inicio, fim + 1));
    } catch {
      fim = corpo.lastIndexOf(fechar, fim - 1);
    }
  }
  return undefined;
}

export function extrairJson(texto: string): unknown {
  const fenced = texto.match(/```(?:json)?\s*([\s\S]*?)```/);
  const corpo = fenced ? fenced[1] : texto;
  // Só tenta array se a resposta começa com "[" (antes de qualquer "{") — evita
  // pegar o array interno de "alternativas" como se fosse a resposta.
  const temArrayNoInicio = corpo.indexOf("[") < corpo.indexOf("{") && corpo.indexOf("[") !== -1;
  const comoArray = temArrayNoInicio ? tentarParse(corpo, "[", "]") : undefined;
  if (comoArray !== undefined) return comoArray;
  const comoObjeto = tentarParse(corpo, "{", "}");
  if (comoObjeto !== undefined) return comoObjeto;
  throw new ErroGeracao("JSON inválido retornado pela IA: nenhum bloco JSON válido encontrado.");
}

export function validarGeracao(dados: unknown): Questao {
  const obj = dados as Record<string, unknown>;
  const temAlternativas = Array.isArray(obj?.alternativas) && (obj.alternativas as unknown[]).length >= 2;
  const schema = temAlternativas ? ObjetivaSchema : DiscursivaSchema;
  const r = schema.safeParse(dados);
  if (!r.success) {
    throw new ErroGeracao(`Questão inválida: ${r.error.issues.map((i) => i.path.join(".") + " " + i.message).join("; ")}`);
  }
  const limpar = (t: string) => latexParaTexto(t);
  if (temAlternativas) {
    const o = r.data as z.infer<typeof ObjetivaSchema>;
    const q: QuestaoObjetiva = { id: "", tipo: "objetiva", topico: limpar(o.topico), enunciado: limpar(o.enunciado), alternativas: o.alternativas.map(limpar), correta: o.correta, imagem: o.imagem ?? null };
    return q;
  }
  const d = r.data as z.infer<typeof DiscursivaSchema>;
  const q: QuestaoDiscursiva = { id: "", tipo: "discursiva", topico: limpar(d.topico), enunciado: limpar(d.enunciado), imagem: d.imagem ?? null, respostaEsperada: limpar(d.resposta_esperada) };
  return q;
}
