"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import DressingGrid,{type DressingItem} from "./DressingGrid";
import MemberDashboard from "./MemberDashboard";
import OrdersPanel from "./OrdersPanel";
import ConsignmentPanel from "./ConsignmentPanel";
type Tab="overview"|"deposits"|"tracking"|"community"|"orders"|"profile";
const tabs=["overview","deposits","tracking","community","orders","profile"];
export default function AccountWorkspace(){
 const [tab,setTab]=useState<Tab>("overview"),[items,setItems]=useState<DressingItem[]>([]),[state,setState]=useState("loading");
 useEffect(()=>{const sync=()=>{const h=window.location.hash.slice(1);setTab(tabs.includes(h)?h as Tab:"overview")};sync();window.addEventListener("hashchange",sync);return()=>window.removeEventListener("hashchange",sync)},[]);
 useEffect(()=>{let alive=true;setState("loading");fetch("/api/consignments/",{cache:"no-store"}).then(async r=>{if(!alive)return;if(r.status===401){setState("login");return}if(!r.ok)throw Error();const j=await r.json();if(alive){setItems(j.requests);setState("ready")}}).catch(()=>{if(alive)setState("error")});return()=>{alive=false}},[tab]);
 const go=(t:Tab)=>{window.location.hash=t;setTab(t)};
 if(state==="login")return <section className="rf-signin"><h1>Ton espace personnel.</h1><p>Connecte-toi pour retrouver tes pièces et tes échanges.</p><Link href={"/compte/?next="+tab} className="button button-dark">Se connecter ou créer un compte</Link></section>;
 if(state==="loading")return <p role="status">Chargement…</p>;
 if(state==="error")return <p role="alert">Espace indisponible. Actualise la page pour réessayer.</p>;
 return <div className="workspace-shell workspace-tabs-only"><section className="workspace-main">
 {tab==="overview"&&<><DressingGrid items={items} onAdd={()=>go("deposits")}/><button className="rf-filter-button" onClick={()=>go("tracking")}>Suivre mes dépôts</button></>}
 {(tab==="deposits"||tab==="tracking")&&<ConsignmentPanel mode={tab==="deposits"?"add":"tracking"} onDone={()=>go("tracking")}/>}
 {tab==="orders"&&<OrdersPanel/>}
 {(tab==="community"||tab==="profile")&&<MemberDashboard key={tab} initialView={tab==="profile"?"profile":"messages"}/>}
 </section></div>
}
