import ProductCard from "../../components/ProductCard";
import { getProducts, getCategories } from "../../lib/data";
import { slugify } from "../../lib/products";
export const dynamic = "force-dynamic";
export const metadata = { title: "Produtos" };
export default async function Produtos({ searchParams }) {
  const products = await getProducts();
  const categories = await getCategories();
  const { q = "", categoria = "", ordem = "" } = searchParams;
  let list = products.filter((p) =>
    (!categoria || slugify(p.category) === categoria) &&
    (!q || `${p.name} ${p.brand}`.toLowerCase().includes(q.toLowerCase())));
  if (ordem === "menor") list = [...list].sort((a, b) => a.price - b.price);
  if (ordem === "maior") list = [...list].sort((a, b) => b.price - a.price);
  if (ordem === "novidades") list = [...list].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  const f = "rounded-xl border border-line bg-panel text-zinc-100 px-3 py-2.5 text-sm";
  return (
    <div className="wrap pt-10">
      <h1 className="text-3xl font-extrabold">Produtos</h1>
      <form className="mt-5 flex flex-wrap gap-3">
        <input name="q" defaultValue={q} placeholder="Buscar produto ou marca" className={`${f} min-w-[200px] flex-1`} />
        <select name="categoria" defaultValue={categoria} className={f}><option value="">Todas as categorias</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        <select name="ordem" defaultValue={ordem} className={f}><option value="">Ordenar</option><option value="novidades">Novidades</option><option value="menor">Menor preço</option><option value="maior">Maior preço</option></select>
        <button className="btn btn-main">Filtrar</button>
      </form>
      <p className="mt-4 text-sm text-zinc-500">{list.length} produtos encontrados</p>
      {list.length ? <div className="stagger mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">{list.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
        : <p className="mt-10 text-zinc-500">Nenhum produto encontrado. Tente outra busca ou limpe os filtros.</p>}
    </div>
  );
}
