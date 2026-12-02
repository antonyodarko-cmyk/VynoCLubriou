import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { slugify, normWholesale, flavorsOf, totalQty, imagesOf, tagsOf, specsOf, specLine } from "./products";
import { SUPABASE_URL, SUPABASE_KEY } from "./supabase-config";
const LOW = 3; // até essa quantidade aparece "Últimas unidades"
const client = () =>
  createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false },
    global: { fetch: (u, o) => fetch(u, { ...o, cache: "no-store" }) },
  });
const map = (r) => {
  const qty = totalQty(r), images = imagesOf(r), specs = specsOf(r);
  return {
    id: r.id, slug: r.slug, name: r.name, brand: r.brand, category: r.category, spec: specLine(specs, r.spec),
    price: Number(r.price), oldPrice: Number(r.old_price || 0),
    flavors: flavorsOf(r), // [{ name, qty }] — cada sabor tem o seu estoque
    qty, stock: qty <= 0 ? "out" : qty <= LOW ? "last" : "ok", // estoque total (soma dos sabores)
    isNew: r.is_new, images, image: images[0] || "", tags: tagsOf(r), specs: { ...specs, marca: r.brand || "" },
  };
};
export const getProducts = cache(async () => {
  const { data, error } = await client().from("products").select("*").eq("active", true).order("created_at", { ascending: false });
  return error ? [] : data.map(map);
});
export const getProduct = async (slug) => (await getProducts()).find((p) => p.slug === slug);
export async function getCategories() {
  const seen = new Map();
  (await getProducts()).forEach((p) => p.category && seen.set(slugify(p.category), p.category));
  return [...seen].map(([slug, name]) => ({ slug, name }));
}
// Desconto de atacado definido no /admin. Se a tabela ainda não existe, fica desativado (nada quebra).
export const getWholesale = cache(async () => {
  const { data, error } = await client().from("settings").select("value").eq("key", "atacado").maybeSingle();
  return normWholesale(error ? null : data?.value);
});
