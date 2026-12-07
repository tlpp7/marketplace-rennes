import Link from "next/link";
import CatalogueClient from "@/components/CatalogueClient";
import {getLiveProducts} from "@/modules/catalog/live";
export const dynamic="force-dynamic";
import { getProducts } from "@/modules/catalog/repository";
export default async function Home(){
 let live:Awaited<ReturnType<typeof getLiveProducts>>=[];let unavailable=false;try{live=await getLiveProducts()}catch{unavailable=true}
 return <main>
  <section className="shell rf-marketplace">{unavailable&&<p className="demo-note">Le stock en temps réel est temporairement indisponible.</p>}<CatalogueClient products={[...live,...getProducts()]} liveCount={live.length}/></section>
  <section className="hero shell">
   <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> LA SECONDE MAIN, VERSION RENNAISE</div><h2>Le style tourne.<br/><em>Les belles pièces</em><br/>restent.</h2><p>Des vêtements qui ont déjà une histoire. Une nouvelle façon de chiner et de transmettre son vestiaire, à Rennes.</p>
   <div className="hero-actions"><Link href="/catalogue/" className="button button-dark">Explorer les pièces <span aria-hidden="true">↗</span></Link><Link href="/depot-vente/rennes/" className="button button-plain">Comment déposer <span aria-hidden="true">→</span></Link></div>
   <div className="hero-note">Un projet local, pensé pour durer.</div>
   </div>
   <div className="hero-editorial" aria-label="Présentation de la sélection Renn’Fripes"><span>LE VESTIAIRE RENNAIS</span><strong>Des pièces choisies.<br/>Une seconde vie.</strong><Link href="/catalogue/">Découvrir la sélection ↗</Link><small>MODE CIRCULAIRE · RENNES</small></div>
  </section>
  <section className="values-bar"><div className="shell values-inner"><span>Sélection raisonnée</span><span>Pensé à Rennes</span><span>Seconde main</span><span>Mode circulaire</span></div></section>
  <section className="shell editorial-block"><div><span className="section-kicker">ET SI ON FAISAIT AUTREMENT ?</span><h2>Ton dressing a encore <em>plein de choses à raconter.</em></h2><p>On imagine un dépôt-vente local qui simplifie la vie : sélection, photos, mise en ligne et suivi des pièces. Le service est encore en construction.</p><Link href="/depot-vente/rennes/" className="button button-light">Découvrir le futur service ↗</Link></div></section>
  <section className="shell how-section"><div className="section-heading"><div><span className="section-kicker">UN CIRCUIT PLUS SIMPLE</span><h2>Trois gestes, une nouvelle vie</h2></div></div><div className="step-grid"><div><span>01</span><h3>Fais le tri</h3><p>Repère les pièces que tu ne portes plus et qui méritent une nouvelle histoire.</p></div><div><span>02</span><h3>On les valorise</h3><p>Notre futur service prévoit un contrôle de l&apos;état, des photos et un prix cohérent.</p></div><div><span>03</span><h3>Elles repartent</h3><p>Les pièces trouvent un nouveau vestiaire grâce à la seconde main.</p></div></div></section>
 </main>
}
