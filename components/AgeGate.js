"use client";
import { useEffect, useState } from "react";
import { site } from "../lib/config";
export default function AgeGate() {
  const [open, setOpen] = useState(false);
  const [no, setNo] = useState(false);
  useEffect(() => { try { if (!localStorage.getItem("age-ok")) setOpen(true); } catch { setOpen(true); } }, []);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);
  if (!open) return null;
  const yes = () => { try { localStorage.setItem("age-ok", "1"); } catch {} setOpen(false); };
  return (
    <div className="gate-bg fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md" role="dialog" aria-modal="true">
      <div className="gate-box w-full max-w-md rounded-3xl border border-line bg-panel p-8 text-center">
        <img src="/logo.png" alt={site.name} className="mx-auto h-24 w-24 rounded-full ring-1 ring-white/15" />
        {no ? <>
          <h2 className="mt-4 text-2xl font-extrabold">Acesso não permitido</h2>
          <p className="mt-2 text-sm text-zinc-400">O conteúdo desta loja é destinado apenas a maiores de 18 anos.</p>
          <button onClick={() => setNo(false)} className="btn btn-line mt-6 w-full py-3">Voltar</button>
        </> : <>
          <h2 className="mt-4 text-2xl font-extrabold">Você tem 18 anos ou mais?</h2>
          <p className="mt-2 text-sm text-zinc-400">{site.idadeTexto}</p>
          <button onClick={yes} className="btn btn-main mt-6 w-full py-3">Sim, sou maior de 18</button>
          <button onClick={() => setNo(true)} className="btn btn-line mt-3 w-full py-3">Não</button>
        </>}
        {site.notice && <p className="mt-5 text-xs text-zinc-500">{site.notice}</p>}
      </div>
    </div>
  );
}
