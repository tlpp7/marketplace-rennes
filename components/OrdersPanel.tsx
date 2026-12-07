"use client";
import ProceduralMotion from "@/components/ProceduralMotion";import {useEffect,useState} from "react";
type Order={id:string;sku:string;price_cents:number;status:string;shipment_status:string|null;tracking_reference:string|null};
const steps=["requested","awaiting_payment","paid","fulfilling","shipped","completed"];
const labels:Record<string,string>={requested:"Demande enregistrée",awaiting_payment:"En attente de paiement",paid:"Paiement confirmé",fulfilling:"Préparation du colis",shipped:"Colis expédié",completed:"Commande terminée",cancelled:"Annulée",refunded:"Remboursée"};
const shipping:Record<string,string>={pending:"En attente",preparing:"En préparation",dispatched:"Expédiée",delivered:"Livrée",cancelled:"Annulée"};
export default function OrdersPanel(){const [refreshing,setRefreshing]=useState(false);const [pending,setPending]=useState(false);const [orders,setOrders]=useState<Order[]>([]),[message,setMessage]=useState(""),[sku,setSku]=useState("");
async function load(){setRefreshing(true);try{const r=await fetch("/api/orders/");if(!r.ok)throw Error("Commandes indisponibles");const j=await r.json();setOrders(j.orders??[])}catch{setMessage("Impossible de charger les commandes")}finally{setRefreshing(false)}}
useEffect(() => {
  let cancelled = false;

  async function loadInitialOrders() {
    try {
      const response = await fetch("/api/orders/");
      if (!response.ok) throw Error("Commandes indisponibles");

      const data = await response.json();

      if (!cancelled) {
        setOrders(data.orders ?? []);
      }
    } catch {
      if (!cancelled) setMessage("Impossible de charger les commandes");
    }
  }

  void loadInitialOrders();

  return () => {
    cancelled = true;
  };
}, []);
async function send(endpoint:string,payload:object){setPending(true);try{const r=await fetch(endpoint,{method:endpoint==="/api/orders/"?"POST":"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const j=await r.json();if(!r.ok)throw Error(j.error??"Erreur");setMessage("Demande enregistrée");await load()}catch(e){setMessage(e instanceof Error?e.message:"Erreur")}finally{setPending(false)}}
return <section className="orders-panel"><div className="rf-dressing-head"><h2>Mes commandes</h2><button className="rf-filter-button" disabled={refreshing||pending} onClick={()=>void load()}><ProceduralMotion kind="torus" active={refreshing}/> Actualiser</button></div><p className="product-secondary">Les commandes sont en mode préparation. Aucun paiement n&apos;est collecté sur le site.</p><form onSubmit={e=>{e.preventDefault();void send("/api/orders/",{sku})}}><label>Référence d&apos;un article publié<input required pattern="RF-[0-9]{7}" placeholder="RF-0000001" value={sku} onChange={e=>setSku(e.target.value)}/></label><button className="button button-dark" type="submit" disabled={pending}><ProceduralMotion kind="implosion" active={pending}/>Demander cet article</button></form><p role="status">{message}</p><div className="consignment-rows">{orders.length?orders.map(o=><article className="rf-order" key={o.id}><div className="rf-dressing-head"><strong>Commande {o.sku}</strong><span className="rf-status">{labels[o.status]??o.status}</span></div><h3>{(o.price_cents/100).toLocaleString("fr-FR",{style:"currency",currency:"EUR"})}</h3><p>Livraison : {shipping[o.shipment_status??""]??"non planifiée"}</p>{o.tracking_reference&&<p>Suivi : {o.tracking_reference}</p>}{!["cancelled","refunded"].includes(o.status)&&<><progress max={steps.length} value={Math.max(1,steps.indexOf(o.status)+1)}/><ol className="rf-order-steps">{steps.map((step,i)=><li key={step} className={i<=steps.indexOf(o.status)?"is-reached":""}><span>{step===o.status?<ProceduralMotion key={o.status} kind="implosion" duration={1800}/>:i+1}</span>{labels[step]}</li>)}</ol></>}{o.status==="requested"&&<button type="button" disabled={pending} onClick={()=>void send("/api/orders/"+o.id+"/",{action:"cancel"})}>Annuler</button>}</article>):<p>Aucune commande.</p>}</div></section>}
