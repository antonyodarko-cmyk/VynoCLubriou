"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Efeitos de JS do site: aparecer ao rolar + sombra no cabeçalho ao rolar a página.
export default function Effects() {
  const path = usePathname();

  // Revela elementos marcados com data-reveal quando entram na tela (refaz a cada página)
  useEffect(() => {
    const root = document.documentElement;
    const els = [...document.querySelectorAll("[data-reveal]:not(.in)")];
    // o que já está visível na abertura não precisa "esperar" nem re-animar — evita piscar
    els.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight * 0.95) el.classList.add("in", "seen"); });
    root.classList.add("fx");
    if (!("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
    els.filter((el) => !el.classList.contains("in")).forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);

  // Cabeçalho ganha sombra depois que a página rola
  useEffect(() => {
    const h = document.getElementById("topbar");
    const f = () => h && h.classList.toggle("scrolled", window.scrollY > 8);
    f();
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);

  return null;
}
