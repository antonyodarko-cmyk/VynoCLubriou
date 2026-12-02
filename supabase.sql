-- Cole tudo no SQL Editor do Supabase e clique em Run.
-- ANTES: troque TROQUE_PELO_EMAIL_DO_DONO pelo e-mail do dono (o mesmo que você vai cadastrar em Authentication > Users).
create or replace function public.is_owner() returns boolean language sql stable as $$
  select (auth.jwt() ->> 'email') = 'TROQUE_PELO_EMAIL_DO_DONO'
$$;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  brand text default '',
  category text default 'Geral',
  spec text default '',
  description text default '',
  price numeric(10,2) not null,
  old_price numeric(10,2),
  variants text[] default '{}',
  qty integer not null default 0,
  is_new boolean not null default false,
  active boolean not null default true,
  image text default '',
  images jsonb not null default '[]'::jsonb,   -- várias fotos (a primeira é a capa)
  tags jsonb not null default '[]'::jsonb,     -- tags pequenas (ex.: "-30% OFF")
  specs jsonb not null default '{}'::jsonb,    -- puffs, nicotina, bateria, recarregavel
  flavors jsonb not null default '[]'::jsonb,  -- sabores com estoque: [{"name":"Uva Ice","qty":5}]
  created_at timestamptz not null default now()
);
alter table public.products enable row level security;
create policy "publico le ativos" on public.products for select to anon, authenticated using (active = true);
create policy "dono le tudo" on public.products for select to authenticated using (public.is_owner());
create policy "dono insere" on public.products for insert to authenticated with check (public.is_owner());
create policy "dono atualiza" on public.products for update to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "dono apaga" on public.products for delete to authenticated using (public.is_owner());

insert into storage.buckets (id, name, public) values ('produtos', 'produtos', true) on conflict (id) do nothing;
create policy "fotos publicas" on storage.objects for select using (bucket_id = 'produtos');
create policy "dono envia fotos" on storage.objects for insert to authenticated with check (bucket_id = 'produtos' and public.is_owner());
create policy "dono altera fotos" on storage.objects for update to authenticated using (bucket_id = 'produtos' and public.is_owner());
create policy "dono apaga fotos" on storage.objects for delete to authenticated using (bucket_id = 'produtos' and public.is_owner());

-- Permissões de acesso à tabela (projetos novos do Supabase não liberam isso automaticamente).
-- As regras de segurança (policies) acima continuam valendo e limitam quem pode o quê.
grant select on table public.products to anon;
grant select, insert, update, delete on table public.products to authenticated;
grant execute on function public.is_owner() to anon, authenticated;

-- Estoque é manual: remove a baixa automática, se ela tiver sido criada antes.
drop function if exists public.reserve_stock(jsonb);

-- ===== Desconto de atacado (configurações editáveis no /admin) =====

create table if not exists public.settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.settings enable row level security;

-- Qualquer visitante pode LER (o site precisa saber o desconto); só o dono pode ALTERAR.
drop policy if exists "publico le config" on public.settings;
create policy "publico le config" on public.settings for select to anon, authenticated using (true);
drop policy if exists "dono insere config" on public.settings;
create policy "dono insere config" on public.settings for insert to authenticated with check (public.is_owner());
drop policy if exists "dono atualiza config" on public.settings;
create policy "dono atualiza config" on public.settings for update to authenticated using (public.is_owner()) with check (public.is_owner());

grant select on table public.settings to anon;
grant select, insert, update, delete on table public.settings to authenticated;

-- Desconto de atacado: começa DESATIVADO (você liga e escolhe a porcentagem no /admin).
insert into public.settings (key, value)
values ('atacado', '{"active": false, "percent": 10, "minQty": 10}'::jsonb)
on conflict (key) do nothing;
