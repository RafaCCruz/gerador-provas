"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { MATERIAS, ANOS } from "@/lib/prova/conteudos";
import type { ConfigGeracao, EstruturaProva, TipoDeficiencia } from "@/lib/prova/tipos";
import { gerarProvaStreaming, type StreamHandle } from "@/lib/prova/gerar-stream";
import { StepMateriaAno } from "./StepMateriaAno";
import { StepConteudo } from "./StepConteudo";
import { StepEstrutura } from "./StepEstrutura";
import { StepAcessibilidade } from "./StepAcessibilidade";
import { ProgressBar } from "./ProgressBar";
import { GeneratingScreen } from "./GeneratingScreen";

const PASSOS = ["Matéria e ano", "Conteúdo", "Estrutura", "Acessibilidade"];

export function AppShell() {
  const [passo, setPasso] = useState(0);
  const [materiaId, setMateriaId] = useState("");
  const [ano, setAno] = useState("");
  const [topicos, setTopicos] = useState<string[]>([]);
  const [conteudoLivre, setConteudoLivre] = useState("");
  const [estrutura, setEstrutura] = useState<EstruturaProva>({ objetivas: 5, discursivas: 2, dificuldade: "media", imagens: false });
  const [acessibilidade, setAcessibilidade] = useState<TipoDeficiencia>("nenhum");
  const [gerando, setGerando] = useState(false);
  const [status, setStatus] = useState<string>();
  const [erro, setErro] = useState<string | null>(null);
  const streamRef = useRef<StreamHandle | null>(null);
  const router = useRouter();

  const materia = MATERIAS.find((m) => m.id === materiaId);

  const passoValido = () => {
    if (passo === 0) return !!materiaId && !!ano;
    if (passo === 1) return topicos.length > 0;
    if (passo === 2) return estrutura.objetivas >= 1 && estrutura.objetivas <= 30 && estrutura.discursivas >= 0 && estrutura.discursivas <= 20 && Number.isInteger(estrutura.objetivas) && Number.isInteger(estrutura.discursivas);
    return true;
  };

  const config: ConfigGeracao = useMemo(() => ({
    materiaId,
    materiaNome: materia?.nome ?? "",
    ano,
    topicos,
    conteudoLivre,
    estrutura,
    acessibilidade,
  }), [materiaId, materia, ano, topicos, conteudoLivre, estrutura, acessibilidade]);

  async function finalizar() {
    setGerando(true);
    setErro(null);
    setStatus(undefined);
    try {
      const handle = gerarProvaStreaming(config, (p) => {
        if (p.tipo === "inicio") setStatus(`Gerando ${p.total} questões...`);
        else if (p.tipo === "topico") setStatus(`Gerando questões de ${p.topico}...`);
        else if (p.tipo === "pronto") setStatus("Prova pronta!");
      });
      streamRef.current = handle;
      const provaId = await handle.promise;
      router.push(`/prova/${provaId}`);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return; // cancelado pelo usuário — tela já voltou ao formulário
      setErro(e instanceof Error ? e.message : "Erro ao gerar a prova.");
      setGerando(false);
    } finally {
      streamRef.current = null;
    }
  }

  if (gerando) {
    return (
      <GeneratingScreen
        status={status}
        onCancel={() => {
          streamRef.current?.abort();
          streamRef.current = null;
          setGerando(false);
          setStatus(undefined);
        }}
      />
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <ProgressBar atual={passo + 1} total={PASSOS.length} />
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {erro ? (
          <div className="space-y-4 py-6 text-center">
            <p className="text-sm font-medium text-red-600">{erro}</p>
            <Button onClick={finalizar}>Tentar novamente</Button>
            <div>
              <Button variant="ghost" onClick={() => setErro(null)}>Voltar ao formulário</Button>
            </div>
          </div>
        ) : passo === 0 ? (
          <StepMateriaAno valor={{ materiaId, ano }} onChange={({ materiaId: mId, ano: a }) => { setMateriaId(mId); setAno(a); if (mId !== materiaId) setTopicos([]); }} />
        ) : passo === 1 ? (
          <StepConteudo materiaId={materiaId} topicos={topicos} conteudoLivre={conteudoLivre} onChange={(t, c) => { setTopicos(t); setConteudoLivre(c); }} />
        ) : passo === 2 ? (
          <StepEstrutura estrutura={estrutura} onChange={setEstrutura} />
        ) : (
          <StepAcessibilidade valor={acessibilidade} onChange={setAcessibilidade} />
        )}
      </div>
      {!erro && (
        <div className="mt-6 flex justify-between">
          <Button variant="secondary" onClick={() => setPasso((p) => Math.max(0, p - 1))} disabled={passo === 0}>Voltar</Button>
          {passo < PASSOS.length - 1 ? (
            <Button onClick={() => { if (passoValido()) setPasso((p) => p + 1); }} disabled={!passoValido()}>Avançar</Button>
          ) : (
            <Button onClick={finalizar}>Gerar prova</Button>
          )}
        </div>
      )}
    </main>
  );
}
