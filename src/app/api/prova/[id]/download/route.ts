import { NextResponse } from "next/server";
import { buscarProva } from "@/lib/prova/db";
import { getUser } from "@/lib/supabase/server";
import { gerarArquivo } from "@/lib/prova/download";
import type { Cabecalho } from "@/lib/prova/tipos";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_CAMPO = 60;

function sanitizarCampo(s: string): string {
  return s.slice(0, MAX_CAMPO);
}

const CONTENT_TYPE = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
} as const;

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ erro: "Faça login para baixar." }, { status: 401 });

  const prova = await buscarProva(user.id, params.id);
  if (!prova) return NextResponse.json({ erro: "Prova não encontrada." }, { status: 404 });

  const url = new URL(req.url);
  const formato = url.searchParams.get("format") === "docx" ? "docx" : "pdf";
  const escola = sanitizarCampo(url.searchParams.get("escola") ?? "");
  const aluno = sanitizarCampo(url.searchParams.get("aluno") ?? "");
  const turma = sanitizarCampo(url.searchParams.get("turma") ?? "");
  const nota = sanitizarCampo(url.searchParams.get("nota") ?? "");
  const data = sanitizarCampo(url.searchParams.get("data") ?? "");

  const cabecalho: Cabecalho = { ...prova.cabecalho, escola, aluno, turma, nota, data: data || prova.cabecalho.data };

  const { buffer, nome } = await gerarArquivo({ ...prova, cabecalho }, formato);
  return new Response(new Uint8Array(buffer), {
    headers: { "Content-Type": CONTENT_TYPE[formato], "Content-Disposition": `attachment; filename="${nome}"` },
  });
}
