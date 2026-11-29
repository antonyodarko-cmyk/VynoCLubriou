import "./globals.css";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import AgeGate from "../components/AgeGate";
import Effects from "../components/Effects";
import { CartProvider, CartButton, CartDrawer } from "../components/Cart";
import { site, wa } from "../lib/config";
import { getCategories } from "../lib/data";
const font = Bricolage_Grotesque({ subsets: ["latin"] });
export const metadata = {
  metadataBase: new URL(site.url),
  title: `${site.name} — ${site.tagline}`,
  description: site.description,
  openGraph: { title: `${site.name} — ${site.tagline}`, description: site.description },
};
export const dynamic = "force-dynamic";
export default async function Layout({ children }) {
  const categories = await getCategories();
  return (
    <html lang="pt-BR">
      <body className={font.className}><CartProvider>
        {site.ageGate && <AgeGate />}
        <div className="aviso bg-white py-1.5 text-center text-xs font-semibold text-black">{site.aviso}</div>
        <header id="topbar" className="sticky top-0 z-20 border-b border-line bg-ink/90 backdrop-blur">
          <div className="wrap flex h-16 items-center gap-4">
            <Link href="/" aria-label={site.name} className="shrink-0"><img src="/logo-vyno-nav.png" alt={site.name} width="846" height="125" className="logo-nav h-6 w-auto sm:h-7" /></Link>
            <form action="/produtos" className="mx-auto min-w-0 max-w-md flex-1">
              <input name="q" placeholder="Buscar produto ou marca..." className="w-full rounded-xl border border-line bg-panel px-3 py-2 text-sm placeholder:text-zinc-500" />
            </form>
            <Link href="/produtos" className="hidden text-sm font-medium hover:text-brand sm:block">Todos os produtos</Link>
            <CartButton />
          </div>
          <nav className="border-t border-line"><div className="wrap flex justify-center gap-6 py-2 text-xs text-zinc-400">
            <Link href="/produtos?ordem=novidades" className="hover:text-white">Reposição e Novidades</Link>
            {categories.map((c) => <Link key={c.slug} href={`/produtos?categoria=${c.slug}`} className="hover:text-white">{c.name}</Link>)}
          </div></nav>
        </header>
        <main>{children}</main>
        <footer className="mt-20 border-t border-line bg-ink text-zinc-400">
          <div className="wrap grid gap-8 py-12 sm:grid-cols-4">
            <div><img src="/logo.png" alt={site.name} className="h-16 w-16 rounded-full ring-1 ring-white/15" /><p className="mt-2 text-sm">{site.endereco}</p><p className="text-sm">{site.horario}</p></div>
            <div><p className="font-semibold text-white">Categorias</p><ul className="mt-2 space-y-1 text-sm">{categories.map((c) => <li key={c.slug}><Link href={`/produtos?categoria=${c.slug}`} className="hover:text-white">{c.name}</Link></li>)}</ul></div>
            <div><p className="font-semibold text-white">Atendimento</p><a href={wa()} target="_blank" rel="noopener" className="mt-2 block text-sm hover:text-white">WhatsApp</a></div>
            <div><p className="font-semibold text-white">Pagamento</p><p className="mt-2 text-sm">{site.payment} O pedido é confirmado pelo WhatsApp.</p><p className="mt-2 text-sm text-zinc-300">Entrega em {site.city} · Garantia de {site.warranty}</p></div>
          </div>
          <div className="border-t border-line py-4 text-center text-xs">
            {site.notice && <p className="mb-1 text-zinc-200">{site.notice}</p>}
            <p>© {new Date().getFullYear()} {site.name}. Todos os direitos reservados.</p>
          </div>
        </footer>
      <CartDrawer /><Effects /></CartProvider></body>
    </html>
  );
}
