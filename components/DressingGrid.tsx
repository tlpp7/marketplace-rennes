"use client";
import {useRef,useLayoutEffect,useState} from "react";
import ProceduralMotion from "./ProceduralMotion";
export type DressingItem={id:string;title:string;brand:string;category:string;estimated_price_cents:number;inventory_state:string|null;sku:string|null;status:string};
export default function DressingGrid({items,onAdd}:{items:DressingItem[];onAdd:()=>void}){
 const [reverse,setReverse]=useState(false);const [revision,setRevision]=useState(0);
 const grid=useRef<HTMLDivElement>(null);const before=useRef(new Map<string,DOMRect>());
 const ordered=reverse?[...items].reverse():items;
 useLayoutEffect(()=>{if(!grid.current||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;for(const el of grid.current.querySelectorAll<HTMLElement>("[data-item]")){const old=before.current.get(el.dataset.item!);if(old){const now=el.getBoundingClientRect();el.animate([{transform:`translate(${old.x-now.x}px,${old.y-now.y}px)`},{transform:"translate(0,0)"}],{duration:550,easing:"cubic-bezier(.22,.8,.25,1)"});}}before.current.clear()},[reverse]);
 function reorder(){before.current.clear();grid.current?.querySelectorAll<HTMLElement>("[data-item]").forEach(el=>before.current.set(el.dataset.item!,el.getBoundingClientRect()));setReverse(v=>!v);setRevision(v=>v+1)}
 return <section className="rf-dressing"><div className="rf-dressing-head"><h2>Mon dressing</h2><button className="button button-dark" onClick={onAdd}>+ Ajouter</button></div><div className="rf-dressing-head"><span>{items.filter(i=>i.inventory_state==="listed").length} articles publiés</span><button className="rf-filter-button" disabled={items.length<2} onClick={reorder}>{revision>0&&<ProceduralMotion key={revision} kind="topology" duration={800}/>} Réorganiser ↕</button></div><div className="rf-dressing-grid" ref={grid}>{ordered.map(i=><article key={i.id} data-item={i.id}><div className="rf-dressing-visual" aria-hidden="true">♧</div><strong>{i.title}</strong><small>{i.brand} · {i.category}</small><strong>{(i.estimated_price_cents/100).toLocaleString("fr-FR",{style:"currency",currency:"EUR"})} <small>estimé</small></strong>{i.inventory_state==="listed"&&i.sku?<a className="rf-filter-button" href={"/produit/"+i.sku.toLowerCase()+"/"}>Voir mon annonce</a>:<span className="rf-status">Dépôt · {i.status}</span>}</article>)}</div>{!items.length&&<p>Aucune pièce à afficher.</p>}</section>
}
