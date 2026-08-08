import type { ConfigGeracao } from "./tipos";

export type ProgressoGeracao =
  | { tipo: "inicio"; total: number }
  | { tipo: "topico"; atual: number; total: number; topico: string }
  | { tipo: "pronto"; provaId: string }
  | { tipo: "erro"; mensagem: string };

export type StreamHandle = { promise: Promise<string>; abort: () => void };

export function gerarProvaStreaming(config: ConfigGeracao, onProgresso: (p: ProgressoGeracao) => void): StreamHandle {
  const controller = new AbortController();

  const promise = (async () => {
    let res: Response;
    try {
      res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
        signal: controller.signal,
      });
    } catch (e) {
      if (controller.signal.aborted) throw new DOMException("Cancelado pelo usuário.", "AbortError");
      throw e;
    }
    if (!res.ok || !res.body) {
      const erro = (await res.json().catch(() => ({}))) as { erro?: string };
      throw new Error(erro.erro ?? "Falha ao gerar a prova.");
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let provaId: string | null = null;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const eventos = buffer.split("\n\n");
        buffer = eventos.pop() ?? "";
        for (const evt of eventos) {
          const linha = evt.split("\n").find((l) => l.startsWith("data: "));
          if (!linha) continue;
          let dados: unknown;
          try {
            dados = JSON.parse(linha.slice(6));
          } catch {
            continue; // payload parcial/malformado — pula o evento, não derruba o fluxo
          }
          const p = dados as ProgressoGeracao;
          onProgresso(p);
          if (p.tipo === "pronto") provaId = p.provaId;
          else if (p.tipo === "erro") throw new Error(p.mensagem);
        }
      }
    } finally {
      reader.cancel().catch(() => {});
    }
    if (!provaId) throw new Error("A geração terminou sem sucesso. Tente novamente.");
    return provaId;
  })();

  return { promise, abort: () => controller.abort() };
}
