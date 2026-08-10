import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { layoutAcessibilidade } from "@/lib/prova/acessibilidade";
import type { ProvaCompleta, QuestaoObjetiva } from "@/lib/prova/tipos";
import type { ImagemBaixada } from "./imagem";

/** Largura máxima da imagem no pdf, em pontos (aspecto proporcional). */
const IMG_MAX_WIDTH = 300;
/** Altura máxima da imagem no pdf, em pontos. */
const IMG_MAX_HEIGHT = 200;

export async function montarPdf(prova: ProvaCompleta, imagens: Record<string, ImagemBaixada>): Promise<Buffer> {
  const lay = layoutAcessibilidade(prova.acessibilidade);
  const doc = await PDFDocument.create();
  let page = doc.addPage([595, 842]); // A4
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  let y = 800;
  const margin = 50;

  const addText = (texto: string, opts: { bold?: boolean; size?: number } = {}) => {
    const size = opts.size ?? lay.tamanho;
    if (y < size) {
      page = doc.addPage([595, 842]);
      y = 800;
    }
    page.drawText(texto, { x: margin, y, size, font: opts.bold ? fontBold : font, color: rgb(0, 0, 0) });
    y -= size;
  };

  const addImagem = async (img: ImagemBaixada): Promise<void> => {
    let nat: { width: number; height: number } | undefined;
    let embutida;
    if (img.mimetype === "image/png") {
      embutida = await doc.embedPng(img.buffer);
      nat = { width: embutida.width, height: embutida.height };
    } else if (img.mimetype === "image/jpeg") {
      embutida = await doc.embedJpg(img.buffer);
      nat = { width: embutida.width, height: embutida.height };
    } else {
      return; // gif/webp/svg não suportados no pdf — ignora
    }
    const { width, height } = redimensionar(nat);
    if (y < height + 20) {
      page = doc.addPage([595, 842]);
      y = 800;
    }
    page.drawImage(embutida, { x: margin, y: y - height, width, height });
    y -= height + 12;
  };

  addText(prova.cabecalho.escola || "Escola: ______________", { bold: true });
  addText(`${prova.cabecalho.disciplina} — ${prova.cabecalho.ano}`, { bold: true });
  addText(`Data: ${prova.cabecalho.data}   Aluno: ${prova.cabecalho.aluno}   Turma: ${prova.cabecalho.turma}   Nota: ${prova.cabecalho.nota}`);
  y -= 12;

  let idx = 0;
  for (const q of prova.questoes) {
    idx += 1;
    addText(`${idx}) ${q.enunciado}`);
    const img = imagens[q.id];
    if (img) {
      await addImagem(img);
    }
    if (q.tipo === "objetiva") {
      (q as QuestaoObjetiva).alternativas.forEach((alt, i) => {
        const letra = String.fromCharCode(65 + i);
        addText(`   ${letra}) ${alt}`);
      });
    } else {
      y -= 30; // espaço para discursiva
    }
  }

  return Buffer.from(await doc.save());
}

/** Escala mantendo proporção, dentro de IMG_MAX_WIDTH x IMG_MAX_HEIGHT. */
function redimensionar(nat: { width: number; height: number }): { width: number; height: number } {
  const escala = Math.min(IMG_MAX_WIDTH / nat.width, IMG_MAX_HEIGHT / nat.height, 1);
  return { width: nat.width * escala, height: nat.height * escala };
}
