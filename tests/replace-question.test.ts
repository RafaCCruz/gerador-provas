import { describe, expect, it, vi, beforeEach } from "vitest";
import type { User } from "@supabase/supabase-js";
import type { ProvaCompleta } from "@/lib/prova/tipos";
import { ErroGeracao } from "@/lib/ia/parse";

const { getUser, buscarProva, substituirQuestao, gerarBlocoPorTopico } = vi.hoisted(() => ({
  getUser: vi.fn(),
  buscarProva: vi.fn(),
  substituirQuestao: vi.fn(),
  gerarBlocoPorTopico: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({ getUser }));
vi.mock("@/lib/prova/db", () => ({ buscarProva, substituirQuestao }));
vi.mock("@/lib/ia/generate", () => ({ gerarBlocoPorTopico }));

const { POST } = await import("@/app/api/replace-question/route");

const UUID_PROVA = "11111111-1111-4111-8111-111111111111";
const UUID_QUESTAO = "22222222-2222-4222-8222-222222222222";

function req(): Request {
  return new Request("http://local/api/replace-question", {
    method: "POST",
    body: JSON.stringify({ provaId: UUID_PROVA, questaoId: UUID_QUESTAO }),
  });
}

function provaComObjetiva(): ProvaCompleta {
  return {
    id: "prova-1",
    titulo: "T",
    materia: "Matemática",
    ano: "7º ano",
    dificuldade: "facil",
    acessibilidade: "nenhum",
    cabecalho: { escola: "", disciplina: "", ano: "", data: "", aluno: "", turma: "", nota: "" },
    questoes: [{ id: UUID_QUESTAO, tipo: "objetiva", topico: "Frações", enunciado: "E", alternativas: ["a", "b"], correta: 0, imagem: "http://legado/img.png" }],
    gabarito: { objetivas: {}, discursivas: {} },
    criadaEm: "",
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getUser).mockResolvedValue({ id: "user-1" } as User);
  vi.mocked(buscarProva).mockResolvedValue(provaComObjetiva());
});

describe("POST /api/replace-question — erros de IA", () => {
  it("retorna 502 com mensagem amigável quando a IA não gera nenhuma questão", async () => {
    vi.mocked(gerarBlocoPorTopico).mockResolvedValue({ questoes: [], gabarito: { objetivas: {}, discursivas: {} } });

    const resp = await POST(req());

    expect(resp.status).toBe(502);
    const corpo = (await resp.json()) as { erro: string };
    expect(corpo.erro).toBe("Não foi possível trocar a questão. Tente novamente em instantes.");
  });

  it("retorna 502 com mensagem amigável em ErroGeracao, sem vazar detalhe", async () => {
    vi.mocked(gerarBlocoPorTopico).mockRejectedValue(new ErroGeracao("detalhe interno XYZ"));

    const resp = await POST(req());

    expect(resp.status).toBe(502);
    const corpo = (await resp.json()) as { erro: string };
    expect(corpo.erro).toBe("Não foi possível trocar a questão. Tente novamente em instantes.");
    expect(JSON.stringify(corpo)).not.toContain("XYZ");
  });
});

describe("POST /api/replace-question — troca bem-sucedida", () => {
  it("preserva id/tópico/imagem originais e devolve fragmento de gabarito", async () => {
    vi.mocked(gerarBlocoPorTopico).mockResolvedValue({
      questoes: [{ id: "nova-id", tipo: "objetiva", topico: "Outro", enunciado: "N", alternativas: ["a", "b", "c"], correta: 2, imagem: "http://nova/img.png" }],
      gabarito: { objetivas: { "nova-id": "C" }, discursivas: {} },
    });
    vi.mocked(substituirQuestao).mockResolvedValue(undefined);

    const resp = await POST(req());

    expect(resp.status).toBe(200);
    const corpo = (await resp.json()) as { questao: { id: string; topico: string; tipo: string; correta: number; imagem: string | null }; gabarito: { objetivas: Record<string, string>; discursivas: Record<string, string> } };
    expect(corpo.questao.id).toBe(UUID_QUESTAO);
    expect(corpo.questao.topico).toBe("Frações");
    expect(corpo.questao.correta).toBe(2);
    expect(corpo.questao.imagem).toBe("http://legado/img.png");
    expect(corpo.gabarito).toEqual({ objetivas: { [UUID_QUESTAO]: "C" } });
    expect(substituirQuestao).toHaveBeenCalledTimes(1);
  });
});
