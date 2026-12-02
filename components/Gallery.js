"use client";
import { useRef, useState } from "react";
import Icon from "./Icons";
// Galeria de fotos do produto: foto grande + miniaturas, setas e deslizar o dedo no celular.
export default function Gallery({ images, name }) {
  const [i, setI] = useState(0);
  const x0 = useRef(null);
  const n = images.length;
  if (!n) return <div className="flex aspect-square items-center justify-center rounded-2xl bg-white"><span className="text-9xl font-extrabold text-black/20">{name[0]}</span></div>;
  const go = (k) => setI(((k % n) + n) % n);
  const swipe = (e) => {
    if (x0.current == null || n < 2) return;
    const dx = e.changedTouches[0].clientX - x0.current; x0.current = null;
    if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
  };
  const arrow = "absolute top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white backdrop-blur transition hover:bg-black active:scale-90";
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-white" onTouchStart={(e) => { x0.current = e.touches[0].clientX; }} onTouchEnd={swipe}>
        <img key={i} src={images[i]} alt={`${name} — foto ${i + 1}`} className="gal-img h-full w-full object-contain" />
        {n > 1 && <>
          <button type="button" aria-label="Foto anterior" onClick={() => go(i - 1)} className={`${arrow} left-2`}><Icon n="left" className="h-5 w-5" /></button>
          <button type="button" aria-label="Próxima foto" onClick={() => go(i + 1)} className={`${arrow} right-2`}><Icon n="right" className="h-5 w-5" /></button>
          <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white">{i + 1}/{n}</span>
        </>}
      </div>
      {n > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((src, k) => (
            <button key={src + k} type="button" onClick={() => setI(k)} aria-label={`Ver foto ${k + 1}`} aria-current={k === i}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-white transition ${k === i ? "border-white" : "border-transparent opacity-60 hover:opacity-100"}`}>
              <img src={src} alt="" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
