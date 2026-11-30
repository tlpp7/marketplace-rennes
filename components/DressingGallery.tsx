"use client";
import {useCallback,useEffect,useState} from "react";
import Image from "next/image";
type Piece={id:string;title:string;status:string;estimated_price_cents:number};
type Photo={id:string;url:string};
export default function DressingGallery(){
 const [pieces,setPieces]=useState<Piece[]>([]);
 const [photos,setPhotos]=useState<Record<string,Photo[]>>({});
 const [busy,setBusy]=useState<string|null>(null);
 const [notice,setNotice]=useState("");
 const [loading,setLoading]=useState(true);
 const refresh=useCallback(async()=>{
  try{
   const response=await fetch("/api/consignments/",{cache:"no-store"});
   if(!response.ok)throw Error("Connecte-toi pour retrouver ton dressing.");
   const data=await response.json();
   const requests:Piece[]=Array.isArray(data.requests)?data.requests:[];
   setPieces(requests);
   const galleries=await Promise.all(requests.map(async piece=>{
    const r=await fetch("/api/consignments/"+piece.id+"/photos/",{cache:"no-store"});
    if(!r.ok)return [piece.id,[]] as const;
    const j=await r.json();return [piece.id,Array.isArray(j.photos)?j.photos:[]] as const;
   }));
   setPhotos(Object.fromEntries(galleries));
  }catch(e){setNotice(e instanceof Error?e.message:"Impossible de charger le dressing");}
  finally{setLoading(false);}
 },[]);
 useEffect(()=>{queueMicrotask(()=>{void refresh()})},[refresh]);
 async function upload(piece:Piece,file:File){
  if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>2*1024*1024){setNotice("Choisis un JPG, PNG ou WebP de 2 Mo maximum.");return;}
  if((photos[piece.id]?.length??0)>=5){setNotice("Maximum 5 photos par vêtement.");return;}
  setBusy(piece.id);setNotice("");
  try{
   const form=new FormData();form.append("photo",file);
   const r=await fetch("/api/consignments/"+piece.id+"/photos/",{method:"POST",body:form});
   const data=await r.json();if(!r.ok)throw Error(data.error??"Ajout impossible");
   setPhotos(prev=>({...prev,[piece.id]:[...(prev[piece.id]??[]),data.photo]}));
   setNotice("Photo enregistrée dans ton dressing.");
  }catch(e){setNotice(e instanceof Error?e.message:"Ajout impossible");}
  finally{setBusy(null);}
 }
 async function remove(piece:Piece,photo:Photo){
  setBusy(piece.id);setNotice("");
  try{
   const r=await fetch(photo.url,{method:"DELETE"});
   if(!r.ok)throw Error("Suppression impossible");
   setPhotos(prev=>({...prev,[piece.id]:(prev[piece.id]??[]).filter(p=>p.id!==photo.id)}));
  }catch(e){setNotice(e instanceof Error?e.message:"Suppression impossible");}
  finally{setBusy(null);}
 }
 return <section className="dressing-gallery" aria-label="Galerie de mes vêtements">
  <div className="dressing-gallery-heading"><div><h3>Mes vêtements</h3><p>Ajoute jusqu’à 5 photos par pièce (JPG, PNG, WebP · 2 Mo maximum).</p></div><span>{pieces.length} pièce(s)</span></div>
  {notice&&<p role="status" className="dressing-gallery-notice">{notice}</p>}
  {loading?<p>Chargement de ton dressing…</p>:pieces.length===0?<div className="dressing-gallery-empty"><strong>Ton dressing attend ses premières pièces.</strong><p>Crée d’abord un dépôt dans « Mes dépôts », puis ajoute ses photos ici.</p></div>:
  <div className="dressing-gallery-grid">{pieces.map(piece=><article className="dressing-piece" key={piece.id}>
   <div className="dressing-piece-photos">{(photos[piece.id]??[]).length?(photos[piece.id]??[]).map(photo=><div className="dressing-photo" key={photo.id}><Image src={photo.url} alt={"Photo de "+piece.title} fill unoptimized sizes="(max-width: 720px) 42vw, 220px" style={{objectFit:"cover"}}/><button type="button" disabled={busy===piece.id} onClick={()=>void remove(piece,photo)} aria-label={"Supprimer une photo de "+piece.title}>×</button></div>):<div className="dressing-photo-placeholder">Aucune photo</div>}</div>
   <div className="dressing-piece-info"><strong>{piece.title}</strong><span>{(piece.estimated_price_cents/100).toLocaleString("fr-FR",{style:"currency",currency:"EUR"})} · {piece.status}</span></div>
   {piece.status!=="withdrawn"&&piece.status!=="declined"&&<label className="dressing-photo-upload"><span>{busy===piece.id?"Enregistrement…":"＋ Ajouter des photos"}</span><input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy===piece.id||(photos[piece.id]?.length??0)>=5} onChange={e=>{const file=e.target.files?.[0];if(file)void upload(piece,file);e.target.value="";}}/></label>}
  </article>)}</div>}
 </section>;
}
