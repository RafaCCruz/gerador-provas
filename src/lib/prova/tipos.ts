export type Materia = { id: string; nome: string };
export type Dificuldade = "facil" | "media" | "dificil";
export type TipoDeficiencia = "nenhum" | "intelectual" | "baixa_visao" | "surdez" | "outro";

export type EstruturaProva = {
  objetivas: number;
  discursivas: number;
  dificuldade: Dificuldade;
  imagens: boolean;
};

export type ConfigGeracao = {
  materiaId: string;
  materiaNome: string;
  ano: string;
  topicos: string[];
  conteudoLivre: string;
  estrutura: EstruturaProva;
  acessibilidade: TipoDeficiencia;
};

export type QuestaoObjetiva = {
  id: string;
  tipo: "objetiva";
  topico: string;
  enunciado: string;
  alternativas: string[];
  correta: number;
  imagem: string | null;
};

export type QuestaoDiscursiva = {
  id: string;
  tipo: "discursiva";
  topico: string;
  enunciado: string;
  imagem: string | null;
  respostaEsperada: string;
};

export type Questao = QuestaoObjetiva | QuestaoDiscursiva;

export type Gabarito = {
  objetivas: Record<string, string>; // questionId -> letra (A, B, C, D)
  discursivas: Record<string, string>; // questionId -> resposta esperada
};

export type Cabecalho = {
  escola: string;
  disciplina: string;
  ano: string;
  data: string;
  aluno: string;
  turma: string;
  nota: string;
};

export type ProvaCompleta = {
  id: string;
  titulo: string;
  materia: string;
  ano: string;
  dificuldade: Dificuldade;
  acessibilidade: TipoDeficiencia;
  cabecalho: Cabecalho;
  questoes: Questao[];
  gabarito: Gabarito;
  criadaEm: string;
};
