import Link from "next/link";
import { money, off, stockLabel } from "../lib/products";
export default function ProductCard({ p }) {
  const d = off(p);
  return (
    <Link href={`/produto/${p.slug}`} data-reveal className={`group flex flex-col rounded-2xl border border-line bg-panel p-2 transition duration-300 ease-out hover:-translate-y-1 hover:border-brand hover:shadow-[0_18px_40px_-18px_rgba(255,255,255,0.22)] active:translate-y-0 active:scale-[0.98] ${p.stock === "out" ? "opacity-60" : ""}`}>
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-white">
        {p.image ? <img src={p.image} alt={p.name} loading="lazy" decoding="async" className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-110" /> : <span className="text-6xl font-extrabold text-brand/30">{p.name[0]}</span>}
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
          <p className="text-xs text-zinc-500">{p.variants.length} opções</p>
        </div>
      </div>
    </Link>
  );
}
