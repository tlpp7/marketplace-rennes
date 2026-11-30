import Link from "next/link";
export default function Header(){
 return <header className="site-header">
  <div className="announcement">Le vestiaire circulaire rennais · Notre boutique est en préparation</div>
  <nav className="shell navbar" aria-label="Navigation principale">
   <Link className="wordmark" href="/" aria-label="Renn'Fripes, accueil">renn<span>’</span>fripes<span className="wordmark-dot">.</span></Link>
   <div className="navlinks">
    <Link href="/catalogue/">Chiner</Link>
    <Link href="/depot-vente/rennes/">Déposer ses pièces</Link>
    <Link href="/profils/">La communauté</Link>
    <Link href="/a-propos/">À propos</Link>
   </div>
   <div className="nav-actions"><Link className="nav-account" href="/mon-espace/" aria-label="Accéder à mon espace"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5.5 20c.4-3.5 2.7-5.5 6.5-5.5s6.1 2 6.5 5.5"/></svg><span>Mon espace</span></Link><Link className="nav-cta" href="/depot-vente/rennes/">Déposer une pièce <span aria-hidden="true">↗</span></Link></div>
  </nav>
  <nav className="mobile-bottom-nav" aria-label="Navigation mobile"><Link href="/"><span aria-hidden="true">⌂</span>Accueil</Link><Link href="/catalogue/"><span aria-hidden="true">⌕</span>Explorer</Link><Link href="/depot-vente/rennes/"><span aria-hidden="true">＋</span>Déposer</Link><Link href="/mon-espace/"><span aria-hidden="true">◯</span>Mon espace</Link></nav>
 </header>;
}
