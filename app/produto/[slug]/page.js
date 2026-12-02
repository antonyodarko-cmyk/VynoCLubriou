import Link from "next/link";
import { notFound } from "next/navigation";
import Order from "../../../components/Order";
import Gallery from "../../../components/Gallery";
import ProductCard from "../../../components/ProductCard";
import Icon from "../../../components/Icons";
import { money, slugify } from "../../../lib/products";
import { getProduct, getProducts } from "../../../lib/data";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) {
  const p = await getProduct(params.slug);
  return { title: p ? p.name : "Produto" };
}
export default async function Produto({ params }) {
  const p = await getProduct(params.slug);
  if (!p) notFound();
  // Quadro "Especificações": só aparecem as linhas preenchidas
  const s = p.specs;
  const rows = [["Puffs", s.puffs], ["Nicotina", s.nicotina], ["Bateria", s.bateria], ["Recarregável", s.recarregavel], ["Marca", s.marca]].filter(([, v]) => v);
  // "Você também pode gostar": outros produtos da MESMA categoria (até 4).
  // Começa pelo produto seguinte da lista, assim cada página mostra uma sugestão diferente; esgotados vão para o fim.
  const same = (await getProducts()).filter((x) => slugify(x.category) === slugify(p.category));
  const i = same.findIndex((x) => x.slug === p.slug);
  const related = [...same.slice(i + 1), ...same.slice(0, Math.max(i, 0))]
    .sort((a, b) => (a.stock === "out") - (b.stock === "out")).slice(0, 4);
  return (
    <div className="wrap pt-8">
      <Link href="/produtos" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand"><Icon n="back" className="h-4 w-4" />Voltar aos produtos</Link>
      <div className="mt-5 grid gap-8 md:grid-cols-2">
        <Gallery images={p.images} name={p.name} />
        <div>
          {p.tags.length > 0 && <div className="mb-3 flex flex-wrap gap-1.5">{p.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>}
          <h1 className="text-3xl font-extrabold">{p.name}</h1>
          {(s.puffs || p.spec) && <p className="mt-1 text-zinc-500">{s.puffs ? `${s.puffs} Puffs` : p.spec}</p>}
          <div className="mt-4 flex items-center gap-3">
            <span className="text-3xl font-extrabold text-brand">{money(p.price)}</span>
            {p.oldPrice > p.price && <span className="text-zinc-400 line-through">{money(p.oldPrice)}</span>}
          </div>
          <Order p={p} />
        </div>
      </div>
      {rows.length > 0 && (
        <section data-reveal className="mt-10 max-w-xl rounded-2xl border border-line bg-panel p-5">
          <h2 className="text-sm font-extrabold">Especificações</h2>
          <dl className="mt-3 divide-y divide-line text-sm">
            {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-zinc-400">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}
          </dl>
        </section>
      )}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-4 text-xl font-extrabold">Você também pode gostar</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{related.map((r) => <ProductCard key={r.slug} p={r} />)}</div>
        </section>
      )}
    </div>
  );
}
