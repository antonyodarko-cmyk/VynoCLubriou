"use client";
import { usePathname } from "next/navigation";
// Faz a página aparecer suavemente a cada navegação (home → produtos → produto…).
// O /admin fica de fora de propósito: o painel usa uma tela cheia (position: fixed) e
// qualquer animação de movimento em volta dele faz o painel "sumir" (ver globals.css).
export default function Template({ children }) {
  const path = usePathname() || "";
  return <div className={path.startsWith("/admin") ? "" : "page-in"}>{children}</div>;
}
