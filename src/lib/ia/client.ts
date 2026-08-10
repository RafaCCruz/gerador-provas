import "server-only";
import OpenAI from "openai";

let cached: OpenAI | null = null;

export function iaClient(): OpenAI {
  if (cached) return cached;
  const baseURL = process.env.AI_BASE_URL;
  const apiKey = process.env.AI_API_KEY;
  if (!baseURL || !apiKey) {
    throw new Error("Configuração da IA ausente. Defina AI_BASE_URL e AI_API_KEY no .env");
  }
  cached = new OpenAI({ baseURL, apiKey });
  return cached;
}

export function modeloAtivo(): string {
  return process.env.AI_MODEL || "meta-llama/llama-3.3-70b-instruct:free";
}
