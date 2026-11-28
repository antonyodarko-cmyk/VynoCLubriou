"use client";
import { useState } from "react";
import { useCart } from "./Cart";
export default function Order({ p }) {
  const [v, setV] = useState(p.variants[0]);
  const [q, setQ] = useState(1);
  const { add } = useCart();
  return (
    <div className="mt-6 space-y-4">
      <label className="block text-sm font-medium">Opção
        <select value={v} onChange={(e) => setV(e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-panel px-3 py-2.5">
          {p.variants.map((x) => <option key={x}>{x}</option>)}
        </select>
      </label>
      <div className="flex items-center gap-3 text-sm font-medium">Quantidade
        <button type="button" onClick={() => setQ(Math.max(1, q - 1))} className="h-9 w-9 rounded-full border border-line" aria-label="Diminuir">−</button>
        <span className="w-6 text-center">{q}</span>
        <button type="button" onClick={() => setQ(q + 1)} className="h-9 w-9 rounded-full border border-line" aria-label="Aumentar">+</button>
      </div>
      {p.stock === "out" ? <button disabled className="btn w-full bg-panel text-zinc-500">Esgotado</button>
        : <button type="button" onClick={() => { add(p.slug, v, q); setQ(1); }} className="btn btn-red w-full">Adicionar ao pedido</button>}
    </div>
  );
}
