"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { site, wa } from "../lib/config";
import { money } from "../lib/products";

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);

export function CartProvider({ children }) {
  const [cart, setCart] = useState({}); // { "slug|opção": quantidade }
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => { try { setCart(JSON.parse(localStorage.getItem("cart2") || "{}")); } catch {} setReady(true); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem("cart2", JSON.stringify(cart)); } catch {} }, [cart, ready]);
  useEffect(() => { const f = (e) => e.key === "Escape" && setOpen(false); addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, []);
  const add = (p, v, n = 1) => { const k = `${p.slug}|${v}`; setCart((c) => ({ ...c, [k]: { n: (c[k]?.n || 0) + n, v, name: p.name, price: p.price } })); setOpen(true); };
  const change = (k, d) => setCart((c) => { const e = c[k]; if (!e) return c; const n = e.n + d; const { [k]: _, ...rest } = c; return n > 0 ? { ...rest, [k]: { ...e, n } } : rest; });
  const items = Object.entries(cart).filter(([, e]) => e && typeof e === "object").map(([k, e]) => ({ k, n: e.n, v: e.v, p: { name: e.name, price: e.price } }));
  const count = items.reduce((s, i) => s + i.n, 0);
  const total = items.reduce((s, i) => s + i.p.price * i.n, 0);
  return <Ctx.Provider value={{ items, count, total, add, change, open, setOpen }}>{children}</Ctx.Provider>;
}

export function CartButton() {
  const { count, setOpen } = useCart();
  return <button onClick={() => setOpen(true)} className="btn btn-line whitespace-nowrap">Carrinho ({count})</button>;
}

const ENTREGA = ["Motoboy da loja", "Uber", "Retirada na loja"];
const PAGTO = ["Pix", "Dinheiro", "Cartão na entrega"];
const HINT = { "Motoboy da loja": "A taxa do motoboy é combinada no WhatsApp.", Uber: "O valor da corrida de Uber é combinado no WhatsApp." };

export function CartDrawer() {
  const { items, count, total, change, open, setOpen } = useCart();
  const [f, setF] = useState({ nome: "", tipo: ENTREGA[0], end: "", pag: PAGTO[0], obs: "" });
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const entrega = f.tipo !== "Retirada na loja";

  const send = () => {
    if (!f.nome.trim()) return setErr("Informe seu nome.");
    if (entrega && !f.end.trim()) return setErr("Informe o endereço de entrega.");
    setErr("");
    let t = `*Novo pedido — ${site.name}*\n\n*Cliente:* ${f.nome.trim()}\n\n*Itens:*\n`;
    items.forEach(({ p, v, n }) => { t += `• ${n}x ${p.name} (${v}) — ${money(p.price * n)}\n`; });
    t += `\n*Total dos produtos:* ${money(total)}\n*Recebimento:* ${f.tipo}\n`;
    if (entrega) t += `*Endereço:* ${f.end.trim()}\n`;
    t += `*Pagamento:* ${f.pag}\n`;
    if (f.obs.trim()) t += `*Obs.:* ${f.obs.trim()}\n`;
    if (HINT[f.tipo]) t += `\n${HINT[f.tipo]}`;
    window.open(wa(t), "_blank");
  };

  const inp = "mt-1 w-full rounded-xl border border-line bg-panel px-3 py-2.5 text-sm";
  const lbl = "block text-xs font-semibold text-zinc-400";
  return (
    <>
      {count > 0 && !open && <button onClick={() => setOpen(true)} className="btn btn-red fixed bottom-4 left-1/2 z-30 -translate-x-1/2 px-6 py-3.5">Ver pedido · {money(total)}</button>}
      {open && <div className="fixed inset-0 z-40 bg-black/65" onClick={() => setOpen(false)} />}
      <aside aria-label="Carrinho" className={`fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col border-l border-line bg-ink transition-transform ${open ? "" : "invisible translate-x-full"}`}>
        <div className="flex items-center justify-between border-b border-line p-4"><h2 className="text-xl font-extrabold">Seu pedido</h2><button className="btn btn-line" onClick={() => setOpen(false)}>Fechar</button></div>
        <div className="flex-1 space-y-4 overflow-auto p-4">
          {!items.length ? <p className="py-10 text-center text-zinc-500">Seu carrinho está vazio.<br />Adicione produtos para começar.</p> : <>
            {items.map(({ k, p, v, n }) => (
              <div key={k} className="flex justify-between gap-3 border-b border-line pb-3">
                <div><b>{p.name}</b><p className="text-xs text-zinc-500">{v}</p>
                  <div className="mt-2 flex items-center gap-3">
                    <button className="h-8 w-8 rounded-full border border-line" onClick={() => change(k, -1)} aria-label="Diminuir">−</button>
                    <span>{n}</span>
                    <button className="h-8 w-8 rounded-full border border-line" onClick={() => change(k, 1)} aria-label="Aumentar">+</button>
                  </div></div>
                <b>{money(p.price * n)}</b>
              </div>))}
            <div className="space-y-3">
              <label className={lbl}>Seu nome<input className={inp} value={f.nome} onChange={set("nome")} autoComplete="name" /></label>
              <label className={lbl}>Como quer receber?<select className={inp} value={f.tipo} onChange={set("tipo")}>{ENTREGA.map((x) => <option key={x}>{x}</option>)}</select></label>
              {HINT[f.tipo] && <p className="text-xs text-zinc-500">{HINT[f.tipo]}</p>}
              {entrega && <label className={lbl}>Endereço de entrega<input className={inp} value={f.end} onChange={set("end")} autoComplete="street-address" placeholder="Rua, número, bairro" /></label>}
              <label className={lbl}>Pagamento<select className={inp} value={f.pag} onChange={set("pag")}>{PAGTO.map((x) => <option key={x}>{x}</option>)}</select></label>
              <label className={lbl}>Observações<textarea className={inp} rows={2} value={f.obs} onChange={set("obs")} /></label>
            </div>
          </>}
        </div>
        {items.length > 0 && (
          <div className="border-t border-line p-4">
            <div className="mb-3 flex justify-between text-xl font-extrabold"><span>Total</span><span>{money(total)}</span></div>
            {err && <p className="mb-2 text-sm text-amber-400" role="alert">{err}</p>}
            <button onClick={send} className="btn w-full bg-emerald-600 py-3.5 text-base text-white hover:bg-emerald-500">Enviar pedido no WhatsApp</button>
          </div>)}
      </aside>
    </>
  );
}
