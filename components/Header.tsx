"use client";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
import Link from "next/link";
export default function Header(){
 const pathname=usePathname();
 const [favoriteCount,setFavoriteCount]=useState(0);
 useEffect(()=>{const sync=()=>{try{const list=JSON.parse(localStorage.getItem("rennfripes:favorites:v1")||"[]");setFavoriteCount(Array.isArray(list)?list.length:0)}catch{setFavoriteCount(0)}};sync();window.addEventListener("storage",sync);window.addEventListener("rf-favorites",sync);return()=>{window.removeEventListener("storage",sync);window.removeEventListener("rf-favorites",sync)}},[pathname]);
 return <header className="site-header">
  <div className="announcement">Le vestiaire circulaire rennais · Notre boutique est en préparation</div>
  <nav className="shell navbar" aria-label="Navigation principale">
   <Link className="wordmark" href="/" aria-label="Renn'Fripes, accueil">renn<span>’</span>fripes<span className="wordmark-dot">.</span></Link>
   <div className="navlinks rf-secondary-nav">
    <Link href="/catalogue/">Chiner</Link>
    <Link href="/depot-vente/rennes/">Déposer ses pièces</Link>
    <Link href="/profils/">La communauté</Link>
    <Link href="/a-propos/">À propos</Link>
   </div>
   <div className="nav-actions"><Link href="/catalogue/#favorites" className="rf-header-favorites" aria-label={favoriteCount+" favoris"}>♡ {favoriteCount}</Link><Link className="nav-account" href="/mon-espace/" aria-label="Accéder à mon espace"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5.5 20c.4-3.5 2.7-5.5 6.5-5.5s6.1 2 6.5 5.5"/></svg><span>Mon espace</span></Link><Link className="nav-cta" href="/depot-vente/rennes/">Déposer une pièce <span aria-hidden="true">↗</span></Link></div>
  </nav>
  <nav className="shell rf-primary-nav" aria-label="Navigation entre rubriques">{[{label:"Explorer",href:"/catalogue/"},{label:"Messages",href:"/mon-espace/#community"},{label:"Commandes",href:"/mon-espace/#orders"},{label:"Dressing",href:"/mon-espace/#overview"}].map(item=><Link key={item.label} href={item.href} aria-current={item.label==="Explorer"&&(pathname==="/"||pathname==="/catalogue/")?"page":undefined}>{item.label}</Link>)}</nav>
 </header>;
}
