import { randomUUID } from "crypto";
import { iaClient, modeloAtivo } from "./client";
import { ErroGeracao, extrairJson, validarGeracao } from "./parse";
import { montarPromptGeracao, type ParamsPrompt } from "./prompt";
import type { Gabarito, Questao, QuestaoObjetiva } from "@/lib/prova/tipos";

const LETRAS = ["A", "B", "C", "D", "E", "F"];

export async function gerarBlocoPorTopico(p: ParamsPrompt): Promise<{ questoes: Questao[]; gabarito: Gabarito }> {
  const prompt = montarPromptGeracao(p);
  let lastErr: unknown = null;
  for (let tentativa = 0; tentativa < 2; tentativa++) {
    try {
      const resp = await iaClient().chat.completions.create({
        model: modeloAtivo(),
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        // suportado pelo gemini via túnel; alguns provedores ignoram, então o
        // extrairJson robusto é a defesa final
        response_format: { type: "json_object" } as never,
      });
      const texto = resp.choices[0]?.message?.content ?? "";
      const dados = extrairJson(texto);
      if (!Array.isArray(dados)) throw new ErroGeracao("A IA não retornou um array de questões.");
      const questoes = dados.map((d) => validarGeracao(d));
      const gabarito: Gabarito = { objetivas: {}, discursivas: {} };
      const comId = questoes.map((q) => {
        const id = randomUUID();
        if (q.tipo === "objetiva") {
          gabarito.objetivas[id] = LETRAS[q.correta] ?? "A";
        } else {
          gabarito.discursivas[id] = q.respostaEsperada;
        }
        return { ...q, id };
      });
      return { questoes: comId, gabarito };
    } catch (e) {
      lastErr = e;
      if (e instanceof ErroGeracao) continue; // retry em JSON malformado
      throw e; // erro de rede/API: não retry aqui
    }
  }
  throw lastErr;
}
