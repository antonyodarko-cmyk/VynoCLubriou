# Loja (Next.js + Tailwind) — tema vermelho paixão
1. `npm install` e `npm run dev` (http://localhost:3000)
2. Edite `lib/config.js` (nome, WhatsApp, cidade, textos) e `lib/products.js` (produtos).
3. Imagens: coloque em `public/produtos/` e use `image: "/produtos/arquivo.jpg"`.
4. Cor tema: `tailwind.config.js` → `brand`.
5. Deploy: suba no GitHub e importe na Vercel.

## Sabores com estoque, várias fotos, tags e especificações
1. Cole `supabase-atualizacao-sabores.sql` no SQL Editor do Supabase e clique em Run (uma vez; pode repetir sem problema).
2. Depois publique o site. No `/admin`, cada produto tem: várias fotos (a 1ª é a capa), tags, especificações obrigatórias
   (Marca, Puffs, Nicotina, Bateria, Recarregável) e sabores — cada um com o seu estoque.
3. Sabor com estoque 0 aparece riscado no site e não pode ser comprado. O estoque total do produto é a soma dos sabores.

## Desconto de atacado
1. Cole `supabase-atualizacao-atacado.sql` no SQL Editor do Supabase e clique em Run (uma vez; pode repetir sem problema).
2. No `/admin`, abra o quadro **Desconto de atacado** no topo da lista: ative, escolha a porcentagem e a partir de quantas
   unidades (somando todos os produtos). A mudança vale no site na hora, sem precisar publicar de novo.
3. O carrinho mostra o desconto, o total e "Você economizou R$ xx!" (preço antigo + atacado). O pedido enviado ao WhatsApp leva subtotal, desconto e total.
