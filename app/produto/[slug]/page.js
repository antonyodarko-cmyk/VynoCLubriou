import Link from "next/link";
import { notFound } from "next/navigation";
import Order from "../../../components/Order";
import { money, off, stockLabel } from "../../../lib/products";
import { getProduct } from "../../../lib/data";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) {
  const p = await getProduct(params.slug);
  return { title: p ? p.name : "Produto" };
}
export default async function Produto({ params }) {
  const p = await getProduct(params.slug);
  if (!p) notFound();
  const d = off(p);
  return (
    <div className="wrap pt-8">
      <Link href="/produtos" className="navlink inline-block text-sm font-medium text-brand">← Voltar aos produtos</Link>
      <div className="mt-5 grid gap-8 md:grid-cols-2">
        <div className="group flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-white">
          {p.image ? <img src={p.image} alt={p.name} decoding="async" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" /> : <span className="text-9xl font-extrabold text-brand/30">{p.name[0]}</span>}
        </div>
        <div>
          <span className="text-sm text-zinc-500">{p.brand}</span>
          <h1 className="text-3xl font-extrabold">{p.name}</h1>
          <p className="mt-1 text-zinc-500">{p.spec}</p>
          <div className="mt-4 flex items-center gap-3">
            {p.oldPrice > p.price && <span className="text-zinc-400 line-through">{money(p.oldPrice)}</span>}
            <span className="text-3xl font-extrabold text-brand">{money(p.price)}</span>
            {d > 0 && <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-black">-{d}%</span>}
          </div>
          {stockLabel[p.stock] && <p className="mt-2 text-sm font-medium text-zinc-200">{stockLabel[p.stock]}</p>}
          <p className="mt-5 text-zinc-300">{p.desc}</p>
          <Order p={p} />
        </div>
      </div>
    </div>
  );
}
