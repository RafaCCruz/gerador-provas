import { NextResponse } from "next/server";
import { z } from "zod";
import { gerarBlocoPorTopico } from "@/lib/ia/generate";
import { salvarProva } from "@/lib/prova/db";
import { getUser } from "@/lib/supabase/server";
import { promptAcessibilidade } from "@/lib/prova/acessibilidade";
import { MATERIAS } from "@/lib/prova/conteudos";
import type { Cabecalho, Gabarito, ProvaCompleta, Questao } from "@/lib/prova/tipos";

export const runtime = "nodejs";
// teto real do Vercel Hobby é 60s; acima disso o host mata a função sem evento `erro`.
// Para gerações >60s, upgrade Pro (aceita 120+). Ver relatório.
export const maxDuration = 60;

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

const ALLOW_DOMINIOS = ["wikimedia.org", "wikipedia.org", "gov.br"];

function imagemPermitida(url: string | null): string | null {
  if (!url) return null;
  try {
    const { hostname } = new URL(url);
    return ALLOW_DOMINIOS.some((d) => hostname === d || hostname.endsWith("." + d)) ? url : null;
  } catch {
    return null; // URL inválida
  }
}

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ erro: "Faça login para gerar provas." }, { status: 401 });

  const body = BodySchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ erro: "Dados inválidos: " + body.error.issues.map((i) => i.message).join("; ") }, { status: 400 });

  const { materiaId, ano, topicos, conteudoLivre, estrutura, acessibilidade } = body.data;
  if (!MATERIAS.some((m) => m.id === materiaId)) {
    return NextResponse.json({ erro: `Matéria desconhecida: ${materiaId}` }, { status: 400 });
  }
  // lookup em MATERIAS (conteudos.ts) em vez de mapa hardcoded — fonte única de verdade
  const materiaNome = MATERIAS.find((m) => m.id === materiaId)?.nome ?? materiaId;

  const encoder = new TextEncoder();
  const signal = req.signal;
  const stream = new ReadableStream({
    async start(controller) {
      const emit = (tipo: string, dados: object) => {
        if (signal.aborted) throw new Error("cliente desconectou");
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ tipo, ...dados })}\n\n`));
      };
      try {
        emit("inicio", { total: topicos.length });
        const todasQuestoes: Questao[] = [];
        const gabarito: Gabarito = { objetivas: {}, discursivas: {} };
        const acessInstrucao = promptAcessibilidade(acessibilidade);

        for (let i = 0; i < topicos.length; i++) {
          if (signal.aborted) break;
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

        // Filtro de imagens por allowlist (hostname, não substring)
        for (const q of todasQuestoes) q.imagem = imagemPermitida(q.imagem);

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
        if (!signal.aborted) {
          console.error("Erro em POST /api/generate:", e);
          emit("erro", { mensagem: "Não foi possível gerar a prova. Tente novamente em instantes." });
        }
        try { controller.close(); } catch { /* stream já cancelado pelo cliente */ }
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" } });
}
