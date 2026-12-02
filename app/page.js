import Link from "next/link";
import ProductCard from "../components/ProductCard";
import Icon from "../components/Icons";
import { site, wa } from "../lib/config";
import { getProducts } from "../lib/data";
export const dynamic = "force-dynamic";
export default async function Home() {
  const products = await getProducts();
  const news = products.filter((p) => p.isNew);
  return (
    <>
      <section className="bg-[radial-gradient(60%_90%_at_15%_0%,rgb(var(--brand)/.07),transparent)]">
        <div className="wrap pb-10 pt-14 sm:pt-20 md:grid md:grid-cols-[1.2fr_1fr] md:items-center md:gap-8">
          <div className="hero-in">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel px-3 py-1 text-xs text-zinc-300"><Icon n="badge" className="h-3.5 w-3.5 text-white" />Produtos Originais</span>
          <h1 className="mt-4 max-w-xl text-4xl font-extrabold leading-tight sm:text-6xl">{site.tagline}</h1>
          <p className="mt-4 max-w-md text-zinc-400">{site.description}</p>
          <div className="mt-7 flex gap-3">
            <Link href="/produtos" className="btn btn-main">Ver produtos</Link>
            <Link href="/produtos?ordem=novidades" className="btn btn-line">Novidades</Link>
          </div>
          </div>
          <div className="glow hidden w-full max-w-md justify-self-center md:block"><img src="/logo-hero.png" alt={site.name} className="hero-logo w-full" /></div>
        </div>
      </section>
      <section data-reveal className="wrap mt-10">
        <div className="mb-4 flex items-end justify-between"><h2 className="flex items-center gap-2 text-xl font-extrabold"><Icon n="sparkles" className="h-5 w-5 text-zinc-300" />Reposição e Novidades!</h2><Link href="/produtos?ordem=novidades" className="text-xs text-zinc-400 hover:text-white">Ver a lista</Link></div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">{news.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
      </section>
      <section data-reveal className="wrap mt-12">
        <div className="mb-4 flex items-end justify-between"><div><h2 className="flex items-center gap-2 text-xl font-extrabold"><Icon n="bag" className="h-5 w-5 text-zinc-300" />Todos os produtos</h2><p className="text-xs text-zinc-500">{products.length} produtos disponíveis</p></div><Link href="/produtos" className="text-xs text-zinc-400 hover:text-white">Buscar e filtrar</Link></div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">{products.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
      </section>
      <section data-reveal className="wrap mt-12">
        <div className="rounded-2xl border border-white/20 bg-gradient-to-r from-white/10 to-panel p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15"><Icon n="truck" className="h-6 w-6" /></span>
          <h2 className="mt-3 text-xl font-extrabold">Entrega em {site.city}</h2>
          <p className="mt-2 text-sm text-zinc-400">A taxa de entrega é combinada no WhatsApp, junto com o pedido.</p>
          <a href={wa()} target="_blank" rel="noopener" className="btn btn-main mt-5 gap-2"><Icon n="whatsapp" className="h-4 w-4" />Falar no WhatsApp</a>
        </div>
      </section>
    </>
  );
}
