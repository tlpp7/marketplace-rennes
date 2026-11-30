"use client";
import {useMemo,useState} from "react";
import ProductCard from "@/components/ProductCard";
import type {Product} from "@/modules/catalog/types";
export default function CatalogueClient({products,liveCount=0}:{products:Product[];liveCount?:number}){
 const [query,setQuery]=useState("");
 const [category,setCategory]=useState("all");
 const [sort,setSort]=useState("default");
 const [view,setView]=useState<"grid"|"compact">("grid");
 const categories=Array.from(new Set(products.map(p=>p.category)));
 const filtered=useMemo(()=>{
  const q=query.toLocaleLowerCase("fr").trim();
  const arr=products.filter(p=>(category==="all"||p.category===category)&&[p.name,p.brand,p.size,p.description].join(" ").toLocaleLowerCase("fr").includes(q));
  if(sort==="price-asc")arr.sort((a,b)=>a.price-b.price);
  if(sort==="price-desc")arr.sort((a,b)=>b.price-a.price);
  return arr;
 },[products,query,category,sort]);
 return <>
  <div className="demo-note">{liveCount>0?String(liveCount)+" article(s) réellement référencé(s). Les articles démo sont fictifs ; aucune commande en ligne n'est encore ouverte.":"Aucun vêtement réel publié pour le moment. Les pièces ci-dessous sont des démonstrations non commercialisées."}</div>
  <div className="catalog-chips" role="group" aria-label="Catégories de vêtements"><button type="button" className={category==="all"?"catalog-chip is-active":"catalog-chip"} aria-pressed={category==="all"} onClick={()=>setCategory("all")}>Tout voir</button>{categories.map(c=><button type="button" key={c} className={category===c?"catalog-chip is-active":"catalog-chip"} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div>
  <div className="catalog-controls">
   <input type="search" aria-label="Rechercher un vêtement" placeholder="Rechercher une pièce, une marque, une taille…" value={query} onChange={e=>setQuery(e.target.value)}/>
   <select aria-label="Filtrer par catégorie" value={category} onChange={e=>setCategory(e.target.value)}><option value="all">Toutes les catégories</option>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select>
   <select aria-label="Trier le catalogue" value={sort} onChange={e=>setSort(e.target.value)}><option value="default">Trier : sélection</option><option value="price-asc">Prix croissant</option><option value="price-desc">Prix décroissant</option></select>
  </div>
  <div className="catalog-toolbar"><p className="catalog-count" role="status">{filtered.length} pièce{filtered.length>1?"s":""} affichée{filtered.length>1?"s":""}</p><div className="catalog-toolbar-actions">{(query||category!=="all"||sort!=="default")&&<button type="button" className="catalog-reset" onClick={()=>{setQuery("");setCategory("all");setSort("default")}}>Effacer les filtres ×</button>}<div className="catalog-view" role="group" aria-label="Affichage du catalogue"><button type="button" aria-label="Affichage en grille" aria-pressed={view==="grid"} onClick={()=>setView("grid")}>▦</button><button type="button" aria-label="Affichage compact" aria-pressed={view==="compact"} onClick={()=>setView("compact")}>☷</button></div></div></div>
  {filtered.length?<div className={view==="compact"?"product-grid product-grid-compact":"product-grid"}>{filtered.map(p=><ProductCard key={p.id} product={p}/>)}</div>:<div className="catalog-empty"><h2>Pas encore de pièce pour cette recherche.</h2><p>Essaie une autre catégorie ou un autre mot-clé.</p></div>}
 </>;
}
