import Link from "next/link";
import { money, off, stockLabel } from "../lib/products";
export default function ProductCard({ p }) {
  const d = off(p);
  return (
    <div data-reveal className="h-full">
    <Link href={`/produto/${p.slug}`} className={`card group flex h-full flex-col rounded-2xl border border-line bg-panel p-2 transition hover:border-brand ${p.stock === "out" ? "opacity-60" : ""}`}>
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-white">
        {p.image ? <img src={p.image} alt={p.name} className="h-full w-full object-contain" /> : <span className="text-6xl font-extrabold text-brand/30">{p.name[0]}</span>}
        {d > 0 && <span className="absolute left-2 top-2 rounded-full bg-black px-2 py-0.5 text-xs font-bold text-white">-{d}%</span>}
        {stockLabel[p.stock] && <span className="absolute bottom-2 left-2 rounded-full bg-zinc-900 px-2 py-0.5 text-xs font-semibold text-white">{stockLabel[p.stock]}</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2">
        <span className="text-xs text-zinc-500">{p.brand}</span>
        <h3 className="text-sm font-bold leading-snug group-hover:text-brand">{p.name}</h3>
        <p className="text-xs text-zinc-500">{p.spec}</p>
        <div className="mt-auto pt-2">
          {p.oldPrice > p.price && <span className="mr-2 text-xs text-zinc-500 line-through">{money(p.oldPrice)}</span>}
          <span className="text-base font-extrabold text-white">{money(p.price)}</span>
          {(n => n > 0 && !(p.flavors.length === 1 && p.flavors[0].name === "Único") && <p className="text-xs text-zinc-500">{n} {n === 1 ? "sabor" : "sabores"}</p>)(p.flavors.filter((f) => f.qty > 0).length)}
        </div>
      </div>
    </Link>
    </div>
  );
}
