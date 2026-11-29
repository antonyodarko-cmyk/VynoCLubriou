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
<<<<<<< HEAD

-- Baixa de estoque no pedido: confere e desconta tudo de uma vez; se faltar qualquer item, nada é baixado.
create or replace function public.reserve_stock(items jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare it jsonb; s text; n int;
begin
  if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) not between 1 and 30 then
    raise exception 'pedido_invalido';
  end if;
  for it in select * from jsonb_array_elements(items) loop
    s := it->>'slug'; n := (it->>'n')::int;
    if s is null or n is null or n < 1 or n > 50 then raise exception 'pedido_invalido'; end if;
    update public.products set qty = qty - n where slug = s and active and qty >= n;
    if not found then raise exception 'sem_estoque:%', s; end if;
  end loop;
end $$;
grant execute on function public.reserve_stock(jsonb) to anon, authenticated;
=======
>>>>>>> 49ce814d93ff242f01c2e3c040283de88ae77014
