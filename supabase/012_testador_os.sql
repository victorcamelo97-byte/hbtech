-- Testador de iPhone dentro da OS (aplicado no Supabase em 2026-12-31)
-- Cada OS pode ter um código aleatório só do teste em body->>'ttok' (20 letras e números, gerado no app).
-- É diferente do código do link de acompanhamento (tok): um não abre o outro.
-- testador_os(p_token): porta pública que diz só o nº da OS e o modelo, para o aparelho em teste conferir.
-- enviar_laudo_os(p_token, p_id, p_body): grava o laudo ligado à OS (col 'laudo', com otok, os, osid).
-- Depois que a OS vira Entregue o QR Code para de aceitar laudo. Até 10 laudos por código.
-- Nunca devolve nome, telefone, senha, IMEI, fotos ou valores.

create index if not exists docs_os_ttok on public.docs ((body->>'ttok')) where col = 'os';
create index if not exists docs_laudo_otok on public.docs ((body->>'otok')) where col = 'laudo';

create or replace function public.testador_os(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public'
as $$
declare b jsonb;
begin
  if p_token is null or p_token !~ '^[A-Za-z0-9]{20,40}$' then
    return jsonb_build_object('ok', false);
  end if;
  select body into b from public.docs where col = 'os' and body->>'ttok' = p_token limit 1;
  if b is null then
    -- OS ainda sendo aberta no balcão (não salva): o laudo fica guardado pelo código.
    return jsonb_build_object('ok', true, 'num', null);
  end if;
  if b->>'status' = 'Entregue' then
    return jsonb_build_object('ok', false, 'entregue', true);
  end if;
  return jsonb_build_object('ok', true, 'num', b->'num', 'aparelho', b->>'aparelho');
end $$;

create or replace function public.enviar_laudo_os(p_token text, p_id text, p_body jsonb)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
declare ob jsonb; v_id text;
begin
  if p_token is null or p_token !~ '^[A-Za-z0-9]{20,40}$' then raise exception 'qr_invalido'; end if;
  if p_id is null or p_id !~ '^ld[0-9A-Za-z_-]{6,40}$' then raise exception 'id_invalido'; end if;
  if length(p_body::text) > 30000 then raise exception 'laudo_grande'; end if;
  if jsonb_typeof(p_body->'itens') is distinct from 'array' then raise exception 'laudo_invalido'; end if;
  if (select count(*) from public.docs where col = 'laudo' and updated_at > now() - interval '1 hour') > 200 then raise exception 'muitos_laudos'; end if;
  if (select count(*) from public.docs where col = 'laudo' and body->>'otok' = p_token) >= 10 then raise exception 'muitos_laudos'; end if;
  select id, body into v_id, ob from public.docs where col = 'os' and body->>'ttok' = p_token limit 1;
  if ob is not null and ob->>'status' = 'Entregue' then raise exception 'qr_expirado'; end if;
  insert into public.docs(col, id, body, created_by, updated_by)
  values ('laudo', p_id,
          (p_body - 'cliente' - 'os' - 'osid' - 'otok') || jsonb_build_object(
            'id', p_id, 'otok', p_token, 'pub', true, 'cliente', '',
            'os', coalesce(ob->>'num', ''), 'osid', coalesce(v_id, '')),
          auth.uid(), auth.uid())
  on conflict (col, id) do nothing;
end $$;

revoke all on function public.testador_os(text) from public;
revoke all on function public.enviar_laudo_os(text, text, jsonb) from public;
grant execute on function public.testador_os(text) to anon, authenticated;
grant execute on function public.enviar_laudo_os(text, text, jsonb) to anon, authenticated;
