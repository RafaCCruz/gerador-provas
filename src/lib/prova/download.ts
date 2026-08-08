import "server-only";
import type { ProvaCompleta } from "@/lib/prova/tipos";
import type { ImagemBaixada } from "./imagem";
import { montarDocx } from "./builder-docx";
import { montarPdf } from "./builder-pdf";
import { nomeArquivo } from "./format";

// Allowlist por hostname exato (mesmo padrão da Task 7) — nunca `includes` (substring).
const ALLOW_DOMINIOS = ["wikimedia.org", "wikipedia.org", "gov.br"];

const MIME_POR_EXTENSAO: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
};

/** Máximo de bytes de imagem baixada (3MB). */
const TAMANHO_MAX = 3_000_000;

export async function baixarImagem(url: string): Promise<ImagemBaixada | null> {
  let hostname: string;
  try {
    hostname = new URL(url).hostname;
  } catch {
    return null; // URL inválida
  }
  if (!ALLOW_DOMINIOS.some((d) => hostname === d || hostname.endsWith("." + d))) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length > TAMANHO_MAX) return null;
    const header = res.headers.get("content-type") ?? "";
    const mimetype = mimetypeValido(header) ? header.split(";")[0]!.trim() : (mimetypePorExtensao(url) ?? null);
    if (!mimetype) return null;
    return { buffer, mimetype };
  } catch {
    return null;
  }
}

/** Mime do fetch é confiável só para image/* (evita text/html disfarçado). */
function mimetypeValido(header: string): boolean {
  return header.startsWith("image/") && header !== "image/svg+xml" && header !== "image/svg";
}

function mimetypePorExtensao(url: string): string | null {
  const ext = url.toLowerCase().match(/\.([a-z0-9]+)(?:[?#].*)?$/)?.[1];
  return ext ? (MIME_POR_EXTENSAO[ext] ?? null) : null;
}

export async function gerarArquivo(prova: ProvaCompleta, formato: "pdf" | "docx"): Promise<{ buffer: Buffer; nome: string }> {
  const imagens: Record<string, ImagemBaixada> = {};
  await Promise.all(
    prova.questoes.map(async (q) => {
      if (!q.imagem) return;
      const img = await baixarImagem(q.imagem);
      if (img) imagens[q.id] = img;
    })
  );
  const buffer = formato === "pdf" ? await montarPdf(prova, imagens) : await montarDocx(prova, imagens);
  return { buffer, nome: nomeArquivo(prova.materia, prova.ano, formato) };
}
