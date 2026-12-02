"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import Icon from "../../components/Icons";
import { money, slugify, SPEC_FIELDS, flavorsOf, totalQty, imagesOf, tagsOf, specsOf, specLine } from "../../lib/products";

const empty = {
  name: "", brand: "", category: "", price: "", old_price: "",
  images: [], tags: [], tagInput: "",
  specs: { puffs: "", nicotina: "", bateria: "", recarregavel: "" },
  flavors: [{ name: "", qty: 0 }],
  is_new: false, active: true,
};
// transforma uma linha do banco no formulário de edição
const toForm = (p) => ({
  id: p.id, name: p.name || "", brand: p.brand || "", category: p.category || "", price: p.price ?? "", old_price: p.old_price ?? "",
  images: imagesOf(p), tags: tagsOf(p), tagInput: "", specs: specsOf(p),
  flavors: flavorsOf(p).map((f) => ({ name: f.name, qty: f.qty })),
  is_new: !!p.is_new, active: p.active !== false,
});
// inpRow = campo para ficar numa LINHA ao lado de outros (sem w-full, senão ele briga com a largura dos vizinhos)
const inpRow = "rounded-xl border border-line bg-panel px-3 py-2.5 text-sm text-zinc-100";
const inp = "mt-1 w-full " + inpRow;
const lbl = "block text-xs font-semibold text-zinc-400";
const num = (v) => Number(String(v).replace(",", "."));

export default function Admin() {
  const [session, setSession] = useState(undefined);
  const [list, setList] = useState([]);
  const [edit, setEdit] = useState(null);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState(null); // produto com a lista de sabores aberta
  // desconto de atacado (tabela "settings", chave "atacado")
  const [atac, setAtac] = useState({ active: false, percent: "10", minQty: "10" });
  const [atacOpen, setAtacOpen] = useState(false);
  const [atacMsg, setAtacMsg] = useState({ ok: true, t: "" });
  const [login, setLogin] = useState({ email: "", senha: "" });

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  const load = async () => {
    const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    if (error) setMsg(error.message); else setList(data);
  };
  const loadAtac = async () => {
    const { data } = await supabase.from("settings").select("value").eq("key", "atacado").maybeSingle();
    const v = data?.value;
    if (v) setAtac({ active: !!v.active, percent: String(v.percent ?? 10).replace(".", ","), minQty: String(v.minQty ?? 10) });
  };
  useEffect(() => { if (session) { load(); loadAtac(); } }, [session]);
  const saveAtac = async () => {
    const percent = num(atac.percent || 0), minQty = parseInt(atac.minQty);
    if (!(percent >= 0 && percent <= 100)) return setAtacMsg({ ok: false, t: "O desconto precisa ser um número entre 0 e 100." });
    if (!(minQty >= 1)) return setAtacMsg({ ok: false, t: "Informe a partir de quantas unidades o desconto vale (ex.: 10)." });
    if (atac.active && percent <= 0) return setAtacMsg({ ok: false, t: "Para ativar, informe a porcentagem de desconto." });
    const { error } = await supabase.from("settings").upsert({ key: "atacado", value: { active: atac.active, percent, minQty }, updated_at: new Date().toISOString() });
    if (error) return setAtacMsg({ ok: false, t: /settings|relation|schema/i.test(error.message) ? "Falta rodar o SQL “supabase-atualizacao-atacado.sql” no Supabase." : error.message });
    setAtac({ active: atac.active, percent: String(percent).replace(".", ","), minQty: String(minQty) });
    setAtacMsg({ ok: true, t: atac.active ? "Salvo! O desconto de atacado já vale no site." : "Salvo! O desconto de atacado está desativado." });
  };
  const entrar = async (e) => {
    e.preventDefault(); setMsg("");
    const { error } = await supabase.auth.signInWithPassword({ email: login.email, password: login.senha });
    if (error) setMsg("E-mail ou senha incorretos.");
  };
  const patch = async (p, changes) => {
    setList((l) => l.map((x) => (x.id === p.id ? { ...x, ...changes } : x)));
    const { error } = await supabase.from("products").update(changes).eq("id", p.id);
    if (error) { setMsg(error.message); load(); }
  };
  // +1 / -1 no estoque de um sabor (direto na lista)
  const bump = (p, k, d) => {
    const fl = flavorsOf(p).map((f) => ({ ...f }));
    fl[k].qty = Math.max(0, fl[k].qty + d);
    patch(p, { flavors: fl, variants: fl.map((f) => f.name), qty: fl.reduce((s, f) => s + f.qty, 0) });
  };

  // ---- fotos ----
  const sendPhoto = async (file) => {
    const img = await createImageBitmap(file);
    const s = Math.min(1, 900 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.82));
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}.jpg`;
    const { error } = await supabase.storage.from("produtos").upload(path, blob, { contentType: "image/jpeg" });
    if (error) throw error;
    return supabase.storage.from("produtos").getPublicUrl(path).data.publicUrl;
  };
  const upload = async (files) => {
    setBusy(true); setMsg("");
    try {
      for (const file of files) {
        const url = await sendPhoto(file);
        setEdit((e) => ({ ...e, images: [...e.images, url] }));
      }
    } catch (err) { setMsg("Erro na foto: " + (err.message || err)); }
    setBusy(false);
  };
  const dropPhoto = (k) => setEdit((e) => ({ ...e, images: e.images.filter((_, j) => j !== k) }));
  const coverPhoto = (k) => setEdit((e) => ({ ...e, images: [e.images[k], ...e.images.filter((_, j) => j !== k)] }));

  // ---- tags ----
  const addTag = () => setEdit((e) => {
    const t = e.tagInput.trim();
    if (!t || e.tags.some((x) => x.toLowerCase() === t.toLowerCase())) return { ...e, tagInput: "" };
    return { ...e, tags: [...e.tags, t], tagInput: "" };
  });
  const dropTag = (k) => setEdit((e) => ({ ...e, tags: e.tags.filter((_, j) => j !== k) }));

  // ---- sabores ----
  const setFlavor = (k, changes) => setEdit((e) => ({ ...e, flavors: e.flavors.map((f, j) => (j === k ? { ...f, ...changes } : f)) }));
  const addFlavor = () => setEdit((e) => ({ ...e, flavors: [...e.flavors, { name: "", qty: 0 }] }));
  const dropFlavor = (k) => setEdit((e) => ({ ...e, flavors: e.flavors.filter((_, j) => j !== k) }));

  const save = async () => {
    const miss = [];
    if (!edit.name.trim()) miss.push("Nome");
    if (!edit.price) miss.push("Preço");
    if (!edit.brand.trim()) miss.push("Marca");
    SPEC_FIELDS.forEach(([k, label]) => { if (!String(edit.specs[k] || "").trim()) miss.push(label); });
    if (miss.length) return setMsg("Preencha: " + miss.join(", ") + ".");
    const fl = edit.flavors.map((f) => ({ name: f.name.trim(), qty: Math.max(0, parseInt(f.qty) || 0) })).filter((f) => f.name);
    if (!fl.length) return setMsg("Adicione pelo menos um sabor (com a quantidade em estoque).");
    if (new Set(fl.map((f) => f.name.toLowerCase())).size !== fl.length) return setMsg("Tem dois sabores com o mesmo nome.");
    const specs = Object.fromEntries(SPEC_FIELDS.map(([k]) => [k, edit.specs[k].trim()]));
    const row = {
      name: edit.name.trim(), brand: edit.brand.trim(), category: edit.category.trim() || "Geral",
      spec: specLine(specs), // linha curta dos cards, montada sozinha a partir das especificações
      price: num(edit.price), old_price: edit.old_price ? num(edit.old_price) : null,
      flavors: fl, variants: fl.map((f) => f.name), qty: fl.reduce((s, f) => s + f.qty, 0), // qty = total dos sabores
      images: edit.images, image: edit.images[0] || "", tags: edit.tags, specs,
      is_new: edit.is_new, active: edit.active,
    };
    const { error } = edit.id
      ? await supabase.from("products").update(row).eq("id", edit.id)
      : await supabase.from("products").insert({ ...row, slug: `${slugify(row.name)}-${Math.random().toString(36).slice(2, 6)}` });
    if (error) return setMsg(error.message);
    setEdit(null); setMsg(""); load();
  };
  const remove = async () => {
    if (!confirm("Excluir este produto de vez?")) return;
    const { error } = await supabase.from("products").delete().eq("id", edit.id);
    if (error) return setMsg(error.message);
    setEdit(null); load();
  };
  const exportar = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(list, null, 2)], { type: "application/json" }));
    a.download = "produtos-backup.json"; a.click();
  };
  const shell = (c) => <div className="fixed inset-0 z-[200] overflow-auto bg-ink text-zinc-100">{c}</div>;
  const F = (k, label, props = {}) => (
    <label className={lbl}>{label}<input className={inp} value={edit[k]} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} {...props} /></label>
  );
  const S = (k, label, ph) => (
    <label className={lbl}>{label} *<input className={inp} value={edit.specs[k]} placeholder={`ex: ${ph}`} onChange={(e) => setEdit({ ...edit, specs: { ...edit.specs, [k]: e.target.value } })} /></label>
  );
  const box = "space-y-3 rounded-2xl border border-line p-3";

  if (session === undefined) return shell(<p className="p-6 text-zinc-500">Carregando...</p>);
  if (!session) return shell(
    <form onSubmit={entrar} className="mx-auto max-w-sm space-y-3 p-6">
      <h1 className="text-2xl font-extrabold text-brand">Painel da loja</h1>
      <label className={lbl}>E-mail<input type="email" required autoComplete="username" className={inp} value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} /></label>
      <label className={lbl}>Senha<input type="password" required autoComplete="current-password" className={inp} value={login.senha} onChange={(e) => setLogin({ ...login, senha: e.target.value })} /></label>
      {msg && <p className="text-sm text-zinc-200">{msg}</p>}
      <button className="btn btn-main w-full">Entrar</button>
    </form>
  );

  if (edit) {
    const total = edit.flavors.reduce((s, f) => s + (parseInt(f.qty) || 0), 0);
    return shell(
      <div className="mx-auto max-w-lg space-y-4 p-4 pb-16">
        <h2 className="text-xl font-extrabold">{edit.id ? "Editar produto" : "Novo produto"}</h2>

        <div className={box}>
          <p className={lbl}>Fotos — a primeira é a capa (aparece nos cards)</p>
          <div className="grid grid-cols-3 gap-2">
            {edit.images.map((src, k) => (
              <div key={src} className="relative aspect-square overflow-hidden rounded-xl bg-white">
                <img src={src} alt="" className="h-full w-full object-contain" />
                {k === 0 && <span className="absolute left-1 top-1 rounded-full bg-black px-2 py-0.5 text-[10px] font-bold text-white">Capa</span>}
                <button type="button" onClick={() => dropPhoto(k)} aria-label="Remover foto" className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white"><Icon n="x" className="h-3.5 w-3.5" /></button>
                {k > 0 && <button type="button" onClick={() => coverPhoto(k)} className="absolute inset-x-1 bottom-1 rounded-full bg-black/75 py-0.5 text-[10px] font-semibold text-white">Tornar capa</button>}
              </div>
            ))}
            <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line text-center text-xs text-zinc-400 transition hover:border-white hover:text-white">
              <Icon n="plus" className="h-5 w-5" />Adicionar fotos
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { const fs = [...e.target.files]; e.target.value = ""; if (fs.length) upload(fs); }} />
            </label>
          </div>
          {busy && <p className="text-sm text-zinc-400">Enviando fotos...</p>}
        </div>

        <div className={box}>
          {F("name", "Nome *")}{F("category", "Categoria")}
          {F("price", "Preço (R$) *", { inputMode: "decimal" })}{F("old_price", "Preço antigo (opcional)", { inputMode: "decimal" })}
        </div>

        <div className={box}>
          <p className={lbl}>Tags (pequenas, aparecem acima do nome do produto)</p>
          {edit.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {edit.tags.map((t, k) => <span key={t} className="tag gap-1.5">{t}<button type="button" onClick={() => dropTag(k)} aria-label={`Remover tag ${t}`} className="text-zinc-400 hover:text-white"><Icon n="x" className="h-3 w-3" /></button></span>)}
            </div>
          )}
          <div className="flex gap-2">
            <input className={inpRow + " min-w-0 flex-1"} value={edit.tagInput} maxLength={24} placeholder="ex: -30% OFF, Ignite, Em estoque"
              onChange={(e) => setEdit({ ...edit, tagInput: e.target.value })}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(); } }} />
            <button type="button" onClick={addTag} className="btn btn-line shrink-0">Adicionar</button>
          </div>
        </div>

        <div className={box}>
          <p className={lbl}>Especificações (todas obrigatórias)</p>
          {F("brand", "Marca *")}
          {SPEC_FIELDS.map(([k, label, ph]) => <div key={k}>{S(k, label, ph)}</div>)}
        </div>

        <div className={box}>
          <p className={lbl}>Sabores e estoque de cada um</p>
          <div className="space-y-2">
            {edit.flavors.map((f, k) => (
              <div key={k} className="flex items-center gap-2">
                <input className={inpRow + " min-w-0 flex-1"} value={f.name} placeholder="Nome do sabor (ex: Uva Ice)" onChange={(e) => setFlavor(k, { name: e.target.value })} />
                <input type="number" min={0} inputMode="numeric" aria-label="Estoque" className={inpRow + " w-20 shrink-0"} value={f.qty} onChange={(e) => setFlavor(k, { qty: e.target.value })} />
                <button type="button" onClick={() => dropFlavor(k)} aria-label="Remover sabor" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line text-zinc-400 transition hover:border-white hover:text-white"><Icon n="x" className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          <button type="button" onClick={addFlavor} className="btn btn-line w-full gap-2"><Icon n="plus" className="h-4 w-4" />Adicionar sabor</button>
          <p className="text-xs text-zinc-500">Estoque total: <b className="text-zinc-300">{total}</b>. Sabor com quantidade 0 aparece riscado no site. Se o produto não tem sabores, use um só (ex: “Único”).</p>
        </div>

        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.is_new} onChange={(e) => setEdit({ ...edit, is_new: e.target.checked })} />Aparece em Reposição e Novidades</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} />Visível no site</label>
        {msg && <p className="text-sm text-zinc-200" role="alert">{msg}</p>}
        <button onClick={save} disabled={busy} className="btn btn-main w-full py-3">Salvar</button>
        <button onClick={() => { setEdit(null); setMsg(""); }} className="btn btn-line w-full py-3">Cancelar</button>
        {edit.id && <button onClick={remove} className="w-full py-2 text-sm text-red-400">Excluir produto</button>}
      </div>
    );
  }

  const shown = list.filter((p) => `${p.name} ${p.brand}`.toLowerCase().includes(q.toLowerCase()));
  return shell(
    <div className="mx-auto max-w-2xl pb-20">
      <header className="sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-ink/95 p-3 backdrop-blur">
        <input className={inp + " mt-0"} placeholder="Buscar produto" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn btn-main whitespace-nowrap" onClick={() => { setMsg(""); setEdit({ ...empty }); }}>+ Novo</button>
      </header>
      {msg && <p className="p-3 text-sm text-zinc-200">{msg}</p>}
      <section className="m-3 rounded-2xl border border-line">
        <button type="button" onClick={() => setAtacOpen(!atacOpen)} aria-expanded={atacOpen} className="flex w-full items-center justify-between gap-3 p-3 text-left">
          <span className="flex items-center gap-2 text-sm font-semibold"><Icon n="tag" className="h-4 w-4" />Desconto de atacado</span>
          <span className={`text-xs font-bold ${atac.active ? "text-emerald-400" : "text-zinc-500"}`}>{atac.active ? `${atac.percent}% a partir de ${atac.minQty} un.` : "Desativado"}</span>
        </button>
        {atacOpen && (
          <div className="space-y-3 border-t border-line p-3">
            <p className="text-xs text-zinc-500">Quando o cliente leva a quantidade mínima de unidades (somando todos os produtos), a loja dá esse desconto sobre o total do pedido.</p>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={atac.active} onChange={(e) => setAtac({ ...atac, active: e.target.checked })} />Ativar desconto de atacado</label>
            <div className="grid grid-cols-2 gap-3">
              <label className={lbl}>Desconto (%)<input className={inp} inputMode="decimal" value={atac.percent} onChange={(e) => setAtac({ ...atac, percent: e.target.value })} /></label>
              <label className={lbl}>A partir de (unidades)<input className={inp} inputMode="numeric" value={atac.minQty} onChange={(e) => setAtac({ ...atac, minQty: e.target.value })} /></label>
            </div>
            {num(atac.percent) > 0 && num(atac.percent) <= 100 && parseInt(atac.minQty) >= 1 && <p className="text-xs text-zinc-400">Exemplo: um pedido de {money(1000)} com {parseInt(atac.minQty)} ou mais unidades fica {money(1000 - (1000 * num(atac.percent)) / 100)}.</p>}
            {atacMsg.t && <p role="status" className={`text-sm ${atacMsg.ok ? "text-emerald-400" : "text-zinc-200"}`}>{atacMsg.t}</p>}
            <button type="button" onClick={saveAtac} className="btn btn-main w-full">Salvar desconto</button>
          </div>
        )}
      </section>
      <ul className="divide-y divide-line">
        {shown.map((p) => {
          const fl = flavorsOf(p), open = openId === p.id;
          return (
            <li key={p.id} className={`p-3 ${p.active ? "" : "opacity-50"}`}>
              <div className="flex gap-3">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-white">{imagesOf(p)[0] && <img src={imagesOf(p)[0]} alt="" className="h-full w-full object-contain" />}</div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p.name}</p>
                  <p className="text-xs text-zinc-500">{money(Number(p.price))} · {p.category}{!p.active && " · oculto"}</p>
                  <div className="mt-2 flex items-center gap-3 text-sm">
                    <span className="text-zinc-400">Estoque total: <b className="text-white">{totalQty(p)}</b></span>
                    <button className="ml-auto text-sm font-semibold text-brand" onClick={() => { setMsg(""); setEdit(toForm(p)); }}>Editar</button>
                  </div>
                  <button className="mt-1.5 text-xs text-zinc-400 underline underline-offset-2" onClick={() => setOpenId(open ? null : p.id)}>{open ? "Fechar sabores" : `Estoque por sabor (${fl.length})`}</button>
                </div>
              </div>
              {open && (
                <ul className="mt-3 space-y-1.5 rounded-xl border border-line p-2">
                  {fl.map((f, k) => (
                    <li key={f.name} className="flex items-center gap-2 text-sm">
                      <span className={`min-w-0 flex-1 truncate ${f.qty <= 0 ? "text-zinc-500 line-through" : ""}`}>{f.name}</span>
                      <button className="h-8 w-8 rounded-full border border-line" onClick={() => bump(p, k, -1)} aria-label={`Diminuir ${f.name}`}>−</button>
                      <span className="w-8 text-center font-bold">{f.qty}</span>
                      <button className="h-8 w-8 rounded-full border border-line" onClick={() => bump(p, k, 1)} aria-label={`Aumentar ${f.name}`}>+</button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
      {!shown.length && <p className="p-6 text-center text-zinc-500">Nenhum produto. Toque em “+ Novo”.</p>}
      <footer className="fixed inset-x-0 bottom-0 flex justify-between border-t border-line bg-ink p-3 text-sm">
        <button onClick={exportar} className="text-zinc-400">Exportar backup</button>
        <button onClick={() => supabase.auth.signOut()} className="text-zinc-400">Sair</button>
      </footer>
    </div>
  );
}
