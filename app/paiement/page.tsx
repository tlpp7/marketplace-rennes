import Link from "next/link";
import {getLiveProducts} from "@/modules/catalog/live";
export const dynamic="force-dynamic";
export const metadata={title:"Paiement en préparation | Renn'Fripes",robots:{index:false,follow:false}};
const euros=(cents:number)=>new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(cents/100);
export default async function PaymentPreview(){
 let products:Awaited<ReturnType<typeof getLiveProducts>>=[];
 let unavailable=false;
 try{products=await getLiveProducts()}catch{unavailable=true}
 return <main className="shell" style={{maxWidth:880,paddingTop:64,paddingBottom:96}}>
  <span className="section-kicker">RENN’FRIPES / PAIEMENT SÉCURISÉ</span>
  <h1 style={{fontFamily:"Georgia,serif",fontSize:"clamp(38px,6vw,68px)",fontWeight:400}}>Ton passage en caisse.</h1>
  <p role="status" className="demo-note"><strong>Prévisualisation uniquement.</strong> Le paiement Stripe est en cours de préparation. Aucun paiement, réservation ou prélèvement n'est possible ici.</p>
  <section aria-labelledby="stock-heading" style={{padding:"24px 0"}}>
   <h2 id="stock-heading">Articles réellement publiés</h2>
   {unavailable?<p>Le stock est momentanément inaccessible. Aucun paiement possible.</p>:products.length===0?<p>Aucun article réel disponible pour le moment.</p>:<ul style={{listStyle:"none",padding:0}}>{products.slice(0,8).map(p=><li key={p.id} style={{display:"flex",justifyContent:"space-between",gap:16,padding:"16px 0",borderBottom:"1px solid #ddd"}}><span>{p.name} · {p.size}<small style={{display:"block",color:"#6b716b"}}>{p.id} — article unique, non réservé</small></span><strong>{euros(Math.round(p.price*100))}</strong></li>)}</ul>}
  </section>
  <section aria-labelledby="checkout-heading" style={{border:"1px solid #d6dbd0",borderRadius:12,padding:24,background:"#fff"}}>
   <h2 id="checkout-heading">Comment fonctionnera le paiement ?</h2>
   <ol><li>Choisir une pièce réellement disponible.</li><li>Vérifier le prix, les frais et les conditions de vente.</li><li>Payer sur la page sécurisée Stripe Checkout.</li><li>Recevoir la confirmation après vérification serveur du paiement.</li></ol>
   <p>Les commissions et frais seront affichés avant validation. Les données bancaires ne seront pas collectées par Renn’Fripes.</p>
   <button type="button" disabled style={{padding:"15px 20px",borderRadius:6,border:0,background:"#b8bdb8",color:"#fff",cursor:"not-allowed"}}>Payer avec Stripe — bientôt disponible</button>
  </section>
  <p style={{marginTop:28}}><Link href="/catalogue/" className="button button-dark">Retour au catalogue →</Link></p>
 </main>;
}
