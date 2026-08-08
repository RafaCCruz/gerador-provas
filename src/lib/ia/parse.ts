import { z } from "zod";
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

export function extrairJson(texto: string): unknown {
  const fenced = texto.match(/```(?:json)?\s*([\s\S]*?)```/);
  const corpo = fenced ? fenced[1] : texto;
  const inicio = corpo.indexOf("{");
  const fim = corpo.lastIndexOf("}");
  if (inicio === -1 || fim === -1 || fim <= inicio) throw new ErroGeracao("JSON não encontrado na resposta da IA.");
  const fatia = corpo.slice(inicio, fim + 1);
  try {
    return JSON.parse(fatia);
  } catch (e) {
    throw new ErroGeracao(`JSON inválido retornado pela IA: ${(e as Error).message}`);
  }
}

export function validarGeracao(dados: unknown): Questao {
  const obj = dados as Record<string, unknown>;
  const temAlternativas = Array.isArray(obj?.alternativas) && (obj.alternativas as unknown[]).length >= 2;
  const schema = temAlternativas ? ObjetivaSchema : DiscursivaSchema;
  const r = schema.safeParse(dados);
  if (!r.success) {
    throw new ErroGeracao(`Questão inválida: ${r.error.issues.map((i) => i.path.join(".") + " " + i.message).join("; ")}`);
  }
  if (temAlternativas) {
    const o = r.data as z.infer<typeof ObjetivaSchema>;
    const q: QuestaoObjetiva = { id: "", tipo: "objetiva", topico: o.topico, enunciado: o.enunciado, alternativas: o.alternativas, correta: o.correta, imagem: o.imagem ?? null };
    return q;
  }
  const d = r.data as z.infer<typeof DiscursivaSchema>;
  const q: QuestaoDiscursiva = { id: "", tipo: "discursiva", topico: d.topico, enunciado: d.enunciado, imagem: d.imagem ?? null, respostaEsperada: d.resposta_esperada };
  return q;
}
