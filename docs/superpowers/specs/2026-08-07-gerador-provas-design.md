# Design — Gerador de Provas Escolares

Data: 2026-08-07
Status: Aprovado pelo usuário

## Visão geral

Site web para professores gerarem provas escolares com IA. O professor informa matéria, ano de ensino, conteúdo, número de questões objetivas e discursivas, dificuldade, se quer imagens e — opcionalmente — o tipo de deficiência para adequação. O sistema gera a prova via IA (JSON estruturado), permite trocar questões individualmente e oferece download em PDF e Word (.docx) com cabeçalho completo.

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend + backend | Next.js 14 (App Router) |
| Deploy | Vercel |
| Banco + auth | Supabase (PostgreSQL + Auth + Row Level Security) |
| IA | 9router (agregador, endpoint compatível com SDK OpenAI), modelos gratuitos, configurável por env |
| PDF | pdf-lib |
| Word (.docx) | lib `docx` |
| Validação | Zod |

## Arquitetura

App único em Next.js implantado na Vercel. Supabase para autenticação e banco. A IA é chamada apenas no servidor (API routes), nunca no cliente.

```
Next.js (Vercel)
├── /                     → landing page
├── /login /cadastro       → auth Supabase
├── /gerar                → wizard de criação de prova (logado)
├── /prova/[id]           → pré-visualização + troca de questões + download
├── /minhas-provas        → histórico
├── /api/auth/...         → callbacks Supabase
├── /api/generate         → POST: gera prova (JSON estruturado)
├── /api/replace-question → POST: troca 1 questão no mesmo tópico
└── /api/prova/[id]/download?format=pdf|docx → monta arquivo
```

**Fluxo principal:** professor logado → preenche wizard → `POST /api/generate` → IA retorna JSON estruturado → valida com Zod → salva no Supabase (tabela `provas` + `prova_questoes` + `gabarito`) → redireciona para `/prova/[id]` → vê prévia, troca questões, baixa PDF/docx.

## Configuração da IA (env)

| Variável | Exemplo |
|---|---|
| `AI_BASE_URL` | `https://9router.api/...` |
| `AI_API_KEY` | chave do 9router |
| `AI_MODEL` | modelo gratuito padrão (ex: `meta-llama/llama-3.3-70b-instruct:free`) |

Modelo trocável por env sem recompilar. A IA nunca recebe acesso ao banco; só o prompt.

## Wizard de criação

Barra de progresso, um passo por tela:

- **Passo 1 — Matéria e ano:** matéria (11+: Português, Matemática, História, Geografia, Ciências, Biologia, Química, Física, Artes, Educação Física, Inglês, Filosofia, Sociologia) + ano (1º fundamental ao 3º médio).
- **Passo 2 — Conteúdo:** tópicos prontos por matéria/ano (seleção múltipla) + campo de texto livre opcional.
- **Passo 3 — Estrutura:** nº questões objetivas, nº discursivas, dificuldade (fácil/média/difícil), imagens (sim/não).
- **Passo 4 — Acessibilidade:** "Prova padrão" ou menu de deficiência (deficiência intelectual/adequação, baixa visão, surdez, outros). Cada tipo ajusta fonte/espaçamento/formato e instruções no prompt.

Limites validados no servidor (Zod): 1–30 questões objetivas, 0–20 discursivas, conteúdo com tamanho máximo definido.

## Geração via IA (JSON estruturado)

`POST /api/generate` monta prompt rigoroso pedindo JSON exato:

```json
{
  "cabecalho": { "escola": "___", "disciplina": "Matemática", "ano": "7º ano", "data": "___", "aluno": "____", "turma": "____", "nota": "____" },
  "objetivas": [ { "enunciado": "...", "alternativas": ["A", "B", "C", "D"], "correta": 2, "imagem": null } ],
  "discursivas": [ { "enunciado": "...", "imagem": null, "resposta_esperada": "..." } ]
}
```

- **Imagens:** IA pode incluir `imagem: URL` da web. O servidor baixa e **embute** a imagem no PDF/docx. URLs só de domínios permitidos (allowlist) para evitar imagem externa maliciosa.
- **Validação:** JSON parseado e validado com Zod. Se inválido, re-tenta o prompt (1–2 retries). Se falhar, erro amigável sem estado quebrado.
- **Acessibilidade:** tipo escolhido entra no prompt ("enunciados curtos, linguagem simples, alternativas com opções explícitas") + ajustes de layout no arquivo.
- **Streaming de status:** a geração pode demorar 20–60s com modelo gratuito; a tela mostra status ("Gerando questões...") e oferece cancelar, sem bloquear.

## Pré-visualização + troca de questões

- `/prova/[id]` renderiza a prova com cabeçalho.
- Cada questão tem botão **"Trocar questão"** → `POST /api/replace-question` → IA regera no **mesmo tópico/dificuldade** → substitui na prévia e no JSON salvo no banco.
- Download: **"Baixar PDF"** e **"Baixar Word"** → `GET /api/prova/[id]/download?format=...`.

## Arquivos PDF + Word

- **.docx** via lib `docx` — arquivo verdadeiro, editável no Word, com cabeçalho completo (escola, disciplina, ano, aluno, turma, nota), questões numeradas, alternativas A–D, espaço para discursiva.
- **PDF** via `pdf-lib` — mesmo layout, sem dependências pesadas (sem LibreOffice/Puppeteer).
- Acessibilidade aplicada na montagem: fonte, tamanho, espaçamento.
- Nomes: `Prova_<Disciplina>_<Ano>_<data>.pdf` / `.docx`.

## Banco (Supabase)

| Tabela | Campos principais |
|---|---|
| `profiles` | id (FK auth), nome, escola, criado_em |
| `provas` | id, user_id, titulo, disciplina, ano, conteudo, dificuldade, acessibilidade, estrutura, data_criacao |
| `prova_questoes` | id, prova_id (FK), tipo (objetiva/discursiva), enunciado, alternativas (jsonb), correta, imagem_url, ordem |
| `gabarito` | id, prova_id (FK), conteudo (jsonb: respostas + resposta_esperada) |

Row Level Security: usuário só lê/edita as próprias provas. Chave da IA nunca vai ao cliente.

## Design visual

- Tailwind CSS, tema educativo claro (roxo/índigo + laranja de acento), cartões, gradientes suaves, ícones Lucide.
- Wizard passo a passo com barra de progresso e animações suaves (framer-motion).
- Mobile-first, contraste AA, tipografia limpa.
- Landing page com preview e CTA de cadastro.

## Erros e limites

- Erro de geração IA → mensagem amigável, botão "Tentar novamente", sem estado quebrado.
- Timeout → streaming evita; se exceder, aviso claro.
- Validação de entrada no servidor (Zod): limites de nº de questões, tamanho de conteúdo.
- Segurança: chave da IA só no servidor (env), RLS no Supabase, sem `dangerouslySetInnerHTML`.

## Testes

- Validação do JSON da IA (Zod): caso de falha + retry.
- Montagem de PDF/docx: teste que gera arquivo e confere integridade básica.
- Fluxo de troca de questão.
- RLS: usuário A não acessa prova de B.
