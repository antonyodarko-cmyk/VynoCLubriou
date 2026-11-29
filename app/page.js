import Link from "next/link";
import ProductCard from "../components/ProductCard";
import { site, wa } from "../lib/config";
import { getProducts } from "../lib/data";
export const dynamic = "force-dynamic";
const stats = [["Entrega", site.city], ["Produtos", "De marca"], ["Garantia", site.warranty], ["Pagamento", "Pix na hora"]];
export default async function Home() {
  const products = await getProducts();
  const news = products.filter((p) => p.isNew);
  return (
    <>
      <section className="bg-[radial-gradient(60%_90%_at_15%_0%,rgb(var(--brand)/.07),transparent)]">
        <div className="wrap pb-10 pt-14 sm:pt-20 md:grid md:grid-cols-[1.2fr_1fr] md:items-center md:gap-8">
          <div>
          <span className="hero-in inline-flex rounded-full border border-line bg-panel px-3 py-1 text-xs text-zinc-300">Produtos de marca</span>
          <h1 style={{ "--d": "80ms" }} className="hero-in mt-4 max-w-xl text-4xl font-extrabold leading-tight sm:text-6xl">{site.tagline}</h1>
          <p style={{ "--d": "160ms" }} className="hero-in mt-4 max-w-md text-zinc-400">{site.description}</p>
          <div style={{ "--d": "240ms" }} className="hero-in mt-7 flex gap-3">
            <Link href="/produtos" className="btn btn-main">Ver produtos</Link>
            <Link href="/produtos?ordem=novidades" className="btn btn-line">Novidades</Link>
          </div>
          <div style={{ "--d": "320ms" }} className="hero-in mt-10 grid max-w-xl grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-4">
            {stats.map(([k, v]) => <div key={k}><p className="text-xs text-zinc-500">{k}</p><p className="text-sm font-bold">{v}</p></div>)}
          </div>
          </div>
          <img src="/logo-hero.png" alt={site.name} className="hero-float hidden w-full max-w-md justify-self-center md:block" style={{ filter: "drop-shadow(0 0 48px rgb(var(--brand) / 0.10))" }} />
        </div>
      </section>
      <section className="wrap mt-10">
        <div data-reveal className="mb-4 flex items-end justify-between"><h2 className="text-xl font-extrabold">Reposição e Novidades!</h2><Link href="/produtos?ordem=novidades" className="text-xs text-zinc-400 hover:text-white">Ver a lista</Link></div>
        <div className="stagger grid grid-cols-2 gap-3 md:grid-cols-5">{news.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
      </section>
      <section className="wrap mt-12">
        <div data-reveal className="mb-4 flex items-end justify-between"><div><h2 className="text-xl font-extrabold">Todos os produtos</h2><p className="text-xs text-zinc-500">{products.length} produtos disponíveis</p></div><Link href="/produtos" className="text-xs text-zinc-400 hover:text-white">Buscar e filtrar</Link></div>
        <div className="stagger grid grid-cols-2 gap-3 md:grid-cols-5">{products.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
      </section>
      <section className="wrap mt-12">
        <div data-reveal className="rounded-2xl border border-white/20 bg-gradient-to-r from-white/10 to-panel p-8 text-center">
          <h2 className="text-xl font-extrabold">Entrega em {site.city}</h2>
          <p className="mt-2 text-sm text-zinc-400">A taxa de entrega é combinada no WhatsApp, junto com o pedido.</p>
          <a href={wa()} target="_blank" rel="noopener" className="btn btn-main mt-5">Falar no WhatsApp</a>
        </div>
      </section>
    </>
  );
}
