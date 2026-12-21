-- Chave da AwesomeAPI guardada no banco (só o admin grava; ninguém lê pelo app).
-- A função "cotacao" (Edge Function) lê a chave com a service role e busca a cotação.
create table if not exists public.segredos (nome text primary key, valor text not null, updated_at timestamptz not null default now());
alter table public.segredos enable row level security;
revoke all on public.segredos from anon, authenticated;
-- funções: set_segredo(p_nome, p_valor) [admin] e tem_segredo(p_nome) [equipe] — ver migração "segredos_chave_api".
