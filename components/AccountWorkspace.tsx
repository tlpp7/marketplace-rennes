"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import MemberDashboard from "@/components/MemberDashboard";
import OrdersPanel from "@/components/OrdersPanel";
import ConsignmentPanel from "@/components/ConsignmentPanel";
type Tab="overview"|"deposits"|"community"|"orders";
type Summary={deposits:number;active:number;following:number;messages:number;appointments:number};
const sections=[
{id:"overview" as Tab,name:"Vue d’ensemble",symbol:"⌂",subtitle:"L'essentiel au même endroit"},
{id:"deposits" as Tab,name:"Mes dépôts",symbol:"▣",subtitle:"Proposer et suivre mes pièces"},
{id:"orders" as Tab,name:"Mes commandes",symbol:"◈",subtitle:"Demandes et livraisons"},
{id:"community" as Tab,name:"Échanges & profil",symbol:"♡",subtitle:"Profils, messages, rendez-vous"}
];
export default function AccountWorkspace(){
 const [tab,setTab]=useState<Tab>("overview");
 const [summary,setSummary]=useState<Summary>({deposits:0,active:0,following:0,messages:0,appointments:0});
 const [ready,setReady]=useState(false);
 const [identity,setIdentity]=useState<{handle:string;city:string;bio:string}|null>(null);
 const [loadError,setLoadError]=useState(false);
 useEffect(()=>{
  let mounted=true;
  async function load(){
   setReady(false);
   setLoadError(false);
   try{
    const urls=["/api/consignments/","/api/follows/","/api/conversations/","/api/appointments/","/api/me/","/api/profile/"];
    const results=await Promise.all(urls.map(async u=>{
     const response=await fetch(u,{cache:"no-store"});
     if(!response.ok)throw Error("Service indisponible : "+u);
     return response.json();
    }));
    if(!mounted)return;
    const requests=results[0]?.requests;
    const follows=results[1]?.follows;
    const conversations=results[2]?.conversations;
    const appointments=results[3]?.appointments;
    if(!Array.isArray(requests)||!Array.isArray(follows)||!Array.isArray(conversations)||!Array.isArray(appointments))throw Error("Réponse incomplète");
    setIdentity({handle:typeof results[4]?.user?.handle==="string"?results[4].user.handle:"Membre",city:typeof results[5]?.profile?.city==="string"?results[5].profile.city:"",bio:typeof results[5]?.profile?.bio==="string"?results[5].profile.bio:""});
    setSummary({deposits:requests.length,active:requests.filter((r:{status:string})=>!["declined","withdrawn"].includes(r.status)).length,following:follows.length,messages:conversations.length,appointments:appointments.length});
    setReady(true);
   }catch{if(mounted){setLoadError(true);setReady(false)}}
  }
  void load();
  return()=>{mounted=false};
 },[tab]);
 return <div className="workspace-shell workspace-dashboard-c workspace-tabs-only">
 <nav className="member-profile-tabs workspace-primary-tabs" aria-label="Navigation de mon espace">{sections.map(s=><button type="button" key={s.id} aria-current={tab===s.id?"page":undefined} className={tab===s.id?"is-active":""} onClick={()=>setTab(s.id)}>{s.id==="overview"?"Mon dressing":s.id==="deposits"?"Mes dépôts":s.id==="orders"?"Mes achats":"Profil & messages"}</button>)}</nav>
 <div className="workspace-layout">
  <section className="workspace-main dashboard-c-main" aria-live="polite">
   {tab==="overview"&&<>
    <div className="workspace-welcome"><span className="section-kicker">TABLEAU DE BORD</span><h2>Mon dressing</h2><p>Retrouve tes pièces, tes favoris et tes échanges en un seul endroit.</p></div>
    {loadError&&<p role="alert" className="workspace-footnote">Impossible de charger les données du tableau de bord. Réessaie en actualisant la page ; les compteurs ne sont pas disponibles.</p>}
    <div className="workspace-stats">
     <div><strong>{ready?summary.active:"—"}</strong><span>Dépôts en suivi</span></div>
     <div><strong>{ready?summary.following:"—"}</strong><span>Revendeurs suivis</span></div>
     <div><strong>{ready?summary.messages:"—"}</strong><span>Conversations</span></div>
     <div><strong>{ready?summary.appointments:"—"}</strong><span>Rendez-vous</span></div>
    </div>
    <h3 className="workspace-subtitle">Que souhaites-tu faire ?</h3>
    <div className="workspace-actions">
     <button type="button" onClick={()=>setTab("deposits")}><span aria-hidden="true">▣</span><strong>Proposer un vêtement</strong><small>Décrire une pièce et suivre sa demande.</small><span aria-hidden="true">↗</span></button>
     <button type="button" onClick={()=>setTab("community")}><span aria-hidden="true">♡</span><strong>Gérer mes échanges</strong><small>Retrouver mes messages, abonnements et rendez-vous.</small><span aria-hidden="true">↗</span></button>
     <Link href="/profils/"><span aria-hidden="true">✳</span><strong>Découvrir les profils</strong><small>Revendeurs et futurs services textiles à Rennes.</small><span aria-hidden="true">↗</span></Link>
    </div>
    <p className="workspace-footnote">Les achats en ligne restent désactivés. Un dépôt physique n’est accepté qu’après confirmation et attestation de réception.</p>
   </>}
   {tab==="deposits"&&<><div className="workspace-welcome"><span className="section-kicker">DÉPÔT-VENTE</span><h2>Mes pièces, <em>à mon rythme.</em></h2><p>Propose un vêtement, puis retrouve ses étapes de traitement.</p></div><ConsignmentPanel/></>}
   {tab==="orders"&&<><div className="workspace-welcome"><span className="section-kicker">COMMANDES</span><h2>Mes achats, <em>à suivre.</em></h2><p>Demandes de commande et suivi des futures livraisons.</p></div><OrdersPanel/></>}
   {tab==="community"&&<><div className="workspace-welcome"><span className="section-kicker">COMMUNAUTÉ ET COMPTE</span><h2>Mes liens, <em>mes échanges.</em></h2><p>Gère ton profil, tes abonnements, tes messages et tes demandes de rendez-vous.</p></div><MemberDashboard/></>}
  </section>
 </div></div>
}
