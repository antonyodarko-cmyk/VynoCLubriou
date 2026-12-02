"use client";
import { useEffect, useState } from "react";
import { useCart } from "./Cart";
import Icon from "./Icons";
import { money } from "../lib/products";
const LOW = 3; // até essa quantidade aparece "Últimas unidades"
export default function Order({ p }) {
  const [i, setI] = useState(Math.max(0, p.flavors.findIndex((f) => f.qty > 0))); // começa no 1º sabor com estoque
  const [q, setQ] = useState(1);
  const [note, setNote] = useState(null); // "ok" = acabou de adicionar | "max" = já tem o máximo no carrinho
  const { add } = useCart();
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(null), 1800); return () => clearTimeout(t); }, [note]);
  const f = p.flavors[i];
  const out = !f || f.qty <= 0;
  const lbl = "text-[11px] font-semibold uppercase tracking-wider text-zinc-500";
  return (
    <div className="mt-6 space-y-5">
      <div>
        <p className={lbl}>Escolha o sabor / modelo</p>
        <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Sabor">
          {p.flavors.map((x, k) => (
            <button key={x.name} type="button" role="radio" aria-checked={k === i} disabled={x.qty <= 0} title={x.qty <= 0 ? "Sem estoque" : undefined}
              onClick={() => { setI(k); setQ(1); }}
              className={`flavor ${k === i ? "on" : ""} ${x.qty <= 0 ? "none" : ""}`}>{x.name}</button>
          ))}
        </div>
      </div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className={lbl}>Quantidade</p>
          <div className="mt-1.5 flex items-center gap-3 text-sm font-medium">
            <button type="button" disabled={out} onClick={() => setQ(Math.max(1, q - 1))} className="h-9 w-9 rounded-full border border-line transition hover:border-white hover:bg-white/10 active:scale-90 disabled:opacity-40" aria-label="Diminuir">−</button>
            <span className="w-6 text-center">{out ? 0 : q}</span>
            <button type="button" disabled={out} onClick={() => setQ(Math.min(f.qty, q + 1))} className="h-9 w-9 rounded-full border border-line transition hover:border-white hover:bg-white/10 active:scale-90 disabled:opacity-40" aria-label="Aumentar">+</button>
          </div>
        </div>
        <div className="text-right"><p className={lbl}>Total</p><p className="mt-1 text-2xl font-extrabold">{money(out ? 0 : p.price * q)}</p></div>
      </div>
      {!out && f.qty <= LOW && <p className="text-xs font-semibold text-amber-400">Últimas unidades de {f.name}.</p>}
      {!out && f.qty > LOW && f.qty <= 10 && <p className="text-xs text-zinc-500">Restam {f.qty} unidades de {f.name}.</p>}
      {out ? <button disabled className="btn w-full bg-panel text-zinc-500">Esgotado</button> : (
        <div className="space-y-2.5">
          {/* Comprar agora: adiciona e já abre o carrinho para fechar o pedido */}
          <button type="button" onClick={() => { add(p, f.name, q, f.qty, { open: true }); setQ(1); }} className="btn btn-main w-full gap-2"><Icon n="zap" className="h-4 w-4" />Comprar agora</button>
          {/* Adicionar ao pedido: só coloca no carrinho, o cliente continua vendo produtos */}
          <button type="button" onClick={() => { setNote(add(p, f.name, q, f.qty) ? "ok" : "max"); setQ(1); }} className="btn btn-line w-full gap-2" aria-live="polite">
            {note === "ok" ? <><Icon n="check" className="h-4 w-4 text-emerald-400" />Adicionado!</> : note === "max" ? "Você já tem o máximo no carrinho" : <><Icon n="cart" className="h-4 w-4" />Adicionar ao pedido</>}
          </button>
        </div>
      )}
    </div>
  );
}
