"use client";
import ProceduralMotion from "@/components/ProceduralMotion";
import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import Image from "next/image";
import ProductCard from "@/components/ProductCard";
import type {Product} from "@/modules/catalog/types";

const FAVORITES_KEY="rennfripes:favorites:v1";
export default function CatalogueClient({products,liveCount=0}:{products:Product[];liveCount?:number}){
 const ceiling=Math.max(1,...products.map(p=>Math.ceil(p.price)));
 const [maxPrice,setMaxPrice]=useState<number|null>(null);
 const [filtersOpen,setFiltersOpen]=useState(false);
 const [compared,setCompared]=useState<string[]>([]);
 const [focused,setFocused]=useState(false);
 const [query,setQuery]=useState("");
 const [category,setCategory]=useState("all");
 const [sort,setSort]=useState("default");
 const [view,setView]=useState<"grid"|"compact">("grid");
 const [favorites,setFavorites]=useState<string[]>([]);
 const [favoritesOnly,setFavoritesOnly]=useState(false);
 const [preview,setPreview]=useState<Product|null>(null);
 const [hydrated,setHydrated]=useState(false);
 useEffect(()=>{try{const raw=window.localStorage.getItem(FAVORITES_KEY);const value=raw?JSON.parse(raw):[];if(Array.isArray(value))queueMicrotask(()=>setFavorites(value.filter((x):x is string=>typeof x==="string")))}catch{}queueMicrotask(()=>setHydrated(true))},[]);
 useEffect(()=>{if(hydrated)try{window.localStorage.setItem(FAVORITES_KEY,JSON.stringify(favorites));window.dispatchEvent(new Event("rf-favorites"))}catch{}},[favorites,hydrated]);
 useEffect(()=>{if(!preview)return;const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape")setPreview(null)};document.addEventListener("keydown",onKey);return()=>document.removeEventListener("keydown",onKey)},[preview]);
 useEffect(()=>{const sync=()=>{if(window.location.hash==="#favorites")setFavoritesOnly(true)};sync();window.addEventListener("hashchange",sync);return()=>window.removeEventListener("hashchange",sync)},[]);
 const categories=Array.from(new Set(products.map(p=>p.category)));
 const filtered=useMemo(()=>{
  const q=query.toLocaleLowerCase("fr").trim();
  const arr=products.filter(p=>(maxPrice===null||p.price<=maxPrice)&&(category==="all"||p.category===category)&&(!favoritesOnly||favorites.includes(p.id))&&[p.name,p.brand,p.size,p.description].join(" ").toLocaleLowerCase("fr").includes(q));
  if(sort==="price-asc")arr.sort((a,b)=>a.price-b.price);
  if(sort==="price-desc")arr.sort((a,b)=>b.price-a.price);
  return arr;
 },[products,query,category,sort,favoritesOnly,favorites,maxPrice]);
 const toggleFavorite=(id:string)=>setFavorites(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);
 return <>
  <div className="rf-explore-search">   <div className="rf-search-field"><input onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} type="search" aria-label="Rechercher un vêtement" placeholder="Une marque, un vêtement…" value={query} onChange={e=>setQuery(e.target.value)}/><span className="rf-search-motion">{focused?<ProceduralMotion kind="sphere"/>:<span aria-hidden="true">⌕</span>}</span></div>
</div>
  <div className="rf-market-meta"><span>Seconde main · Rennes</span><button type="button" className="rf-filter-button" aria-expanded={filtersOpen} onClick={()=>setFiltersOpen(v=>!v)}>Filtres ≡</button></div>
  <div className="rf-filter-panel" hidden={!filtersOpen}>
  <div className="catalog-chips" role="group" aria-label="Catégories de vêtements"><button type="button" className={category==="all"?"catalog-chip is-active":"catalog-chip"} aria-pressed={category==="all"} onClick={()=>setCategory("all")}>Tout voir</button>{categories.map(c=><button type="button" key={c} className={category===c?"catalog-chip is-active":"catalog-chip"} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div>
  <div className="rf-price-membrane"><ProceduralMotion kind="membrane" pressure={(maxPrice??ceiling)/ceiling} active={filtersOpen}/><label>Prix maximum · {maxPrice??ceiling} €<input type="range" min={0} max={ceiling} value={maxPrice??ceiling} onChange={e=>setMaxPrice(Number(e.target.value))}/></label><button type="button" onClick={()=>setMaxPrice(null)}>Tout prix</button></div>
  <div className="catalog-controls rf-motion-controls">
   <select aria-label="Filtrer par catégorie" value={category} onChange={e=>setCategory(e.target.value)}><option value="all">Toutes les catégories</option>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select>
   <select aria-label="Trier le catalogue" value={sort} onChange={e=>setSort(e.target.value)}><option value="default">Trier : sélection</option><option value="price-asc">Prix croissant</option><option value="price-desc">Prix décroissant</option></select>
  </div>
  </div>
  <div className="rf-discover-heading"><h1>À découvrir</h1><span>{filtered.length} article{filtered.length!==1?"s":""}</span></div>
  <div className="catalog-toolbar"><p className="catalog-count" role="status">{filtered.length} pièce{filtered.length>1?"s":""} affichée{filtered.length>1?"s":""}</p><div className="catalog-toolbar-actions"><button type="button" className={favoritesOnly?"catalog-favorites is-active":"catalog-favorites"} aria-pressed={favoritesOnly} onClick={()=>setFavoritesOnly(v=>!v)}>♡ Favoris ({favorites.length})</button>{(query||category!=="all"||sort!=="default"||favoritesOnly||maxPrice!==null)&&<button type="button" className="catalog-reset" onClick={()=>{setQuery("");setCategory("all");setSort("default");setFavoritesOnly(false);setMaxPrice(null)}}>Réinitialiser</button>}<div className="catalog-view" role="group" aria-label="Affichage du catalogue"><button type="button" aria-label="Affichage en grille" aria-pressed={view==="grid"} onClick={()=>setView("grid")}>▦</button><button type="button" aria-label="Affichage compact" aria-pressed={view==="compact"} onClick={()=>setView("compact")}>☷</button></div></div></div>
  {filtered.length?<div className={view==="compact"?"product-grid product-grid-compact rf-motion-grid":"product-grid rf-motion-grid"}>{filtered.map(p=><div className="product-tile" key={p.id}><ProductCard product={p}/><div className="product-actions"><button type="button" className={favorites.includes(p.id)?"product-favorite is-active":"product-favorite"} aria-label={favorites.includes(p.id)?"Retirer "+p.name+" des favoris":"Ajouter "+p.name+" aux favoris"} aria-pressed={favorites.includes(p.id)} onClick={()=>toggleFavorite(p.id)}>{favorites.includes(p.id)?"♥":"♡"}</button><button type="button" className="product-quickview" onClick={()=>setPreview(p)}>Aperçu rapide</button><button type="button" className="rf-compare" aria-pressed={compared.includes(p.id)} disabled={compared.length>=3&&!compared.includes(p.id)} onClick={()=>setCompared(v=>v.includes(p.id)?v.filter(id=>id!==p.id):[...v,p.id])}>{compared.includes(p.id)?"Comparé ✓":"Comparer"}</button></div></div>)}</div>:<div className="catalog-empty"><h2>Aucune pièce trouvée.</h2><p>Essaie une autre catégorie ou désactive le filtre favoris.</p></div>}
  {compared.length>0&&<section className="rf-comparison"><h2><ProceduralMotion key={compared.join(",")} kind="braid" duration={1400}/> Comparaison ({compared.length}/3)</h2><div className="rf-comparison-grid">{products.filter(p=>compared.includes(p.id)).map(p=><article key={p.id}><strong>{p.name}</strong><p>{p.brand} · {p.size}</p><p>{p.condition}</p><strong>{p.price.toLocaleString("fr-FR",{style:"currency",currency:"EUR"})}</strong><button type="button" onClick={()=>setCompared(v=>v.filter(id=>id!==p.id))}>Retirer</button></article>)}</div></section>}
  <div className="demo-note">{liveCount>0?"Les pièces démo sont fictives. Les commandes en ligne ne sont pas encore ouvertes.":"Aucun vêtement réel publié pour le moment. Les pièces affichées sont des démonstrations non commercialisées."}</div>
  <p className="catalog-storage-note">Les favoris sont conservés dans ce navigateur uniquement. La synchronisation entre appareils sera ajoutée avec les comptes.</p>
  {preview&&<div className="quickview-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setPreview(null)}}><section className="quickview-dialog" role="dialog" aria-modal="true" aria-labelledby="quickview-title"><button type="button" className="quickview-close" aria-label="Fermer l'aperçu" onClick={()=>setPreview(null)}>×</button><div className="quickview-visual">{preview.images[0]?<Image src={preview.images[0]} alt={preview.name} width={480} height={600} unoptimized/>:<span>Photographie à venir</span>}</div><div className="quickview-copy"><p className="section-kicker">{preview.brand} · {preview.size}</p><h2 id="quickview-title">{preview.name}</h2><strong>{preview.price.toLocaleString("fr-FR",{style:"currency",currency:"EUR"})}</strong><p>{preview.condition} · {preview.location}</p><p>{preview.description}</p>{preview.demo&&<p className="quickview-demo">Article de démonstration — non commercialisé</p>}<Link className="button button-dark" href={`/produit/${preview.slug}/`}>Voir la fiche produit ↗</Link></div></section></div>}
 </>;
}
