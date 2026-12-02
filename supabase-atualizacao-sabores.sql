-- ATUALIZAÇÃO: sabores com estoque, várias fotos, tags e especificações.
-- Cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez sem problema.
-- É seguro rodar ANTES de publicar o site novo: o site antigo continua funcionando normalmente.

alter table public.products add column if not exists images  jsonb not null default '[]'::jsonb;  -- lista de fotos
alter table public.products add column if not exists tags    jsonb not null default '[]'::jsonb;  -- tags pequenas
alter table public.products add column if not exists specs   jsonb not null default '{}'::jsonb;  -- puffs, nicotina, bateria, recarregavel
alter table public.products add column if not exists flavors jsonb not null default '[]'::jsonb;  -- [{ "name": "Uva Ice", "qty": 5 }]

-- Fotos: a foto atual de cada produto vira a primeira (capa) da lista.
update public.products
   set images = jsonb_build_array(image)
 where images = '[]'::jsonb and coalesce(image, '') <> '';

-- Sabores: cada opção antiga vira um sabor. ATENÇÃO: cada um recebe o estoque total que o produto tinha;
-- depois é só ajustar a quantidade de cada sabor no painel admin.
update public.products p
   set flavors = (select jsonb_agg(jsonb_build_object('name', v, 'qty', p.qty)) from unnest(p.variants) as v)
 where p.flavors = '[]'::jsonb and coalesce(array_length(p.variants, 1), 0) > 0;

-- Produto que não tinha opções vira um sabor "Único".
update public.products p
   set flavors = jsonb_build_array(jsonb_build_object('name', 'Único', 'qty', p.qty))
 where p.flavors = '[]'::jsonb and coalesce(array_length(p.variants, 1), 0) = 0;

-- Especificações: tenta aproveitar o antigo "Detalhe curto" (ex.: "40.000 puffs · 5%(50mg)").
-- Bateria e Recarregável não existiam antes, então ficam vazios até você preencher em Editar.
update public.products
   set specs = jsonb_build_object(
         'puffs',    trim(regexp_replace(split_part(spec, '·', 1), 'puffs', '', 'gi')),
         'nicotina', trim(split_part(spec, '·', 2)),
         'bateria', '', 'recarregavel', '')
 where specs = '{}'::jsonb and coalesce(spec, '') <> '';
