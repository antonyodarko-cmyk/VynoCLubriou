export const money = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const off = (p) => (p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);
export const stockLabel = { last: "Últimas unidades", out: "Esgotado" };
export const slugify = (s = "") => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
