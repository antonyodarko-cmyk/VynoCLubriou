"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { money, slugify } from "../../lib/products";

const empty = { name: "", brand: "", category: "", spec: "", price: "", old_price: "", variants: "", qty: 0, is_new: false, active: true, description: "", image: "" };
const inp = "mt-1 w-full rounded-xl border border-line bg-panel px-3 py-2.5 text-sm text-zinc-100";
const lbl = "block text-xs font-semibold text-zinc-400";
const num = (v) => Number(String(v).replace(",", "."));

export default function Admin() {
  const [session, setSession] = useState(undefined);
  const [list, setList] = useState([]);
  const [edit, setEdit] = useState(null);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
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
  useEffect(() => { if (session) load(); }, [session]);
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
  const upload = async (file) => {
    setBusy(true); setMsg("");
    try {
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
      const url = supabase.storage.from("produtos").getPublicUrl(path).data.publicUrl;
      setEdit((e) => ({ ...e, image: url }));
    } catch (err) { setMsg("Erro na foto: " + (err.message || err)); }
    setBusy(false);
  };
  const save = async () => {
    if (!edit.name.trim() || !edit.price) return setMsg("Informe nome e preço.");
    const row = {
      name: edit.name.trim(), brand: edit.brand.trim(), category: edit.category.trim() || "Geral", spec: edit.spec.trim(),
      price: num(edit.price), old_price: edit.old_price ? num(edit.old_price) : null,
      variants: edit.variants.split(",").map((s) => s.trim()).filter(Boolean),
      qty: Math.max(0, parseInt(edit.qty) || 0), is_new: edit.is_new, active: edit.active,
      description: edit.description.trim(), image: edit.image,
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

  if (session === undefined) return shell(<p className="p-6 text-zinc-500">Carregando...</p>);
  if (!session) return shell(
    <form onSubmit={entrar} className="mx-auto max-w-sm space-y-3 p-6">
      <h1 className="text-2xl font-extrabold text-brand">Painel da loja</h1>
      <label className={lbl}>E-mail<input type="email" required autoComplete="username" className={inp} value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} /></label>
      <label className={lbl}>Senha<input type="password" required autoComplete="current-password" className={inp} value={login.senha} onChange={(e) => setLogin({ ...login, senha: e.target.value })} /></label>
      {msg && <p className="text-sm text-amber-400">{msg}</p>}
      <button className="btn btn-main w-full">Entrar</button>
    </form>
  );

  if (edit) return shell(
    <div className="mx-auto max-w-lg space-y-3 p-4 pb-16">
      <h2 className="text-xl font-extrabold">{edit.id ? "Editar produto" : "Novo produto"}</h2>
      <label className={lbl}>Foto (câmera ou galeria)
        <input type="file" accept="image/*" className="mt-1 block w-full text-sm" onChange={(e) => e.target.files[0] && upload(e.target.files[0])} />
      </label>
      {busy && <p className="text-sm text-zinc-400">Enviando foto...</p>}
      {edit.image && <img src={edit.image} alt="" className="h-36 rounded-xl bg-white object-contain" />}
      {F("name", "Nome")}{F("brand", "Marca")}{F("category", "Categoria")}{F("spec", "Detalhe curto")}
      {F("price", "Preço (R$)", { inputMode: "decimal" })}{F("old_price", "Preço antigo (opcional)", { inputMode: "decimal" })}
      {F("variants", "Opções, separadas por vírgula (ex: Azul, Preto)")}
      {F("qty", "Quantidade em estoque", { type: "number", inputMode: "numeric", min: 0 })}
      <label className={lbl}>Descrição<textarea rows={3} className={inp} value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.is_new} onChange={(e) => setEdit({ ...edit, is_new: e.target.checked })} />Aparece em Reposição e Novidades</label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} />Visível no site</label>
      {msg && <p className="text-sm text-amber-400">{msg}</p>}
      <button onClick={save} disabled={busy} className="btn btn-main w-full py-3">Salvar</button>
      <button onClick={() => { setEdit(null); setMsg(""); }} className="btn btn-line w-full py-3">Cancelar</button>
      {edit.id && <button onClick={remove} className="w-full py-2 text-sm text-red-400">Excluir produto</button>}
    </div>
  );

  const shown = list.filter((p) => `${p.name} ${p.brand}`.toLowerCase().includes(q.toLowerCase()));
  return shell(
    <div className="mx-auto max-w-2xl pb-20">
      <header className="sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-ink/95 p-3 backdrop-blur">
        <input className={inp + " mt-0"} placeholder="Buscar produto" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn btn-main whitespace-nowrap" onClick={() => setEdit({ ...empty })}>+ Novo</button>
      </header>
      {msg && <p className="p-3 text-sm text-amber-400">{msg}</p>}
      <ul className="divide-y divide-line">
        {shown.map((p) => (
          <li key={p.id} className={`flex gap-3 p-3 ${p.active ? "" : "opacity-50"}`}>
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-white">{p.image && <img src={p.image} alt="" className="h-full w-full object-contain" />}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{p.name}</p>
              <p className="text-xs text-zinc-500">{money(Number(p.price))} · {p.category}{!p.active && " · oculto"}</p>
              <div className="mt-2 flex items-center gap-2">
                <button className="h-9 w-9 rounded-full border border-line" onClick={() => patch(p, { qty: Math.max(0, p.qty - 1) })} aria-label="Diminuir estoque">−</button>
                <span className="w-10 text-center font-bold">{p.qty}</span>
                <button className="h-9 w-9 rounded-full border border-line" onClick={() => patch(p, { qty: p.qty + 1 })} aria-label="Aumentar estoque">+</button>
                <button className="ml-auto text-sm font-semibold text-brand" onClick={() => setEdit({ ...p, variants: (p.variants || []).join(", "), old_price: p.old_price ?? "" })}>Editar</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {!shown.length && <p className="p-6 text-center text-zinc-500">Nenhum produto. Toque em “+ Novo”.</p>}
      <footer className="fixed inset-x-0 bottom-0 flex justify-between border-t border-line bg-ink p-3 text-sm">
        <button onClick={exportar} className="text-zinc-400">Exportar backup</button>
        <button onClick={() => supabase.auth.signOut()} className="text-zinc-400">Sair</button>
      </footer>
    </div>
  );
}
