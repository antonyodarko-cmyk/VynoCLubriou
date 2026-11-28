export const categories = [
  { slug: "categoria-a", name: "Categoria A" },
  { slug: "categoria-b", name: "Categoria B" },
];
// stock: "ok" | "last" (últimas unidades) | "out" (esgotado). image: opcional (ex: "/produtos/x.jpg" em /public)
export const products = [
  { slug: "produto-1", name: "Produto Exemplo 1", brand: "Marca A", category: "categoria-a", spec: "Detalhe curto do produto", price: 140, oldPrice: 200, variants: ["Opção 1","Opção 2","Opção 3"], stock: "ok", isNew: true, desc: "Descrição completa do produto." },
  { slug: "produto-2", name: "Produto Exemplo 2", brand: "Marca B", category: "categoria-a", spec: "Detalhe curto do produto", price: 149.99, oldPrice: 230, variants: ["Opção 1","Opção 2"], stock: "last", isNew: true, desc: "Descrição completa do produto." },
  { slug: "produto-3", name: "Produto Exemplo 3", brand: "Marca A", category: "categoria-a", spec: "Detalhe curto do produto", price: 100, oldPrice: 120, variants: ["Opção 1","Opção 2","Opção 3","Opção 4"], stock: "ok", desc: "Descrição completa do produto." },
  { slug: "produto-4", name: "Produto Exemplo 4", brand: "Marca C", category: "categoria-b", spec: "Detalhe curto do produto", price: 120, oldPrice: 145, variants: ["Opção 1","Opção 2"], stock: "out", desc: "Descrição completa do produto." },
  { slug: "produto-5", name: "Produto Exemplo 5", brand: "Marca C", category: "categoria-b", spec: "Detalhe curto do produto", price: 99.99, oldPrice: 130, variants: ["Opção 1","Opção 2","Opção 3"], stock: "ok", desc: "Descrição completa do produto." },
  { slug: "produto-6", name: "Produto Exemplo 6", brand: "Marca B", category: "categoria-b", spec: "Detalhe curto do produto", price: 125, oldPrice: 150, variants: ["Opção 1"], stock: "last", desc: "Descrição completa do produto." },
];
export const money = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const off = (p) => (p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);
export const stockLabel = { last: "Últimas unidades", out: "Esgotado" };
