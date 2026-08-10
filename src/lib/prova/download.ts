import "server-only";
import type { ProvaCompleta } from "@/lib/prova/tipos";
import type { ImagemBaixada } from "./imagem";
import { montarDocx } from "./builder-docx";
import { montarPdf } from "./builder-pdf";
import { nomeArquivo } from "./format";
import { isIP } from "node:net";

// Allowlist por hostname exato (mesmo padrão da Task 7) — nunca `includes` (substring).
const ALLOW_DOMINIOS = ["wikimedia.org", "wikipedia.org", "gov.br"];

// Ranges IPV4 reservados/privados que nunca devem ser fetcheados (SSRF).
const RANGES_IPV4: Array<[number, number]> = [
  [0x00000000, 0x00ffffff], // 0.0.0.0/8
  [0x0a000000, 0x0affffff], // 10.0.0.0/8
  [0x64400000, 0x647fffff], // 100.64.0.0/10 (CGNAT)
  [0x7f000000, 0x7fffffff], // 127.0.0.0/8 (loopback)
  [0xa9fe0000, 0xa9feffff], // 169.254.0.0/16 (link-local, inclui 169.254.169.254 metadata)
  [0xac100000, 0xac1fffff], // 172.16.0.0/12
  [0xc0a80000, 0xc0a8ffff], // 192.168.0.0/16
];

const MIME_POR_EXTENSAO: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
};

/** Máximo de bytes de imagem baixada (3MB). */
const TAMANHO_MAX = 3_000_000;

/** Número máximo de redirects manuais seguidos. */
const MAX_REDIRECTS = 2;

/** true se hostname não está na allowlist nem em rede privada/reservada (SSRF). */
export function hostnameImagemPermitida(hostname: string): boolean {
  if (!ALLOW_DOMINIOS.some((d) => hostname === d || hostname.endsWith("." + d))) return false;
  const ip = isIP(hostname);
  if (ip === 0) return true; // domínio: allowlist basta
  if (ip === 4) return !ipv4EmRange(hostname);
  return !ipv6Reservado(hostname);
}

function ipv4EmRange(hostname: string): boolean {
  const [a, b, c, d] = hostname.split(".").map(Number) as [number, number, number, number];
  const n = ((a << 24) | (b << 16) | (c << 8) | d) >>> 0;
  return RANGES_IPV4.some(([lo, hi]) => n >= lo && n <= hi);
}

function ipv6Reservado(hostname: string): boolean {
  const lo = hostname.toLowerCase();
  if (lo === "::1") return true; // loopback
  // IPv6 mapeado (::ffff:a.b.c.d ou ::ffff:xxxx:xxxx): revalida o IPv4 embutido.
  if (lo.startsWith("::ffff:")) {
    const tail = lo.slice("::ffff:".length);
    const dot = tail.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
    if (dot) return ipv4EmRange([dot[1]!, dot[2]!, dot[3]!, dot[4]!].join("."));
    const hex = tail.replace(":", "");
    if (/^[0-9a-f]{8}$/.test(hex)) {
      const bytes = [0, 2, 4, 6].map((i) => parseInt(hex.slice(i, i + 2), 16));
      return ipv4EmRange(bytes.join("."));
    }
    return true; // ::ffff: sem IPv4 claro → rejeita por segurança
  }
  // fe80::/10 (link-local) e fc00::/7 (unique-local) — não roteáveis globalmente.
  return /^f[ec]/.test(lo);
}

function validarUrl(url: string): URL | null {
  try {
    const u = new URL(url);
    if (!hostnameImagemPermitida(u.hostname)) return null;
    return u;
  } catch {
    return null;
  }
}

export async function baixarImagem(url: string): Promise<ImagemBaixada | null> {
  let atual = validarUrl(url);
  if (!atual) return null;
  const origem = atual.origin;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const res = await fetch(atual, { redirect: "manual", signal: AbortSignal.timeout(5000) }).catch(() => null);
    if (!res) return null;
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) return null;
      const prox = validarUrl(new URL(loc, origem).href);
      if (!prox) return null;
      atual = prox;
      continue;
    }
    if (!res.ok) return null;
    const ab = await res.arrayBuffer().catch(() => null);
    if (!ab) return null;
    const buffer = Buffer.from(ab);
    if (buffer.length > TAMANHO_MAX) return null;
    const header = res.headers.get("content-type") ?? "";
    const mimetype = mimetypeValido(header) ? header.split(";")[0]!.trim() : (mimetypePorExtensao(atual.href) ?? null);
    if (!mimetype) return null;
    return { buffer, mimetype };
  }
  return null;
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
