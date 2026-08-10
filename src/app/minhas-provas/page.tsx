import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { listarProvas } from "@/lib/prova/db";
import { ExcluirBotao } from "@/components/ExcluirBotao";

export default async function MinhasProvasPage() {
  const user = await getUser();
  if (!user) redirect("/login"); // defesa em profundidade; middleware já protege

  const provas = await listarProvas(user.id);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-6 text-2xl font-bold">Minhas provas</h1>

      {provas.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-slate-500">Você ainda não gerou nenhuma prova.</p>
          <div className="mt-4">
            <Link href="/gerar" className="inline-block rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
              Gerar minha primeira prova
            </Link>
          </div>
        </div>
      ) : (
        <ul className="space-y-3">
          {provas.map((p) => (
            <li key={p.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div>
                <p className="font-medium text-slate-900">{p.titulo}</p>
                <p className="text-sm text-slate-500">
                  {p.materia} — {p.ano} • {new Date(p.criadaEm).toLocaleDateString("pt-BR")}
                </p>
              </div>
              <div className="flex gap-2">
                <Link href={`/prova/${p.id}`} className="rounded-lg bg-brand px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-dark">
                  Abrir
                </Link>
                <ExcluirBotao provaId={p.id} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
