import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-20">
      <section className="text-center">
        <span className="mb-4 inline-block rounded-full bg-indigo-100 px-4 py-1 text-sm font-semibold text-brand">Feito para professores</span>
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold text-slate-900 sm:text-5xl">
          Gere provas escolares com IA em minutos
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          Escolha a matéria, o ano e o conteúdo. A IA monta as questões, você troca o que não gostar e baixa em PDF ou Word.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link href="/cadastro" className="rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark">Começar agora</Link>
          <Link href="/login" className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50">Entrar</Link>
        </div>
      </section>

      <section className="mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { t: "1. Matéria e ano", d: "Português, Matemática, História e mais, do fundamental ao médio." },
          { t: "2. Conteúdo", d: "Escolha tópicos prontos ou escreva o conteúdo da sua aula." },
          { t: "3. Geração", d: "Objetivas, discursivas, dificuldade e imagens. Tudo com IA." },
          { t: "4. Download", d: "PDF e Word com cabeçalho, acessível e pronta para imprimir." },
        ].map((c) => (
          <div key={c.t} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-semibold text-slate-900">{c.t}</h3>
            <p className="mt-2 text-sm text-slate-600">{c.d}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
