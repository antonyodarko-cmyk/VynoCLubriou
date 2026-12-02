export const money = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const off = (p) => (p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);
export const stockLabel = { last: "Últimas unidades", out: "Esgotado" };
export const slugify = (s = "") => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ---- Dados do produto (usados pela loja e pelo painel admin) ----
// Campos obrigatórios das especificações: [chave, nome na tela, exemplo]. "Marca" é o campo Marca do produto.
export const SPEC_FIELDS = [["puffs", "Puffs", "40.000"], ["nicotina", "Nicotina", "5% (50mg)"], ["bateria", "Bateria", "700 mAh"], ["recarregavel", "Recarregável", "Sim"]];
const hasFlavorList = (r) => Array.isArray(r.flavors) && r.flavors.some((f) => f && f.name);
// Sabores com estoque. Produtos antigos (sem sabores salvos) usam as opções antigas com o estoque do produto.
export const flavorsOf = (r) => {
  if (hasFlavorList(r)) return r.flavors.filter((f) => f && f.name).map((f) => ({ name: String(f.name), qty: Math.max(0, Number(f.qty) || 0) }));
  const names = r.variants && r.variants.length ? r.variants : ["Único"];
  return names.map((name) => ({ name, qty: Math.max(0, Number(r.qty) || 0) }));
};
export const totalQty = (r) => (hasFlavorList(r) ? flavorsOf(r).reduce((s, f) => s + f.qty, 0) : Math.max(0, Number(r.qty) || 0));
export const imagesOf = (r) => {
  const list = Array.isArray(r.images) ? r.images.filter(Boolean) : [];
  return list.length ? list : r.image ? [r.image] : [];
};
export const tagsOf = (r) => (Array.isArray(r.tags) ? r.tags.map((t) => String(t).trim()).filter(Boolean) : []);
export const specsOf = (r) => {
  const s = r.specs && typeof r.specs === "object" ? r.specs : {};
  return Object.fromEntries(SPEC_FIELDS.map(([k]) => [k, String(s[k] ?? "").trim()]));
};
// Linha curta que aparece nos cards: "40.000 puffs · 5%(50mg)"
export const specLine = (specs, fallback = "") => (specs.puffs ? [`${specs.puffs} puffs`, specs.nicotina].filter(Boolean).join(" · ") : fallback);

// ---- Desconto de atacado + conta do carrinho ----
// Config do atacado (vem da tabela "settings"): { active, percent, minQty }. Desativado = sem desconto.
export const normWholesale = (v) => {
  const o = v && typeof v === "object" ? v : {};
  const percent = Math.min(100, Math.max(0, Number(String(o.percent ?? 0).replace(",", ".")) || 0));
  return { active: !!o.active && percent > 0, percent, minQty: Math.max(1, parseInt(o.minQty) || 10) };
};
const cents = (x) => Math.round(x * 100) / 100;
// items: [{ n, p: { price, old } }]  →  tudo que o carrinho precisa mostrar.
//   subtotal    = soma pelos preços atuais
//   promoSaved  = quanto já se economiza pelos "preços antigos" (antigo − atual)
//   wholesaleOff= desconto de atacado (só se ativo e se o total de unidades chegou no mínimo)
//   saved       = promoSaved + wholesaleOff  → "Você economizou"
//   missing     = quantas unidades faltam para ganhar o atacado (0 se já ganhou ou se está desativado)
export const priceCart = (items, wholesale) => {
  const w = normWholesale(wholesale);
  let count = 0, subtotal = 0, promoSaved = 0;
  for (const { n, p } of items) {
    count += n; subtotal += p.price * n;
    if (p.old > p.price) promoSaved += (p.old - p.price) * n;
  }
  const reached = w.active && count >= w.minQty;
  const wholesaleOff = reached ? cents((subtotal * w.percent) / 100) : 0;
  return {
    count, subtotal: cents(subtotal), promoSaved: cents(promoSaved), wholesaleOff, total: cents(subtotal - wholesaleOff),
    saved: cents(promoSaved + wholesaleOff), percent: w.percent, minQty: w.minQty,
    missing: w.active && !reached && count > 0 ? w.minQty - count : 0,
  };
};
