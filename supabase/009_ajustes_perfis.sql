-- Ajustes dos perfis (aplicado no Supabase em 2026-12-29)

-- 1) caixa do dia da loja: total e formas de pagamento de hoje (horário de Recife), sem custo nem lucro
create or replace function public.caixa_hoje() returns jsonb
language plpgsql stable security definer set search_path = public as
$$
declare tot numeric := 0; n int := 0; fm jsonb := '{}'::jsonb; r record; br numeric; f text; v numeric;
begin
  if not public.is_staff() then raise exception 'sem_acesso'; end if;
  for r in
    select body from public.docs
     where col = 'vend'
       and (to_timestamp(((body->>'t')::numeric) / 1000) at time zone 'America/Recife')::date
           = (now() at time zone 'America/Recife')::date
  loop
    select coalesce(sum(coalesce(nullif(i->>'peca','')::numeric,0) + coalesce(nullif(i->>'mo','')::numeric,0)),0)
      into br from jsonb_array_elements(coalesce(r.body->'itens','[]'::jsonb)) i;
    tot := tot + br - least(coalesce(nullif(r.body->>'desc','')::numeric,0), br);
    n := n + 1;
    for f, v in select coalesce(p->>'f','Outro'), coalesce(nullif(p->>'v','')::numeric,0)
                  from jsonb_array_elements(case when jsonb_typeof(r.body->'pag')='array' then r.body->'pag' else '[]'::jsonb end) p loop
      fm := fm || jsonb_build_object(f, coalesce((fm->>f)::numeric,0) + v);
    end loop;
  end loop;
  return jsonb_build_object('total', round(tot,2), 'n', n, 'formas', fm);
end $$;

-- 2) aprovar pedido: grava as mudanças e marca o pedido numa só operação
create or replace function public.aplicar_pedido(p_id bigint, p_puts jsonb, p_dels jsonb)
returns void language plpgsql security definer set search_path = public as
$$
declare st text; nm text; x jsonb;
begin
  if not public.is_admin() then raise exception 'precisa_admin'; end if;
  if jsonb_typeof(coalesce(p_puts,'[]'::jsonb)) <> 'array' or jsonb_typeof(coalesce(p_dels,'[]'::jsonb)) <> 'array' then raise exception 'dados_invalidos'; end if;
  if jsonb_array_length(coalesce(p_puts,'[]'::jsonb)) + jsonb_array_length(coalesce(p_dels,'[]'::jsonb)) > 500 then raise exception 'muitas_mudancas'; end if;
  select status into st from public.pedidos where id = p_id for update;
  if st is null then raise exception 'pedido_nao_existe'; end if;
  if st <> 'pendente' then raise exception 'pedido_ja_decidido'; end if;
  for x in select value from jsonb_array_elements(coalesce(p_puts,'[]'::jsonb)) loop
    if coalesce(x->>'col','') = '' or coalesce(x->>'id','') = '' or jsonb_typeof(x->'body') <> 'object' then raise exception 'dados_invalidos'; end if;
    insert into public.docs(col, id, body, created_by, updated_by, updated_at)
    values (x->>'col', x->>'id', x->'body', auth.uid(), auth.uid(), now())
    on conflict (col, id) do update set body = excluded.body, updated_by = auth.uid(), updated_at = now();
  end loop;
  for x in select value from jsonb_array_elements(coalesce(p_dels,'[]'::jsonb)) loop
    delete from public.docs where col = x->>'col' and id = x->>'id';
  end loop;
  select nome into nm from public.profiles where id = auth.uid();
  update public.pedidos set status = 'aprovado', decided_by = auth.uid(), decided_nome = nm, decided_at = now() where id = p_id;
end $$;

-- recusar também não decide um pedido já decidido
create or replace function public.decidir_pedido(p_id bigint, p_aprovar boolean)
returns void language plpgsql security definer set search_path = public as
$$
declare nm text; st text;
begin
  if not public.is_admin() then raise exception 'precisa_admin'; end if;
  select status into st from public.pedidos where id = p_id for update;
  if st is null then raise exception 'pedido_nao_existe'; end if;
  if st <> 'pendente' then raise exception 'pedido_ja_decidido'; end if;
  select nome into nm from public.profiles where id = auth.uid();
  update public.pedidos
     set status = case when p_aprovar then 'aprovado' else 'recusado' end,
         decided_by = auth.uid(), decided_nome = nm, decided_at = now()
   where id = p_id;
end $$;

-- 3) limite da equipe: até 2 admins e até 3 vendedores
create or replace function public.set_role(p_id uuid, p_role text, p_nome text default null)
returns void language plpgsql security definer set search_path = public as
$$
begin
  if not public.is_admin() then raise exception 'precisa_admin'; end if;
  if p_role not in ('admin','vendedor','pendente','bloqueado') then raise exception 'perfil_invalido'; end if;
  if p_id = auth.uid() and p_role <> 'admin' then raise exception 'nao_pode_tirar_seu_admin'; end if;
  perform pg_advisory_xact_lock(4243);
  if p_role = 'admin' and (select count(*) from public.profiles where role = 'admin' and id <> p_id) >= 2 then raise exception 'limite_admins'; end if;
  if p_role = 'vendedor' and (select count(*) from public.profiles where role = 'vendedor' and id <> p_id) >= 3 then raise exception 'limite_vendedores'; end if;
  update public.profiles set role = p_role, nome = coalesce(nullif(trim(p_nome),''), nome) where id = p_id;
end $$;

revoke all on function public.caixa_hoje() from public, anon;
revoke all on function public.aplicar_pedido(bigint,jsonb,jsonb) from public, anon;
revoke all on function public.decidir_pedido(bigint,boolean) from public, anon;
revoke all on function public.set_role(uuid,text,text) from public, anon;
grant execute on function public.caixa_hoje() to authenticated;
grant execute on function public.aplicar_pedido(bigint,jsonb,jsonb) to authenticated;
grant execute on function public.decidir_pedido(bigint,boolean) to authenticated;
grant execute on function public.set_role(uuid,text,text) to authenticated;
