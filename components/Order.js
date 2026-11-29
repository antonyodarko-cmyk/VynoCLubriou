"use client";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./Cart";
export default function Order({ p }) {
  const [v, setV] = useState(p.variants[0]);
  const [q, setQ] = useState(1);
  const { add } = useCart();
  const [done, setDone] = useState(false);
  const t = useRef();
  useEffect(() => () => clearTimeout(t.current), []);
  const addIt = () => { add(p, v, q); setQ(1); setDone(true); clearTimeout(t.current); t.current = setTimeout(() => setDone(false), 1600); };
  return (
    <div className="mt-6 space-y-4">
      <label className="block text-sm font-medium">Opção
        <select value={v} onChange={(e) => setV(e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-panel px-3 py-2.5">
          {p.variants.map((x) => <option key={x}>{x}</option>)}
        </select>
      </label>
      <div className="flex items-center gap-3 text-sm font-medium">Quantidade
        <button type="button" onClick={() => setQ(Math.max(1, q - 1))} className="round-btn h-9 w-9" aria-label="Diminuir">−</button>
        <span key={q} className="bump w-6 text-center">{q}</span>
        <button type="button" onClick={() => setQ(Math.min(p.qty, q + 1))} className="round-btn h-9 w-9" aria-label="Aumentar">+</button>
        {p.qty <= 10 && <span className="text-xs text-zinc-500">restam {p.qty}</span>}
      </div>
      {p.stock === "out" ? <button disabled className="btn w-full bg-panel text-zinc-500">Esgotado</button>
        : <button type="button" onClick={addIt} className="btn btn-main w-full">{done ? <span key="ok" className="check-in">Adicionado ✓</span> : "Adicionar ao pedido"}</button>}
    </div>
  );
}
