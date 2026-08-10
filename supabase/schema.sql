-- Executar no SQL Editor do Supabase.

create extension if not exists "pgcrypto";

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null default '',
  escola text not null default '',
  criado_em timestamptz not null default now()
);

create table public.provas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  titulo text not null,
  materia text not null,
  ano text not null,
  dificuldade text not null default 'media',
  acessibilidade text not null default 'nenhum',
  cabecalho jsonb not null default '{}'::jsonb,
  criada_em timestamptz not null default now()
);

create table public.prova_questoes (
  id uuid primary key default gen_random_uuid(),
  prova_id uuid not null references public.provas(id) on delete cascade,
  tipo text not null check (tipo in ('objetiva','discursiva')),
  topico text not null default '',
  enunciado text not null,
  alternativas jsonb not null default '[]'::jsonb,
  correta int,
  imagem text,
  ordem int not null default 0
);

create table public.gabarito (
  id uuid primary key default gen_random_uuid(),
  prova_id uuid not null references public.provas(id) on delete cascade,
  conteudo jsonb not null default '{}'::jsonb
);

alter table public.provas enable row level security;
alter table public.prova_questoes enable row level security;
alter table public.gabarito enable row level security;
alter table public.profiles enable row level security;

create policy "profiles select own" on public.profiles for select using (auth.uid() = id);
create policy "profiles insert own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles update own" on public.profiles for update using (auth.uid() = id);

create policy "provas select own" on public.provas for select using (auth.uid() = user_id);
create policy "provas insert own" on public.provas for insert with check (auth.uid() = user_id);
create policy "provas update own" on public.provas for update using (auth.uid() = user_id);
create policy "provas delete own" on public.provas for delete using (auth.uid() = user_id);

create policy "questoes select own" on public.prova_questoes for select using (
  auth.uid() = (select user_id from public.provas where id = prova_id)
);
create policy "questoes insert own" on public.prova_questoes for insert with check (
  auth.uid() = (select user_id from public.provas where id = prova_id)
);
create policy "questoes delete own" on public.prova_questoes for delete using (
  auth.uid() = (select user_id from public.provas where id = prova_id)
);

create policy "gabarito select own" on public.gabarito for select using (
  auth.uid() = (select user_id from public.provas where id = prova_id)
);
create policy "gabarito insert own" on public.gabarito for insert with check (
  auth.uid() = (select user_id from public.provas where id = prova_id)
);
create policy "gabarito update own" on public.gabarito for update using (
  auth.uid() = (select user_id from public.provas where id = prova_id)
);

create index if not exists idx_provas_user on public.provas(user_id, criada_em desc);
