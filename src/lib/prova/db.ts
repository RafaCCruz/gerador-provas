import "server-only";
import { getServerSupabase } from "@/lib/supabase/server";
import type { Cabecalho, Gabarito, ProvaCompleta, Questao, QuestaoDiscursiva, QuestaoObjetiva } from "./tipos";

function rowToProvaCompleta(row: any, questoes: any[], gab: any): ProvaCompleta {
  const qs: Questao[] = questoes
    .sort((a, b) => a.ordem - b.ordem)
    .map((r) =>
      r.tipo === "objetiva"
        ? { id: r.id, tipo: "objetiva" as const, topico: r.topico, enunciado: r.enunciado, alternativas: r.alternativas, correta: r.correta, imagem: r.imagem }
        : { id: r.id, tipo: "discursiva" as const, topico: r.topico, enunciado: r.enunciado, imagem: r.imagem, respostaEsperada: (gab?.conteudo?.discursivas?.[r.id] ?? "") as string }
    );
  const gabarito: Gabarito = gab?.conteudo ?? { objetivas: {}, discursivas: {} };
  return {
    id: row.id,
    titulo: row.titulo,
    materia: row.materia,
    ano: row.ano,
    dificuldade: row.dificuldade,
    acessibilidade: row.acessibilidade,
    cabecalho: (row.cabecalho ?? {}) as Cabecalho,
    questoes: qs,
    gabarito,
    criadaEm: row.criada_em,
  };
}

export async function salvarProva(userId: string, dados: ProvaCompleta): Promise<string> {
  const supabase = await getServerSupabase();
  const { data: pRow, error: pErr } = await supabase
    .from("provas")
    .insert({ user_id: userId, titulo: dados.titulo, materia: dados.materia, ano: dados.ano, dificuldade: dados.dificuldade, acessibilidade: dados.acessibilidade, cabecalho: dados.cabecalho })
    .select("id")
    .single();
  if (pErr || !pRow) throw new Error(`Falha ao salvar prova: ${pErr?.message}`);
  const provaId = pRow.id;

  const linhasQuestoes = dados.questoes.map((q, i) => ({
    id: q.id, // preserva o id do cliente, casando com as chaves do gabarito
    prova_id: provaId,
    tipo: q.tipo,
    topico: q.topico,
    enunciado: q.enunciado,
    alternativas: q.tipo === "objetiva" ? q.alternativas : [],
    correta: q.tipo === "objetiva" ? q.correta : null,
    imagem: q.imagem,
    ordem: i,
  }));
  const { error: qErr } = await supabase.from("prova_questoes").insert(linhasQuestoes);
  if (qErr) throw new Error(`Falha ao salvar questões: ${qErr.message}`);

  const { error: gErr } = await supabase.from("gabarito").insert({ prova_id: provaId, conteudo: dados.gabarito });
  if (gErr) throw new Error(`Falha ao salvar gabarito: ${gErr.message}`);
  return provaId;
}

export async function buscarProva(userId: string, provaId: string): Promise<ProvaCompleta | null> {
  const supabase = await getServerSupabase();
  const { data: pRow } = await supabase.from("provas").select("*").eq("id", provaId).eq("user_id", userId).single();
  if (!pRow) return null;
  const { data: qRows } = await supabase.from("prova_questoes").select("*").eq("prova_id", provaId);
  const { data: gRow } = await supabase.from("gabarito").select("conteudo").eq("prova_id", provaId).single();
  return rowToProvaCompleta(pRow, qRows ?? [], gRow ?? null);
}

export async function listarProvas(userId: string): Promise<{ id: string; titulo: string; materia: string; ano: string; criadaEm: string }[]> {
  const supabase = await getServerSupabase();
  const { data } = await supabase.from("provas").select("id, titulo, materia, ano, criada_em").eq("user_id", userId).order("criada_em", { ascending: false });
  return (data ?? []).map((r) => ({ id: r.id, titulo: r.titulo, materia: r.materia, ano: r.ano, criadaEm: r.criada_em }));
}

export async function substituirQuestao(userId: string, provaId: string, questaoId: string, nova: Questao): Promise<void> {
  const supabase = await getServerSupabase();
  const { data: pRow } = await supabase.from("provas").select("id").eq("id", provaId).eq("user_id", userId).single();
  if (!pRow) throw new Error("Prova não encontrada.");
  const { error: delErr } = await supabase.from("prova_questoes").delete().eq("id", questaoId).eq("prova_id", provaId);
  if (delErr) throw new Error(`Falha ao remover questão: ${delErr.message}`);
  const { error: insErr } = await supabase
    .from("prova_questoes")
    .insert({ id: nova.id, prova_id: provaId, tipo: nova.tipo, topico: nova.topico, enunciado: nova.enunciado, alternativas: nova.tipo === "objetiva" ? (nova as QuestaoObjetiva).alternativas : [], correta: nova.tipo === "objetiva" ? (nova as QuestaoObjetiva).correta : null, imagem: nova.imagem, ordem: 0 });
  if (insErr) throw new Error(`Falha ao inserir nova questão: ${insErr.message}`);
  const { data: gAtual } = await supabase.from("gabarito").select("conteudo").eq("prova_id", provaId).single();
  const conteudo = (gAtual?.conteudo ?? { objetivas: {}, discursivas: {} });
  if (nova.tipo === "objetiva") {
    const letra = ["A", "B", "C", "D", "E", "F"][(nova as QuestaoObjetiva).correta] ?? "A";
    const { error: gErr } = await supabase.from("gabarito").update({ conteudo: { objetivas: { ...(conteudo.objetivas ?? {}), [nova.id]: letra }, discursivas: conteudo.discursivas ?? {} } }).eq("prova_id", provaId);
    if (gErr) throw new Error(`Falha ao atualizar gabarito: ${gErr.message}`);
  } else {
    // troca de discursiva: remover chave antiga + gravar nova resposta
    const disc = { ...(conteudo.discursivas ?? {}) };
    delete disc[questaoId]; // se nova.id === questaoId, é inócuo; evita chave órfã se um dia diferirem
    disc[nova.id] = (nova as QuestaoDiscursiva).respostaEsperada;
    const { error: gErr } = await supabase.from("gabarito").update({ conteudo: { objetivas: conteudo.objetivas ?? {}, discursivas: disc } }).eq("prova_id", provaId);
    if (gErr) throw new Error(`Falha ao atualizar gabarito: ${gErr.message}`);
  }
}

export async function apagarProva(userId: string, provaId: string): Promise<void> {
  const supabase = await getServerSupabase();
  await supabase.from("provas").delete().eq("id", provaId).eq("user_id", userId);
}
