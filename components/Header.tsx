"use client";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
import Link from "next/link";
export default function Header(){
 const pathname=usePathname();
 const [hash,setHash]=useState("");
 useEffect(()=>{const sync=()=>setHash(window.location.hash);sync();window.addEventListener("hashchange",sync);return()=>window.removeEventListener("hashchange",sync)},[pathname]);
 const [favoriteCount,setFavoriteCount]=useState(0);
 useEffect(()=>{const sync=()=>{try{const list=JSON.parse(localStorage.getItem("rennfripes:favorites:v1")||"[]");setFavoriteCount(Array.isArray(list)?list.length:0)}catch{setFavoriteCount(0)}};sync();window.addEventListener("storage",sync);window.addEventListener("rf-favorites",sync);return()=>{window.removeEventListener("storage",sync);window.removeEventListener("rf-favorites",sync)}},[pathname]);
 return <header className="site-header">
  <div className="announcement">Le vestiaire circulaire rennais · Notre boutique est en préparation</div>
  <nav className="shell navbar" aria-label="Navigation principale">
   <Link className="wordmark" href="/" aria-label="Renn'Fripes, accueil">renn<span>’</span>fripes<span className="wordmark-dot">.</span></Link>
   <div className="nav-actions"><Link href="/catalogue/#favorites" className="rf-header-favorites" aria-label={favoriteCount+" favoris"}>♡ {favoriteCount}</Link><Link className="nav-account" href="/mon-espace/#profile" aria-label="Mon profil">Profil</Link></div>
  </nav>
  <nav className="shell rf-primary-nav" aria-label="Navigation entre rubriques">{[{label:"Explorer",href:"/catalogue/"},{label:"Messages",href:"/mon-espace/#community"},{label:"+ Ajouter",href:"/mon-espace/#deposits"},{label:"Commandes",href:"/mon-espace/#orders"},{label:"Dressing",href:"/mon-espace/#overview"}].map(item=><Link key={item.label} href={item.href} aria-current={(item.label==="Explorer"&&(pathname==="/"||pathname==="/catalogue/")||pathname==="/mon-espace/"&&(hash?item.href.endsWith(hash):item.label==="Dressing"))?"page":undefined}>{item.label}</Link>)}</nav>
 </header>;
}
