import { NextResponse } from "next/server";
import { z } from "zod";
import { gerarBlocoPorTopico } from "@/lib/ia/generate";
import { buscarProva, substituirQuestao } from "@/lib/prova/db";
import { getUser } from "@/lib/supabase/server";
import { promptAcessibilidade } from "@/lib/prova/acessibilidade";
import type { Questao } from "@/lib/prova/tipos";

export const runtime = "nodejs";
export const maxDuration = 60;

const LETRAS = ["A", "B", "C", "D", "E", "F"];

const BodySchema = z.object({
  provaId: z.string().uuid(),
  questaoId: z.string().uuid(),
  conteudoLivre: z.string().max(2000).optional(),
});

const MSG_ERRO = "Não foi possível trocar a questão. Tente novamente em instantes.";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ erro: "Faça login para trocar questões." }, { status: 401 });

  const body = BodySchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ erro: "Dados inválidos." }, { status: 400 });

  const prova = await buscarProva(user.id, body.data.provaId);
  if (!prova) return NextResponse.json({ erro: "Prova não encontrada." }, { status: 404 });
  const original = prova.questoes.find((q) => q.id === body.data.questaoId);
  if (!original) return NextResponse.json({ erro: "Questão não encontrada." }, { status: 404 });

  const acessInstrucao = promptAcessibilidade(prova.acessibilidade);
  const conteudoLivre = body.data.conteudoLivre;

  let nova: Questao;
  try {
    const { questoes } = await gerarBlocoPorTopico({
      materia: prova.materia,
      ano: prova.ano,
      topico: conteudoLivre ? `${original.topico} (contexto extra: ${conteudoLivre.slice(0, 400)})` : original.topico,
      dificuldade: prova.dificuldade,
      imagens: false,
      acessibilidade: acessInstrucao,
      qtdObjetivas: original.tipo === "objetiva" ? 1 : 0,
      qtdDiscursivas: original.tipo === "discursiva" ? 1 : 0,
    });
    const primeira = questoes[0];
    if (!primeira) {
      console.error("Troca de questão: IA retornou array vazio.");
      return NextResponse.json({ erro: MSG_ERRO }, { status: 502 });
    }
    nova = primeira;
  } catch (e) {
    console.error("Erro em POST /api/replace-question:", e);
    return NextResponse.json({ erro: MSG_ERRO }, { status: 502 });
  }

  nova.id = original.id; // mantém o id para preservar referência no gabarito/ordem
  nova.topico = original.topico;
  if (nova.tipo === "objetiva") {
    nova.imagem = original.imagem; // sem novas imagens na troca
  } else {
    nova.imagem = null;
  }

  await substituirQuestao(user.id, prova.id, original.id, nova);

  const fragmentoGabarito =
    nova.tipo === "objetiva"
      ? { objetivas: { [nova.id]: LETRAS[nova.correta] ?? "A" } }
      : { discursivas: { [nova.id]: nova.respostaEsperada } };

  return NextResponse.json({ questao: nova, gabarito: fragmentoGabarito });
}
