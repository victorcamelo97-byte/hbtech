-- HBTECH: perfis (admin / vendedor), dados compartilhados e pedidos de aprovação

-- ---------- perfis ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null default '',
  email text not null default '',
  role text not null default 'pendente' check (role in ('admin','vendedor','pendente','bloqueado')),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as
$$ select coalesce((select role from public.profiles where id = auth.uid()), 'nenhum') $$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select public.my_role() = 'admin' $$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as
$$ select public.my_role() in ('admin','vendedor') $$;

-- o primeiro cadastro vira admin; os demais esperam aprovação
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as
$$
declare first boolean;
begin
  perform pg_advisory_xact_lock(4242);
  select not exists(select 1 from public.profiles) into first;
  insert into public.profiles(id, nome, email, role)
  values (new.id,
          coalesce(nullif(new.raw_user_meta_data->>'nome',''), split_part(new.email,'@',1)),
          coalesce(new.email,''),
          case when first then 'admin' else 'pendente' end);
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());
-- alterações de perfil só pela função set_role (abaixo)

create or replace function public.set_role(p_id uuid, p_role text, p_nome text default null)
returns void language plpgsql security definer set search_path = public as
$$
begin
  if not public.is_admin() then raise exception 'precisa_admin'; end if;
  if p_role not in ('admin','vendedor','pendente','bloqueado') then raise exception 'perfil_invalido'; end if;
  if p_id = auth.uid() and p_role <> 'admin' then raise exception 'nao_pode_tirar_seu_admin'; end if;
  update public.profiles set role = p_role, nome = coalesce(nullif(trim(p_nome),''), nome) where id = p_id;
end $$;

-- ---------- dados do app ----------
-- docs: versão completa (só admin lê)
create table if not exists public.docs (
  col text not null,
  id text not null,
  body jsonb not null,
  created_by uuid default auth.uid(),
  updated_by uuid,
  updated_at timestamptz not null default now(),
  primary key (col, id)
);
alter table public.docs enable row level security;
alter table public.docs replica identity full;
drop policy if exists docs_admin_read on public.docs;
create policy docs_admin_read on public.docs for select to authenticated using (public.is_admin());

-- docs_pub: cópia sem custo/lucro, para o vendedor (só leitura)
create table if not exists public.docs_pub (
  col text not null,
  id text not null,
  body jsonb not null,
  created_by uuid,
  updated_at timestamptz not null default now(),
  primary key (col, id)
);
alter table public.docs_pub enable row level security;
alter table public.docs_pub replica identity full;
drop policy if exists docs_pub_read on public.docs_pub;
create policy docs_pub_read on public.docs_pub for select to authenticated
using (public.my_role() = 'vendedor' and (col <> 'vend' or created_by = auth.uid()));

-- remove custo e lucro em qualquer nível
create or replace function public.strip_priv(j jsonb) returns jsonb
language sql immutable as
$$
  select case jsonb_typeof(j)
    when 'object' then (
      select coalesce(jsonb_object_agg(k, public.strip_priv(v)), '{}'::jsonb)
      from jsonb_each(j) as e(k, v)
      where k not in ('custo','ucusto','lucro','meta'))
    when 'array' then (
      select coalesce(jsonb_agg(public.strip_priv(v) order by n), '[]'::jsonb)
      from jsonb_array_elements(j) with ordinality as a(v, n))
    else j end
$$;

create or replace function public.docs_to_pub() returns trigger
language plpgsql security definer set search_path = public as
$$
begin
  if tg_op = 'DELETE' then
    delete from public.docs_pub where col = old.col and id = old.id;
    return old;
  end if;
  insert into public.docs_pub(col, id, body, created_by, updated_at)
  values (new.col, new.id, public.strip_priv(new.body), new.created_by, now())
  on conflict (col, id) do update set body = excluded.body, created_by = excluded.created_by, updated_at = now();
  return new;
end $$;
drop trigger if exists docs_pub_sync on public.docs;
create trigger docs_pub_sync after insert or update or delete on public.docs
for each row execute function public.docs_to_pub();

-- coloca o custo dos itens vendidos pelo vendedor (ele não vê o custo)
create or replace function public.fill_custo(p_body jsonb) returns jsonb
language plpgsql stable security definer set search_path = public as
$$
declare it jsonb; out jsonb := '[]'::jsonb; c numeric; q numeric;
begin
  if jsonb_typeof(p_body->'itens') is distinct from 'array' then return p_body; end if;
  for it in select value from jsonb_array_elements(p_body->'itens') loop
    q := coalesce(nullif(it->>'q','')::numeric, 1);
    c := null;
    if nullif(it->>'aid','') is not null then
      select (body->>'custo')::numeric into c from public.docs where col='apar' and body->>'id' = it->>'aid' limit 1;
    elsif nullif(it->>'sid','') is not null then
      select (body->>'custo')::numeric into c from public.docs where col='stock' and body->>'id' = it->>'sid' limit 1;
    end if;
    if c is not null then
      it := it || jsonb_build_object('custo', c * q);
      if it ? 'unit' then it := it || jsonb_build_object('ucusto', c); end if;
    end if;
    out := out || jsonb_build_array(it);
  end loop;
  return p_body || jsonb_build_object('itens', out);
end $$;

-- gravar um documento: admin grava tudo; vendedor só o que é permitido
create or replace function public.put_doc(p_col text, p_id text, p_body jsonb)
returns void language plpgsql security definer set search_path = public as
$$
declare r text := public.my_role(); old jsonb; merged jsonb; nm text;
begin
  if r = 'admin' then
    insert into public.docs(col, id, body, created_by, updated_by, updated_at)
    values (p_col, p_id, p_body, auth.uid(), auth.uid(), now())
    on conflict (col, id) do update set body = excluded.body, updated_by = auth.uid(), updated_at = now();
    return;
  end if;
  if r <> 'vendedor' then raise exception 'sem_acesso'; end if;

  select body into old from public.docs where col = p_col and id = p_id;

  if p_col = 'vend' then
    if old is not null then raise exception 'precisa_admin'; end if;
    select nome into nm from public.profiles where id = auth.uid();
    insert into public.docs(col, id, body, created_by, updated_by)
    values (p_col, p_id, public.fill_custo(p_body) || jsonb_build_object('por', nm, 'porId', auth.uid()), auth.uid(), auth.uid());
    return;
  end if;

  if p_col in ('os','cob','hist','resp','bsol','batal') then
    if old is null then
      insert into public.docs(col, id, body, created_by, updated_by) values (p_col, p_id, p_body, auth.uid(), auth.uid());
    else
      update public.docs set body = old || p_body, updated_by = auth.uid(), updated_at = now() where col = p_col and id = p_id;
    end if;
    return;
  end if;

  if p_col in ('stock','apar') then
    -- só a baixa de estoque de uma venda: quantidade menor (e IMEIs, no atacado)
    if old is null then raise exception 'precisa_admin'; end if;
    merged := old || p_body;
    if p_col = 'stock' and (merged - 'qtd') <> (old - 'qtd') then raise exception 'precisa_admin'; end if;
    if p_col = 'apar' and (merged - 'qtd' - 'imeis') <> (old - 'qtd' - 'imeis') then raise exception 'precisa_admin'; end if;
    if coalesce((merged->>'qtd')::numeric, 0) > coalesce((old->>'qtd')::numeric, 0) then raise exception 'precisa_admin'; end if;
    if coalesce((merged->>'qtd')::numeric, 0) < 0 then raise exception 'precisa_admin'; end if;
    update public.docs set body = merged, updated_by = auth.uid(), updated_at = now() where col = p_col and id = p_id;
    return;
  end if;

  raise exception 'precisa_admin';
end $$;

create or replace function public.del_doc(p_col text, p_id text)
returns void language plpgsql security definer set search_path = public as
$$
declare r text := public.my_role();
begin
  if r = 'admin' or (r = 'vendedor' and p_col in ('hist','resp','bsol','batal')) then
    delete from public.docs where col = p_col and id = p_id;
    return;
  end if;
  raise exception 'precisa_admin';
end $$;

-- ---------- pedidos de autorização ----------
create table if not exists public.pedidos (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  created_by uuid not null default auth.uid(),
  autor text not null default '',
  tipo text not null check (tipo in ('cancelar_venda','editar','excluir')),
  col text not null,
  doc_id text not null,
  resumo text not null default '',
  motivo text not null default '',
  dados jsonb not null default '{}'::jsonb,
  antes jsonb not null default '{}'::jsonb,
  status text not null default 'pendente' check (status in ('pendente','aprovado','recusado')),
  decided_by uuid,
  decided_nome text,
  decided_at timestamptz
);
alter table public.pedidos enable row level security;
alter table public.pedidos replica identity full;

drop policy if exists pedidos_insert on public.pedidos;
create policy pedidos_insert on public.pedidos for insert to authenticated
with check (public.is_staff() and created_by = auth.uid() and status = 'pendente');
drop policy if exists pedidos_select on public.pedidos;
create policy pedidos_select on public.pedidos for select to authenticated
using (public.is_admin() or (public.is_staff() and created_by = auth.uid()));

create or replace function public.decidir_pedido(p_id bigint, p_aprovar boolean)
returns void language plpgsql security definer set search_path = public as
$$
declare nm text;
begin
  if not public.is_admin() then raise exception 'precisa_admin'; end if;
  select nome into nm from public.profiles where id = auth.uid();
  update public.pedidos
     set status = case when p_aprovar then 'aprovado' else 'recusado' end,
         decided_by = auth.uid(), decided_nome = nm, decided_at = now()
   where id = p_id and status = 'pendente';
end $$;

-- ---------- permissões das funções ----------
revoke all on function public.put_doc(text,text,jsonb) from public, anon;
revoke all on function public.del_doc(text,text) from public, anon;
revoke all on function public.set_role(uuid,text,text) from public, anon;
revoke all on function public.decidir_pedido(bigint,boolean) from public, anon;
revoke all on function public.fill_custo(jsonb) from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.docs_to_pub() from public, anon, authenticated;
grant execute on function public.put_doc(text,text,jsonb) to authenticated;
grant execute on function public.del_doc(text,text) to authenticated;
grant execute on function public.set_role(uuid,text,text) to authenticated;
grant execute on function public.decidir_pedido(bigint,boolean) to authenticated;

revoke insert, update, delete on public.docs, public.docs_pub, public.profiles from anon, authenticated;
revoke all on public.docs, public.docs_pub, public.profiles, public.pedidos from anon;
grant select on public.docs, public.docs_pub, public.profiles to authenticated;
grant select, insert on public.pedidos to authenticated;
revoke update, delete on public.pedidos from authenticated;

-- ---------- tempo real ----------
do $$ begin
  begin alter publication supabase_realtime add table public.docs; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.docs_pub; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.pedidos; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.profiles; exception when duplicate_object then null; end;
end $$;

-- ---------- fotos (OS e bancada) ----------
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true)
on conflict (id) do nothing;
drop policy if exists fotos_upload on storage.objects;
create policy fotos_upload on storage.objects for insert to authenticated
with check (bucket_id = 'fotos' and public.is_staff());

-- ---------- ajustes de segurança ----------
alter function public.strip_priv(jsonb) set search_path = public;
revoke execute on function public.my_role() from public, anon;
revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.is_staff() from public, anon;
grant execute on function public.my_role() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_staff() to authenticated;
