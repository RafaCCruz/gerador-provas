import type { ConfigGeracao } from "./tipos";

export type ProgressoGeracao =
  | { tipo: "inicio"; total: number }
  | { tipo: "topico"; atual: number; total: number; topico: string }
  | { tipo: "pronto"; provaId: string }
  | { tipo: "erro"; mensagem: string };

export async function gerarProvaStreaming(config: ConfigGeracao, onProgresso: (p: ProgressoGeracao) => void): Promise<string> {
  // STUB — Task 13 implementa o POST /api/generate com leitura do SSE
  void config;
  void onProgresso;
  throw new Error("gerarProvaStreaming: implementação na Task 13");
}
