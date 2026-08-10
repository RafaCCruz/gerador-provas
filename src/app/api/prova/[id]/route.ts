import { NextResponse } from "next/server";
import { z } from "zod";
import { buscarProva } from "@/lib/prova/db";
import { getUser } from "@/lib/supabase/server";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  if (!z.string().uuid().safeParse(params.id).success) {
    return NextResponse.json({ erro: "ID de prova inválido." }, { status: 400 });
  }

  const user = await getUser();
  if (!user) return NextResponse.json({ erro: "Faça login." }, { status: 401 });

  const prova = await buscarProva(user.id, params.id);
  if (!prova) return NextResponse.json({ erro: "Prova não encontrada." }, { status: 404 });

  return NextResponse.json(prova);
}
