"use client";
import ProceduralMotion from "@/components/ProceduralMotion";
import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import Image from "next/image";
import ProductCard from "@/components/ProductCard";
import type {Product} from "@/modules/catalog/types";

const FAVORITES_KEY="rennfripes:favorites:v1";
export default function CatalogueClient({products,liveCount=0}:{products:Product[];liveCount?:number}){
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
 useEffect(()=>{if(hydrated)try{window.localStorage.setItem(FAVORITES_KEY,JSON.stringify(favorites))}catch{}},[favorites,hydrated]);
 useEffect(()=>{if(!preview)return;const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape")setPreview(null)};document.addEventListener("keydown",onKey);return()=>document.removeEventListener("keydown",onKey)},[preview]);
 const categories=Array.from(new Set(products.map(p=>p.category)));
 const filtered=useMemo(()=>{
  const q=query.toLocaleLowerCase("fr").trim();
  const arr=products.filter(p=>(category==="all"||p.category===category)&&(!favoritesOnly||favorites.includes(p.id))&&[p.name,p.brand,p.size,p.description].join(" ").toLocaleLowerCase("fr").includes(q));
  if(sort==="price-asc")arr.sort((a,b)=>a.price-b.price);
  if(sort==="price-desc")arr.sort((a,b)=>b.price-a.price);
  return arr;
 },[products,query,category,sort,favoritesOnly,favorites]);
 const toggleFavorite=(id:string)=>setFavorites(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);
 return <>
  <div className="demo-note">{liveCount>0?String(liveCount)+" article(s) réellement référencé(s). Les articles démo sont fictifs ; aucune commande en ligne n'est encore ouverte.":"Aucun vêtement réel publié pour le moment. Les pièces ci-dessous sont des démonstrations non commercialisées."}</div>
  <div className="catalog-chips" role="group" aria-label="Catégories de vêtements"><button type="button" className={category==="all"?"catalog-chip is-active":"catalog-chip"} aria-pressed={category==="all"} onClick={()=>setCategory("all")}>Tout voir</button>{categories.map(c=><button type="button" key={c} className={category===c?"catalog-chip is-active":"catalog-chip"} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div>
  <div className="catalog-controls rf-motion-controls">
   <div className="rf-search-field"><input onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} type="search" aria-label="Rechercher un vêtement" placeholder="Rechercher une pièce, une marque, une taille…" value={query} onChange={e=>setQuery(e.target.value)}/>{focused&&<span className="rf-search-motion"><ProceduralMotion kind="sphere"/></span>}</div>
   <select aria-label="Filtrer par catégorie" value={category} onChange={e=>setCategory(e.target.value)}><option value="all">Toutes les catégories</option>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select>
   <select aria-label="Trier le catalogue" value={sort} onChange={e=>setSort(e.target.value)}><option value="default">Trier : sélection</option><option value="price-asc">Prix croissant</option><option value="price-desc">Prix décroissant</option></select>
  </div>
  <div className="catalog-toolbar"><p className="catalog-count" role="status">{filtered.length} pièce{filtered.length>1?"s":""} affichée{filtered.length>1?"s":""}</p><div className="catalog-toolbar-actions"><button type="button" className={favoritesOnly?"catalog-favorites is-active":"catalog-favorites"} aria-pressed={favoritesOnly} onClick={()=>setFavoritesOnly(v=>!v)}>♡ Favoris ({favorites.length})</button>{(query||category!=="all"||sort!=="default"||favoritesOnly)&&<button type="button" className="catalog-reset" onClick={()=>{setQuery("");setCategory("all");setSort("default");setFavoritesOnly(false)}}>Réinitialiser</button>}<div className="catalog-view" role="group" aria-label="Affichage du catalogue"><button type="button" aria-label="Affichage en grille" aria-pressed={view==="grid"} onClick={()=>setView("grid")}>▦</button><button type="button" aria-label="Affichage compact" aria-pressed={view==="compact"} onClick={()=>setView("compact")}>☷</button></div></div></div>
  {filtered.length?<div className={view==="compact"?"product-grid product-grid-compact rf-motion-grid":"product-grid rf-motion-grid"}>{filtered.map(p=><div className="product-tile" key={p.id}><ProductCard product={p}/><div className="product-actions"><button type="button" className={favorites.includes(p.id)?"product-favorite is-active":"product-favorite"} aria-label={favorites.includes(p.id)?"Retirer "+p.name+" des favoris":"Ajouter "+p.name+" aux favoris"} aria-pressed={favorites.includes(p.id)} onClick={()=>toggleFavorite(p.id)}>{favorites.includes(p.id)?"♥":"♡"}</button><button type="button" className="product-quickview" onClick={()=>setPreview(p)}>Aperçu rapide</button></div></div>)}</div>:<div className="catalog-empty"><h2>Aucune pièce trouvée.</h2><p>Essaie une autre catégorie ou désactive le filtre favoris.</p></div>}
  <p className="catalog-storage-note">Les favoris sont conservés dans ce navigateur uniquement. La synchronisation entre appareils sera ajoutée avec les comptes.</p>
  {preview&&<div className="quickview-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setPreview(null)}}><section className="quickview-dialog" role="dialog" aria-modal="true" aria-labelledby="quickview-title"><button type="button" className="quickview-close" aria-label="Fermer l'aperçu" onClick={()=>setPreview(null)}>×</button><div className="quickview-visual">{preview.images[0]?<Image src={preview.images[0]} alt={preview.name} width={480} height={600} unoptimized/>:<span>Photographie à venir</span>}</div><div className="quickview-copy"><p className="section-kicker">{preview.brand} · {preview.size}</p><h2 id="quickview-title">{preview.name}</h2><strong>{preview.price.toLocaleString("fr-FR",{style:"currency",currency:"EUR"})}</strong><p>{preview.condition} · {preview.location}</p><p>{preview.description}</p>{preview.demo&&<p className="quickview-demo">Article de démonstration — non commercialisé</p>}<Link className="button button-dark" href={`/produit/${preview.slug}/`}>Voir la fiche produit ↗</Link></div></section></div>}
 </>;
}
