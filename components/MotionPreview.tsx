"use client";
import {useState} from "react";
import ProceduralMotion,{type MotionKind} from "./ProceduralMotion";
const examples: [MotionKind,string,string][]=[
 ["sphere","Onde sphérique","Recherche"],
 ["bipolar","Négociation bipolaire","Offres"],
 ["torus","Synchronisation inverse","Commandes"],
 ["membrane","Compression élastique","Prix"],
 ["transmission","Transmission entrelacée","Messages"],
 ["topology","Réorganisation topologique","Dressing"],
 ["implosion","Résonance implosive","Suivi"]];
export default function MotionPreview(){
 const [open,setOpen]=useState(false);const [playing,setPlaying]=useState(true);
 return <section className="rf-motion-preview"><button type="button" className="rf-filter-button" aria-expanded={open} onClick={()=>setOpen(v=>!v)}><ProceduralMotion kind="braid" active={open}/> Aperçu des animations</button>{open&&<><p>Les effets de Renn’Fripes, visibles sans compte. Aucun échange réel.</p><button type="button" className="rf-filter-button" onClick={()=>setPlaying(v=>!v)}>{playing?"Pause":"Relancer"}</button><div className="rf-motion-preview-grid">{examples.map(([kind,name,where])=><article key={kind}><ProceduralMotion kind={kind} active={playing}/><strong>{name}</strong><small>{where}</small></article>)}</div></>}</section>
}
