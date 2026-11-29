import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { slugify } from "./products";
import { SUPABASE_URL, SUPABASE_KEY } from "./supabase-config";
const LOW = 3; // até essa quantidade aparece "Últimas unidades"
const client = () =>
  createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false },
    global: { fetch: (u, o) => fetch(u, { ...o, cache: "no-store" }) },
  });
const map = (r) => ({
  id: r.id, slug: r.slug, name: r.name, brand: r.brand, category: r.category, spec: r.spec,
  price: Number(r.price), oldPrice: Number(r.old_price || 0),
  variants: r.variants && r.variants.length ? r.variants : ["Único"],
  qty: r.qty, stock: r.qty <= 0 ? "out" : r.qty <= LOW ? "last" : "ok",
  isNew: r.is_new, desc: r.description, image: r.image,
});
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
