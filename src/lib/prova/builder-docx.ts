import { Document, ImageRun, Packer, Paragraph, TextRun } from "docx";
import { layoutAcessibilidade } from "@/lib/prova/acessibilidade";
import type { ProvaCompleta, QuestaoObjetiva } from "@/lib/prova/tipos";
import type { ImagemBaixada } from "./imagem";

/** Largura máxima da imagem no docx, em pixels (aspecto proporcional). */
const IMG_MAX_WIDTH = 360;
/** Altura máxima da imagem no docx, em pixels. */
const IMG_MAX_HEIGHT = 300;

export async function montarDocx(prova: ProvaCompleta, imagens: Record<string, ImagemBaixada>): Promise<Buffer> {
  const lay = layoutAcessibilidade(prova.acessibilidade);
  const children: Paragraph[] = [];

  children.push(new Paragraph({ children: [new TextRun({ text: prova.cabecalho.escola || "Escola: ______________", font: lay.fonte, size: Math.round(lay.tamanho * 2) })] }));
  children.push(new Paragraph({ children: [new TextRun({ text: `${prova.cabecalho.disciplina} — ${prova.cabecalho.ano}`, font: lay.fonte, size: Math.round(lay.tamanho * 2), bold: true })] }));
  children.push(new Paragraph({ children: [new TextRun({ text: `Data: ${prova.cabecalho.data}     Aluno: ${prova.cabecalho.aluno}     Turma: ${prova.cabecalho.turma}     Nota: ${prova.cabecalho.nota}`, font: lay.fonte, size: Math.round(lay.tamanho * 2) })] }));
  children.push(new Paragraph({ text: "", spacing: { after: 200 } }));

  prova.questoes.forEach((q, idx) => {
    const num = idx + 1;
    children.push(new Paragraph({ children: [new TextRun({ text: `${num}) ${q.enunciado}`, font: lay.fonte, size: Math.round(lay.tamanho * 2) })], spacing: { line: Math.round(240 * lay.espacamento) } }));
    const img = imagens[q.id];
    if (img) {
      const par = paragraphImagem(img);
      if (par) children.push(par);
    }
    if (q.tipo === "objetiva") {
      (q as QuestaoObjetiva).alternativas.forEach((alt, i) => {
        const letra = String.fromCharCode(65 + i);
        children.push(new Paragraph({ children: [new TextRun({ text: `   ${letra}) ${alt}`, font: lay.fonte, size: Math.round(lay.tamanho * 2) })] }));
      });
    } else {
      children.push(new Paragraph({ text: "", spacing: { before: 100, after: 300 } }));
      children.push(new Paragraph({ children: [new TextRun({ text: "Resposta: ________________________________________________", font: lay.fonte, size: Math.round(lay.tamanho * 2) })] }));
    }
  });

  const doc = new Document({ sections: [{ properties: {}, children }] });
  return Buffer.from(await Packer.toBuffer(doc));
}

/** `null` para mimetype não embutível no docx (webp/svg) — a questão segue sem imagem. */
function paragraphImagem(img: ImagemBaixada): Paragraph | null {
  const tipo = img.mimetype === "image/jpeg" ? "jpg" : img.mimetype === "image/gif" ? "gif" : img.mimetype === "image/png" ? "png" : null;
  if (!tipo) return null;
  const nat = dimensoesNaturais(img);
  const { width, height } = redimensionar(nat?.width, nat?.height);
  return new Paragraph({
    children: [
      new ImageRun({ type: tipo, data: img.buffer, transformation: { width, height } }),
    ],
  });
}

/** Escala mantendo proporção, dentro de IMG_MAX_WIDTH x IMG_MAX_HEIGHT. */
function redimensionar(largura: number | undefined, altura: number | undefined): { width: number; height: number } {
  if (!largura || !altura) return { width: IMG_MAX_WIDTH, height: IMG_MAX_HEIGHT };
  const escala = Math.min(IMG_MAX_WIDTH / largura, IMG_MAX_HEIGHT / altura, 1);
  return { width: Math.round(largura * escala), height: Math.round(altura * escala) };
}

/**
 * Lê largura/altura nativas direto do cabeçalho de PNG (IHDR) ou JPEG (SOF).
 * Devolve undefined se não reconhecer — fallback para o box máximo.
 */
function dimensoesNaturais(img: ImagemBaixada): { width: number; height: number } | undefined {
  const b = img.buffer;
  if (img.mimetype === "image/png" && b.length >= 24 && b.readUInt32BE(0) === 0x89504e47) {
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  }
  if (img.mimetype === "image/jpeg" && b.length >= 4 && b[0] === 0xff && b[1] === 0xd8) {
    let off = 2;
    while (off + 9 < b.length) {
      if (b[off] !== 0xff) break;
      const marker = b[off + 1];
      if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7)) {
        off += 2;
        continue;
      }
      const len = b.readUInt16BE(off + 2);
      if (len < 2) break;
      const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isSof) {
        return { width: b.readUInt16BE(off + 7), height: b.readUInt16BE(off + 5) };
      }
      off += 2 + len;
    }
  }
  return undefined;
}
