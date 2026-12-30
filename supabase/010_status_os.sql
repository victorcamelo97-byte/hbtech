-- Status da OS por link (aplicado no Supabase em 2026-12-30)
-- Cada OS guarda um código aleatório em body->>'tok' (20 letras e números, gerado no app).
-- os_status(p_token) é a única porta pública (anônima): devolve só o andamento daquela OS.
-- Nunca devolve senha, IMEI, fotos, testes, telefone, observações, custo ou outras OS.
-- O link para de funcionar 30 dias depois da entrega; trocar o código no app desliga o antigo.

create index if not exists docs_os_tok on public.docs ((body->>'tok')) where col = 'os';

create or replace function public.os_status(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public'
as $$
declare b jsonb; up timestamptz; ent timestamptz; h jsonb; e jsonb; dias text;
begin
  if p_token is null or p_token !~ '^[A-Za-z0-9]{20,40}$' then
    return jsonb_build_object('ok', false);
  end if;
  select body, updated_at into b, up from public.docs
   where col = 'os' and body->>'tok' = p_token limit 1;
  if b is null then return jsonb_build_object('ok', false); end if;

  h := coalesce((select jsonb_object_agg(k, v) from jsonb_each(case when jsonb_typeof(b->'hist') = 'object' then b->'hist' else '{}'::jsonb end) as x(k, v)
         where k in ('Recebido','Em análise','Em reparo','Pronto','Entregue') and jsonb_typeof(v) = 'string'), '{}'::jsonb);

  if b->>'status' = 'Entregue' then
    begin ent := (h->>'Entregue')::timestamptz; exception when others then ent := null; end;
    if coalesce(ent, up) < now() - interval '30 days' then
      return jsonb_build_object('ok', false, 'expirado', true);
    end if;
  end if;

  select jsonb_build_object('nome', body->>'nome', 'tel', body->>'tel') into e from public.docs where col = 'emp' limit 1;
  select body->>'d' into dias from public.docs where col = 'cfg' limit 1;

  return jsonb_build_object(
    'ok', true,
    'num', b->'num',
    'nome', split_part(btrim(coalesce(b->>'cliente', '')), ' ', 1),
    'aparelho', b->>'aparelho',
    'mem', b->>'mem',
    'cor', b->>'cor',
    'servico', b->>'servico',
    'status', b->>'status',
    'data', b->>'data',
    'hist', h,
    'prev', b->>'prev',
    'valor', case when jsonb_typeof(b->'valor') = 'number' then b->'valor' else '0'::jsonb end,
    'sinal', case when jsonb_typeof(b->'sinal') = 'number' then b->'sinal' else '0'::jsonb end,
    'pago', (b->>'status' = 'Entregue' and coalesce(b->>'vid', '') <> ''),
    'garantia', coalesce(dias, '90'),
    'emp', coalesce(e, '{}'::jsonb)
  );
end $$;

revoke all on function public.os_status(text) from public;
grant execute on function public.os_status(text) to anon, authenticated;
