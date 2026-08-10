import type { Materia } from "./tipos";

export const MATERIAS: Materia[] = [
  { id: "portugues", nome: "Português" },
  { id: "matematica", nome: "Matemática" },
  { id: "historia", nome: "História" },
  { id: "geografia", nome: "Geografia" },
  { id: "ciencias", nome: "Ciências" },
  { id: "biologia", nome: "Biologia" },
  { id: "quimica", nome: "Química" },
  { id: "fisica", nome: "Física" },
  { id: "artes", nome: "Artes" },
  { id: "educacao-fisica", nome: "Educação Física" },
  { id: "ingles", nome: "Inglês" },
  { id: "filosofia", nome: "Filosofia" },
  { id: "sociologia", nome: "Sociologia" },
];

export const ANOS = [
  "1º ano fundamental",
  "2º ano fundamental",
  "3º ano fundamental",
  "4º ano fundamental",
  "5º ano fundamental",
  "6º ano fundamental",
  "7º ano fundamental",
  "8º ano fundamental",
  "9º ano fundamental",
  "1º ano ensino médio",
  "2º ano ensino médio",
  "3º ano ensino médio",
];

const TOPICOS: Record<string, string[]> = {
  portugues: ["Interpretação de texto", "Classes gramaticais", "Concordância verbal e nominal", "Figuras de linguagem", "Produção de texto", "Literatura brasileira"],
  matematica: ["Números e operações", "Frações", "Geometria plana", "Equações", "Porcentagem", "Proporcionalidade", "Funções", "Estatística básica"],
  historia: ["Brasil colônia", "Brasil império", "República velha", "Era Vargas", "Ditadura militar", "Revolução Francesa", "Guerra Mundial"],
  geografia: ["Cartografia", "Clima e vegetação", "Relevo", "População brasileira", "Urbanização", "Globalização", "Questão ambiental"],
  ciencias: ["Corpo humano", "Cadeia alimentar", "Água e ciclo hidrológico", "Energia", "Solo", "Reprodução"],
  biologia: ["Citologia", "Genética", "Ecologia", "Evolução", "Fisiologia humana", "Botânica", "Zoologia"],
  quimica: ["Modelo atômico", "Tabela periódica", "Ligações químicas", "Reações químicas", "Cálculo estequiométrico", "Química orgânica"],
  fisica: ["Cinemática", "Leis de Newton", "Energia e trabalho", "Termodinâmica", "Eletricidade", "Óptica"],
  artes: ["Artes visuais", "História da arte", "Música", "Teatro", "Arte indígena e afro-brasileira"],
  "educacao-fisica": ["Esportes coletivos", "Atletismo", "Ginástica", "Saúde e corpo", "Jogos populares"],
  ingles: ["Simple present", "Simple past", "Present continuous", "Vocabulary", "Reading comprehension", "Plural and articles"],
  filosofia: ["O que é filosofia", "Ética", "Lógica", "Sócrates, Platão e Aristóteles", "Filosofia moderna", "Filosofia contemporânea"],
  sociologia: ["Cultura e sociedade", "Socialização", "Classes sociais", "Trabalho", "Movimentos sociais", "Cidadania"],
};

export function topicosDaMateria(materiaId: string): string[] {
  return TOPICOS[materiaId] ?? [];
}
