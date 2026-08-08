import { NextResponse } from "next/server";
import { z } from "zod";
import { gerarBlocoPorTopico } from "@/lib/ia/generate";
import { salvarProva } from "@/lib/prova/db";
import { getUser } from "@/lib/supabase/server";
import { promptAcessibilidade } from "@/lib/prova/acessibilidade";
import { MATERIAS } from "@/lib/prova/conteudos";
import type { Cabecalho, Gabarito, ProvaCompleta, Questao } from "@/lib/prova/tipos";

export const runtime = "nodejs";
export const maxDuration = 120;

const BodySchema = z.object({
  materiaId: z.string().min(1),
  ano: z.string().min(1),
  topicos: z.array(z.string().min(1)).min(1).max(6),
  conteudoLivre: z.string().max(2000).optional().default(""),
  estrutura: z.object({
    objetivas: z.number().int().min(1).max(30),
    discursivas: z.number().int().min(0).max(20),
    dificuldade: z.enum(["facil", "media", "dificil"]),
    imagens: z.boolean(),
  }),
  acessibilidade: z.enum(["nenhum", "intelectual", "baixa_visao", "surdez", "outro"]),
});

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ erro: "Faça login para gerar provas." }, { status: 401 });

  const body = BodySchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ erro: "Dados inválidos: " + body.error.issues.map((i) => i.message).join("; ") }, { status: 400 });

  const { materiaId, ano, topicos, conteudoLivre, estrutura, acessibilidade } = body.data;
  // lookup em MATERIAS (conteudos.ts) em vez de mapa hardcoded — fonte única de verdade
  const materiaNome = MATERIAS.find((m) => m.id === materiaId)?.nome ?? materiaId;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const emit = (tipo: string, dados: object) => controller.enqueue(encoder.encode(`data: ${JSON.stringify({ tipo, ...dados })}\n\n`));
      try {
        emit("inicio", { total: topicos.length });
        const todasQuestoes: Questao[] = [];
        const gabarito: Gabarito = { objetivas: {}, discursivas: {} };
        const acessInstrucao = promptAcessibilidade(acessibilidade);

        for (let i = 0; i < topicos.length; i++) {
          const topico = topicos[i];
          emit("topico", { atual: i + 1, total: topicos.length, topico });
          const { questoes, gabarito: gab } = await gerarBlocoPorTopico({
            materia: materiaNome,
            ano,
            topico: conteudoLivre ? `${topico} (contexto extra: ${conteudoLivre.slice(0, 400)})` : topico,
            dificuldade: estrutura.dificuldade,
            imagens: estrutura.imagens,
            acessibilidade: acessInstrucao,
            qtdObjetivas: estrutura.objetivas,
            qtdDiscursivas: estrutura.discursivas,
          });
          todasQuestoes.push(...questoes);
          Object.assign(gabarito.objetivas, gab.objetivas);
          Object.assign(gabarito.discursivas, gab.discursivas);
        }

        // Filtro de imagens por allowlist
        const ALLOW = ["wikimedia.org", "wikipedia.org", ".gov.br"];
        for (const q of todasQuestoes) {
          if (q.imagem && !ALLOW.some((d) => q.imagem!.includes(d))) q.imagem = null;
        }

        const cabecalho: Cabecalho = { escola: "", disciplina: materiaNome, ano, data: new Date().toLocaleDateString("pt-BR"), aluno: "", turma: "", nota: "" };
        const prova: ProvaCompleta = {
          id: "", titulo: `Prova de ${materiaNome} — ${ano}`, materia: materiaNome, ano,
          dificuldade: estrutura.dificuldade, acessibilidade,
          cabecalho, questoes: todasQuestoes, gabarito,
          criadaEm: new Date().toISOString(),
        };
        const provaId = await salvarProva(user.id, prova);
        emit("pronto", { provaId });
        controller.close();
      } catch (e) {
        emit("erro", { mensagem: e instanceof Error ? e.message : "Erro ao gerar a prova." });
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" } });
}
