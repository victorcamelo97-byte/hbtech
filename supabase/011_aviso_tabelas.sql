-- Aviso das tabelas de atacado com o app fechado (notificação no celular)
-- O banco confere a cada minuto os horários de envio (emp.envio.horas, horário de Recife).
-- Se um horário passou há até 30 min, o envio não foi marcado e há aparelhos com aviso ligado,
-- chama a função "aviso-tabelas", que manda a notificação. Um aviso por horário por dia.

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- aparelhos com aviso ligado (ninguém lê pela API)
create table if not exists public.push_inscricoes (
  endpoint text primary key,
  uid uuid not null references auth.users(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  aparelho text not null default '',
  criado_em timestamptz not null default now(),
  falhas int not null default 0
);
alter table public.push_inscricoes enable row level security;
revoke all on public.push_inscricoes from anon, authenticated;

-- avisos já mandados (um por horário por dia)
create table if not exists public.push_avisos (
  dia date not null,
  slot text not null,
  enviado_em timestamptz not null default now(),
  n int not null default 0,
  primary key (dia, slot)
);
alter table public.push_avisos enable row level security;
revoke all on public.push_avisos from anon, authenticated;

-- senha interna entre o banco e a função (gerada aqui, ninguém lê pela API)
insert into public.segredos(nome, valor) values ('aviso_token', encode(gen_random_bytes(24), 'hex'))
on conflict (nome) do nothing;

create or replace function public.push_inscrever(p_endpoint text, p_p256dh text, p_auth text, p_aparelho text default '')
returns void language plpgsql security definer set search_path = public as
$$
begin
  if not public.is_staff() then raise exception 'sem_acesso'; end if;
  if coalesce(p_endpoint,'') !~ '^https://' or length(p_endpoint) > 1000
     or length(coalesce(p_p256dh,'')) not between 40 and 200
     or length(coalesce(p_auth,'')) not between 10 and 100 then
    raise exception 'dados_invalidos';
  end if;
  insert into public.push_inscricoes(endpoint, uid, p256dh, auth, aparelho)
  values (p_endpoint, auth.uid(), p_p256dh, p_auth, left(coalesce(p_aparelho,''), 40))
  on conflict (endpoint) do update set uid = auth.uid(), p256dh = excluded.p256dh, auth = excluded.auth,
    aparelho = excluded.aparelho, falhas = 0;
  -- no máximo 5 aparelhos por pessoa: tira os mais antigos
  delete from public.push_inscricoes where endpoint in (
    select endpoint from public.push_inscricoes where uid = auth.uid() order by criado_em desc offset 5);
end $$;

create or replace function public.push_remover(p_endpoint text)
returns void language plpgsql security definer set search_path = public as
$$
begin
  delete from public.push_inscricoes where endpoint = p_endpoint and uid = auth.uid();
end $$;

revoke all on function public.push_inscrever(text, text, text, text) from public, anon;
revoke all on function public.push_remover(text) from public, anon;
grant execute on function public.push_inscrever(text, text, text, text) to authenticated;
grant execute on function public.push_remover(text) to authenticated;

create or replace function public.aviso_tabelas_tick()
returns void language plpgsql security definer set search_path = public as
$$
declare
  v_agora timestamp := now() at time zone 'America/Recife';
  v_dia date := v_agora::date;
  v_hm text := to_char(v_agora, 'HH24:MI');
  v_ini text := to_char(v_agora - interval '30 minutes', 'HH24:MI');
  v_h text;
  v_tok text;
begin
  if not exists (select 1 from public.push_inscricoes) then return; end if;
  select valor into v_tok from public.segredos where nome = 'aviso_token';
  if v_tok is null then return; end if;
  for v_h in
    select jsonb_array_elements_text(case when jsonb_typeof(body->'envio'->'horas') = 'array' then body->'envio'->'horas' else '[]'::jsonb end)
      from public.docs where col = 'emp' and id = 'emp'
  loop
    if v_h !~ '^\d\d:\d\d$' then continue; end if;
    if v_h > v_hm then continue; end if;                       -- ainda não chegou
    if v_ini <= v_hm and v_h <= v_ini then continue; end if;   -- passou há mais de 30 min
    if exists (select 1 from public.docs where col = 'envio' and body->>'dia' = v_dia::text and body->>'slot' = v_h) then continue; end if;
    insert into public.push_avisos(dia, slot) values (v_dia, v_h) on conflict do nothing;
    if not found then continue; end if;
    perform net.http_post(
      url := 'https://sbgrstbmqefevhpkpnpp.supabase.co/functions/v1/aviso-tabelas',
      body := jsonb_build_object('modo', 'aviso', 'dia', v_dia::text, 'slot', v_h),
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-aviso', v_tok),
      timeout_milliseconds := 15000);
  end loop;
end $$;
revoke all on function public.aviso_tabelas_tick() from public, anon, authenticated;

select cron.schedule('aviso-tabelas', '* * * * *', 'select public.aviso_tabelas_tick()');
