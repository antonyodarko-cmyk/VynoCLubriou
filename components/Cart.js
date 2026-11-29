"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { site, wa } from "../lib/config";
import { money } from "../lib/products";
<<<<<<< HEAD
import { supabase } from "../lib/supabase";
=======
>>>>>>> 49ce814d93ff242f01c2e3c040283de88ae77014

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);
const KEY = "cart3";
// total já no carrinho de um produto (somando todas as opções)
const used = (c, slug) => Object.values(c).reduce((s, e) => s + (e.slug === slug ? e.n : 0), 0);

export function CartProvider({ children }) {
  const [cart, setCart] = useState({}); // { "slug|opção": { n, v, name, price, slug, max } }
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
<<<<<<< HEAD
  useEffect(() => { try { setCart(JSON.parse(localStorage.getItem(KEY) || "{}")); } catch {} setReady(true); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} }, [cart, ready]);
  useEffect(() => { const f = (e) => e.key === "Escape" && setOpen(false); addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, []);
  const add = (p, v, n = 1) => {
    setCart((c) => {
      const k = `${p.slug}|${v}`;
      const inc = Math.min(n, p.qty - used(c, p.slug)); // nunca passa do estoque
      return inc > 0 ? { ...c, [k]: { n: (c[k]?.n || 0) + inc, v, name: p.name, price: p.price, slug: p.slug, max: p.qty } } : c;
    });
    setOpen(true);
  };
  const change = (k, d) => setCart((c) => {
    const e = c[k]; if (!e) return c;
    if (d > 0 && used(c, e.slug) >= e.max) return c;
    const n = e.n + d; const { [k]: _, ...rest } = c;
    return n > 0 ? { ...rest, [k]: { ...e, n } } : rest;
  });
  const clear = () => { try { localStorage.setItem(KEY, "{}"); } catch {} setCart({}); };
  const items = Object.entries(cart).filter(([, e]) => e && e.slug).map(([k, e]) => ({ k, n: e.n, v: e.v, slug: e.slug, max: e.max, p: { name: e.name, price: e.price } }));
=======
  useEffect(() => { try { setCart(JSON.parse(localStorage.getItem("cart2") || "{}")); } catch {} setReady(true); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem("cart2", JSON.stringify(cart)); } catch {} }, [cart, ready]);
  useEffect(() => { const f = (e) => e.key === "Escape" && setOpen(false); addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, []);
  const add = (p, v, n = 1) => { const k = `${p.slug}|${v}`; setCart((c) => ({ ...c, [k]: { n: (c[k]?.n || 0) + n, v, name: p.name, price: p.price } })); setOpen(true); };
  const change = (k, d) => setCart((c) => { const e = c[k]; if (!e) return c; const n = e.n + d; const { [k]: _, ...rest } = c; return n > 0 ? { ...rest, [k]: { ...e, n } } : rest; });
  const items = Object.entries(cart).filter(([, e]) => e && typeof e === "object").map(([k, e]) => ({ k, n: e.n, v: e.v, p: { name: e.name, price: e.price } }));
>>>>>>> 49ce814d93ff242f01c2e3c040283de88ae77014
  const count = items.reduce((s, i) => s + i.n, 0);
  const total = items.reduce((s, i) => s + i.p.price * i.n, 0);
  return <Ctx.Provider value={{ items, count, total, add, change, clear, open, setOpen }}>{children}</Ctx.Provider>;
}

export function CartButton() {
  const { count, setOpen } = useCart();
  return <button onClick={() => setOpen(true)} className="btn btn-line whitespace-nowrap">Carrinho ({count})</button>;
}

const ENTREGA = ["Motoboy da loja", "Uber", "Retirada na loja"];
const PAGTO = ["Pix", "Dinheiro", "Cartão na entrega"];
const HINT = { "Motoboy da loja": "A taxa do motoboy é combinada no WhatsApp.", Uber: "O valor da corrida de Uber é combinado no WhatsApp." };

export function CartDrawer() {
  const { items, count, total, change, clear, open, setOpen } = useCart();
  const router = useRouter();
  const [f, setF] = useState({ nome: "", tipo: ENTREGA[0], end: "", pag: PAGTO[0], obs: "" });
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  useEffect(() => { if (count > 0) setSent(false); }, [count]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const entrega = f.tipo !== "Retirada na loja";

  const send = async () => {
    if (!f.nome.trim()) return setErr("Informe seu nome.");
    if (entrega && !f.end.trim()) return setErr("Informe o endereço de entrega.");
    setErr(""); setSending(true);
    const w = window.open("about:blank", "_blank"); // abre já, para o celular não bloquear
    const agg = {};
    items.forEach(({ slug, n }) => { agg[slug] = (agg[slug] || 0) + n; });
    // reserva o estoque no banco (confere e baixa de uma vez; se faltar, nada é baixado)
    const { error } = await supabase.rpc("reserve_stock", { items: Object.entries(agg).map(([slug, n]) => ({ slug, n })) });
    setSending(false);
    if (error) {
      if (w) w.close();
      const m = /sem_estoque:([\w-]+)/.exec(error.message || "");
      const it = m && items.find((i) => i.slug === m[1]);
      setErr(it ? `"${it.p.name}" não tem estoque suficiente. Diminua a quantidade ou remova o item.` : "Não foi possível enviar o pedido. Tente de novo.");
      router.refresh();
      return;
    }
    let t = `*Novo pedido — ${site.name}*\n\n*Cliente:* ${f.nome.trim()}\n\n*Itens:*\n`;
    items.forEach(({ p, v, n }) => { t += `• ${n}x ${p.name} (${v}) — ${money(p.price * n)}\n`; });
    t += `\n*Total dos produtos:* ${money(total)}\n*Recebimento:* ${f.tipo}\n`;
    if (entrega) t += `*Endereço:* ${f.end.trim()}\n`;
    t += `*Pagamento:* ${f.pag}\n`;
    if (f.obs.trim()) t += `*Obs.:* ${f.obs.trim()}\n`;
    if (HINT[f.tipo]) t += `\n${HINT[f.tipo]}`;
    const url = wa(t);
    clear(); setSent(true); setF({ ...f, obs: "" }); router.refresh();
    if (w) w.location.href = url; else window.location.href = url;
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
          {!items.length ? (sent
            ? <div className="py-10 text-center"><p className="text-lg font-bold text-emerald-400">Pedido enviado!</p><p className="mt-2 text-sm text-zinc-400">O WhatsApp abriu com o seu pedido. Basta enviar a mensagem por lá para a loja confirmar.</p><button className="btn btn-red mt-6" onClick={() => setOpen(false)}>Voltar à loja</button></div>
            : <p className="py-10 text-center text-zinc-500">Seu carrinho está vazio.<br />Adicione produtos para começar.</p>) : <>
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
            <button onClick={send} disabled={sending} className="btn w-full bg-emerald-600 py-3.5 text-base text-white hover:bg-emerald-500 disabled:opacity-60">{sending ? "Enviando..." : "Enviar pedido no WhatsApp"}</button>
          </div>)}
      </aside>
    </>
  );
}
