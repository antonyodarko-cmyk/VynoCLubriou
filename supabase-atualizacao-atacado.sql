-- ATUALIZAÇÃO: desconto de atacado editável pelo painel admin.
-- Cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez sem problema.
-- É seguro rodar ANTES de publicar o site novo: o site antigo simplesmente ignora esta tabela.
-- (Não mexe na função is_owner() nem nos produtos.)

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
