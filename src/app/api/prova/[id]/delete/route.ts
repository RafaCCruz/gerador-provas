import { NextResponse } from "next/server";
import { z } from "zod";
import { apagarProva } from "@/lib/prova/db";
import { getUser } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  if (!z.string().uuid().safeParse(params.id).success) {
    return NextResponse.json({ erro: "ID de prova inválido." }, { status: 400 });
  }

  const user = await getUser();
  if (!user) return NextResponse.json({ erro: "Faça login." }, { status: 401 });

  await apagarProva(user.id, params.id); // idempotente: filtra por user_id, não-afeta = {ok:true}
  return NextResponse.json({ ok: true });
}
