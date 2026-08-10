# Gerador de Provas Escolares

Gera provas escolares completas (objetivas e dissertativas) com IA, com cabeçalho personalizável, download em PDF/Word, e streaming de status da geração em tempo real.

**Stack:** Next.js 14 (App Router) · React 18 · TypeScript · Supabase (auth + Postgres + RLS) · OpenAI SDK (via 9router) · Tailwind CSS · Vitest · pdf-lib / docx

## Requisitos

- Node.js 18+
- Conta no [Supabase](https://supabase.com) (para banco + auth)
- Chave de API do [9router](https://9router.com) (ou OpenRouter — endpoint compatível com OpenAI SDK)

## Setup local

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Copie o arquivo de exemplo e preencha com suas credenciais:

   ```bash
   cp .env.example .env.local
   ```

3. Aplique o schema no Supabase: abra o **SQL Editor** do seu projeto e execute o conteúdo de `supabase/schema.sql` (cria as tabelas e as políticas de RLS).

4. Rode em desenvolvimento:

   ```bash
   npm run dev
   ```

   Abra [http://localhost:3000](http://localhost:3000).

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Sim | URL do projeto Supabase (aba Settings → API). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sim | Chave pública (anon) do Supabase — usada no cliente e no server. |
| `SUPABASE_SERVICE_ROLE_KEY` | Deploy | Chave `service_role` — contorna RLS para operações administrativas. Usada apenas se ativadas; não é importada em nenhuma rota neste app. |
| `AI_BASE_URL` | Sim | Endpoint base compatível com OpenAI SDK. Padrão: `https://9router.api/v1` (ou `https://openrouter.ai/api/v1`). |
| `AI_API_KEY` | Sim | Chave de API do 9router / OpenRouter. |
| `AI_MODEL` | Não | Modelo usado para geração. Padrão: `meta-llama/llama-3.3-70b-instruct:free`. |

> **Importante:** `.env.local` é ignorado pelo git — nunca commite chaves reais. Mantenha apenas placeholders no repositório.

## Modelos gratuitos

O modelo padrão (`meta-llama/llama-3.3-70b-instruct:free`) é gratuito no 9router. Para usar outro modelo, mude `AI_MODEL` no `.env.local` (por exemplo: `deepseek/deepseek-chat`, `meta-llama/llama-3.1-8b-instruct:free`). Não é preciso alterar código.

## Testes

```bash
npm test
```

## Deploy na Vercel

1. Importe o repositório em [vercel.com](https://vercel.com).
2. No dashboard do projeto, em **Settings → Environment Variables**, adicione as 6 variáveis da tabela acima com os valores reais.
3. Faça o deploy. O build e o runtime leem as variáveis do dashboard — nenhuma chave fica no repositório.
