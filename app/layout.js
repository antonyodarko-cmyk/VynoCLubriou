import "./globals.css";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import AgeGate from "../components/AgeGate";
import Effects from "../components/Effects";
import Icon from "../components/Icons";
import { CartProvider, CartButton, CartDrawer } from "../components/Cart";
import { site, wa } from "../lib/config";
import { getCategories, getWholesale } from "../lib/data";
const font = Bricolage_Grotesque({ subsets: ["latin"] });
export const metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.seoTitle, template: `%s | ${site.name}` }, // páginas internas: "Produtos | VYNO Club"
  description: site.seoDescription,
  applicationName: site.name,
  openGraph: { title: site.seoTitle, description: site.seoDescription, url: site.url, siteName: site.name, locale: "pt_BR", type: "website" },
};
export const dynamic = "force-dynamic";
export default async function Layout({ children }) {
  const [categories, wholesale] = await Promise.all([getCategories(), getWholesale()]);
  return (
    <html lang="pt-BR">
      <body className={font.className}><CartProvider wholesale={wholesale}>
        {site.ageGate && <AgeGate />}
        <div className="aviso flex flex-wrap items-center justify-center gap-x-5 gap-y-0.5 bg-white px-4 py-1.5 text-center text-xs font-semibold text-black">
          {site.aviso.split("·").map((t, i) => <span key={i} className="inline-flex items-center gap-1.5"><Icon n={["truck", "whatsapp"][i] || "check"} className="h-3.5 w-3.5" />{t.trim()}</span>)}
        </div>
        <header id="topbar" className="sticky top-0 z-20 border-b border-line bg-ink/90 backdrop-blur">
          <div className="wrap flex h-16 items-center gap-4">
            <Link href="/" aria-label={site.name} className="shrink-0"><img src="/logo-vyno-nav.png" alt={site.name} width="846" height="125" className="logo-nav h-6 w-auto sm:h-7" /></Link>
            <form action="/produtos" className="relative mx-auto min-w-0 max-w-md flex-1">
              <Icon n="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input name="q" placeholder="Buscar produto ou marca..." className="w-full rounded-xl border border-line bg-panel py-2 pl-9 pr-3 text-sm placeholder:text-zinc-500" />
            </form>
            <Link href="/produtos" className="hidden text-sm font-medium hover:text-brand sm:block">Todos os produtos</Link>
            <CartButton />
          </div>
          <nav className="border-t border-line"><div className="wrap flex justify-center gap-6 py-2 text-xs text-zinc-400">
            <Link href="/produtos?ordem=novidades" className="inline-flex items-center gap-1.5 hover:text-white"><Icon n="sparkles" className="h-3.5 w-3.5" />Reposição e Novidades</Link>
            {categories.map((c) => <Link key={c.slug} href={`/produtos?categoria=${c.slug}`} className="hover:text-white">{c.name}</Link>)}
          </div></nav>
        </header>
        <main>{children}</main>
        <footer className="mt-20 border-t border-line bg-ink text-zinc-400">
          <div className="wrap grid gap-8 py-12 sm:grid-cols-4">
            <div><img src="/logo.png" alt={site.name} className="h-16 w-16 rounded-full ring-1 ring-white/15" /><p className="mt-3 flex items-start gap-2 text-sm"><Icon n="pin" className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" />{site.endereco}</p><p className="mt-1.5 flex items-start gap-2 text-sm"><Icon n="clock" className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" />{site.horario}</p></div>
            <div><p className="font-semibold text-white">Categorias</p><ul className="mt-2 space-y-1 text-sm">{categories.map((c) => <li key={c.slug}><Link href={`/produtos?categoria=${c.slug}`} className="hover:text-white">{c.name}</Link></li>)}</ul></div>
            <div><p className="font-semibold text-white">Atendimento</p><a href={wa()} target="_blank" rel="noopener" className="mt-2 flex items-center gap-2 text-sm hover:text-white"><Icon n="whatsapp" className="h-4 w-4 text-emerald-400" />WhatsApp</a></div>
            <div><p className="font-semibold text-white">Pagamento</p><p className="mt-2 flex items-start gap-2 text-sm"><Icon n="card" className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" /><span>{site.payment} O pedido é confirmado pelo WhatsApp.</span></p><p className="mt-2 flex items-center gap-2 text-sm text-zinc-300"><Icon n="truck" className="h-4 w-4 shrink-0" />Entrega em {site.city}</p><p className="mt-1.5 flex items-center gap-2 text-sm text-zinc-300"><Icon n="shield" className="h-4 w-4 shrink-0" />Garantia de {site.warranty}</p></div>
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
