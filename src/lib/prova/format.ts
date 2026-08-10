export function sanitizarNome(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[º°]/g, "")
    .replace(/\s+/g, "_")
    .replace(/[^A-Za-z0-9_\-]/g, "")
    .replace(/_+/g, "_");
}

export function nomeArquivo(materia: string, ano: string, ext: "pdf" | "docx"): string {
  return `Prova_${sanitizarNome(materia)}_${sanitizarNome(ano)}.${ext}`;
}
