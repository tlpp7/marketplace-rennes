"use client";
import ProceduralMotion from "@/components/ProceduralMotion";import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
type UserData={user:{id:string;handle:string};profile:{kind:string;approved:boolean}|null};
type Conversation={id:string;correspondent:string};
type Appointment={id:string;starts_at:string;status:string;requester_id:string;provider_id:string};
export default function MemberDashboard({initialView="messages"}:{initialView?:"messages"|"profile"}={}){
 const router=useRouter();
 const [offer,setOffer]=useState(false);const [amount,setAmount]=useState("");const [article,setArticle]=useState("");
 const [sending,setSending]=useState(false);
 const [view,setView]=useState<"messages"|"profile"|"following"|"appointments">(initialView);
 const [profileKind,setProfileKind]=useState("buyer"),[city,setCity]=useState("Rennes"),[bio,setBio]=useState(""),[me,setMe]=useState<UserData|null>(null),[conversations,setConversations]=useState<Conversation[]>([]),[appointments,setAppointments]=useState<Appointment[]>([]),[follows,setFollows]=useState<{id:string;handle:string}[]>([]),[error,setError]=useState(""),[target,setTarget]=useState(""),[note,setNote]=useState(""),[date,setDate]=useState(""),[active,setActive]=useState<string|null>(null),[messages,setMessages]=useState<{id:string;body:string;sender:string}[]>([]),[draft,setDraft]=useState("");
 async function get(url:string){const r=await fetch(url,{cache:"no-store"});if(!r.ok)throw Error(r.status===401?"Connecte-toi pour accéder à cet espace":"Service indisponible");return r.json()}
 async function refresh(){try{const me=await get("/api/me/");setMe(me);const profile=await get("/api/profile/");if(profile.profile){setProfileKind(profile.profile.kind);setCity(profile.profile.city);setBio(profile.profile.bio)}const [f,c,a]=await Promise.all([get("/api/follows/"),get("/api/conversations/"),get("/api/appointments/")]);setFollows(f.follows);setConversations(c.conversations);setAppointments(a.appointments);setError("")}catch(e){setError(e instanceof Error?e.message:"Erreur")}}
 useEffect(() => {
  let cancelled = false;

  async function loadInitial() {
    try {
      const meData = await get("/api/me/");
      const profileData = await get("/api/profile/");
      const [f, c, a] = await Promise.all([
        get("/api/follows/"),
        get("/api/conversations/"),
        get("/api/appointments/")
      ]);

      if (cancelled) return;

      setMe(meData);

      if (profileData.profile) {
        setProfileKind(profileData.profile.kind);
        setCity(profileData.profile.city);
        setBio(profileData.profile.bio);
      }

      setFollows(f.follows);
      setConversations(c.conversations);
      setAppointments(a.appointments);
      setError("");
    } catch (e) {
      if (!cancelled) {
        setError(e instanceof Error ? e.message : "Erreur");
      }
    }
  }

  void loadInitial();

  return () => {
    cancelled = true;
  };
}, []);
 async function send(path:string,body:object,method="POST"){try{const r=await fetch(path,{method,headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const j=await r.json();if(!r.ok)throw Error(j.error??"Échec");setError("Action enregistrée");await refresh();return j}catch(e){setError(e instanceof Error?e.message:"Erreur");return null}}
 async function openConversation(id:string){try{const j=await get("/api/messages/?conversationId="+encodeURIComponent(id));setActive(id);setMessages(j.messages)}catch(e){setError(String(e))}}
 if(!me)return <div className="account-panel"><p>{error||"Chargement de ton espace…"}</p><a className="button button-dark" href="/compte/">Connexion →</a></div>;

 return <div className="member-panel member-messenger">
 <div className="member-messenger-tabs" role="group" aria-label="Rubriques du profil">
 {(["messages","profile","following","appointments"] as const).map(v=><button type="button" key={v} className={view===v?"is-active":""} aria-pressed={view===v} onClick={()=>setView(v)}>{v==="messages"?"Messagerie":v==="profile"?"Mon profil":v==="following"?"Abonnements":"Rendez-vous"}</button>)}
 </div>
 {view==="messages"&&<div className={"member-chat-layout"+(active?" has-active":"")}>
 <aside className="member-chat-sidebar"><div className="member-chat-sidebar-title"><h3>Messages</h3><span>{conversations.length} conversation(s)</span></div>
 <form className="member-chat-new" onSubmit={async e=>{e.preventDefault();const j=await send("/api/conversations/",{handle:target});if(j?.conversationId){await openConversation(j.conversationId);setTarget("")}}}><label htmlFor="new-chat-handle">Nouvelle conversation</label><div><input id="new-chat-handle" placeholder="Pseudo du membre" value={target} onChange={e=>setTarget(e.target.value)} required/><button type="submit" aria-label="Créer la conversation">+</button></div></form>
 <div className="member-chat-list">{conversations.length?conversations.map(c=><button type="button" key={c.id} className={active===c.id?"is-active":""} onClick={()=>void openConversation(c.id)}><span className="member-chat-avatar" aria-hidden="true">{c.correspondent.slice(0,1).toUpperCase()}</span><span><strong>{c.correspondent}</strong><small>Voir la conversation</small></span><span aria-hidden="true">›</span></button>):<p className="member-chat-empty">Aucune conversation pour le moment.</p>}</div></aside>
 <section className="member-chat-thread">{active?<><header><button type="button" className="rf-chat-back" onClick={()=>{setActive(null);setOffer(false)}} aria-label="Retour aux conversations">‹</button><span className="member-chat-avatar" aria-hidden="true">{(conversations.find(c=>c.id===active)?.correspondent??"M").slice(0,1).toUpperCase()}</span><div><strong>{conversations.find(c=>c.id===active)?.correspondent??"Conversation"}</strong><small>Messagerie Renn’Fripes</small></div></header><div className="rf-offer-card"><div><strong>Négociation</strong><small>Proposition non contractuelle</small></div><button type="button" className="rf-filter-button" onClick={()=>setOffer(v=>!v)}><ProceduralMotion kind="bipolar" active={offer}/> Faire une offre</button></div>{offer&&<form className="rf-offer-form" onSubmit={async e=>{e.preventDefault();setSending(true);try{const j=await send("/api/messages/",{conversationId:active,message:"Proposition non contractuelle : "+Number(amount).toLocaleString("fr-FR",{style:"currency",currency:"EUR"})+(article.trim()?" · "+article.trim():"")});if(j){setOffer(false);setAmount("");setArticle("");await openConversation(active)}}finally{setSending(false)}}}><ProceduralMotion kind="bipolar"/><label>Montant (€)<input required type="number" min="0.01" max="100000" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)}/></label><label>Article ou référence (facultatif)<input maxLength={100} value={article} onChange={e=>setArticle(e.target.value)}/></label><button className="button button-dark" disabled={sending}>Envoyer la proposition</button></form>}<div className="member-chat-messages" role="log" aria-label="Messages de la conversation">{messages.length?messages.map(m=><div key={m.id} className={m.sender===me.user.handle?"member-chat-bubble is-mine":"member-chat-bubble"}><small>{m.sender}</small><p>{m.body}</p></div>):<p className="member-chat-empty">Commencez la conversation.</p>}</div><form className="member-chat-compose" onSubmit={async e=>{e.preventDefault();setSending(true);try{const j=await send("/api/messages/",{conversationId:active,message:draft});if(j){setDraft("");await openConversation(active)}}finally{setSending(false)}}}><label className="sr-only" htmlFor="member-chat-input">Votre message</label><input id="member-chat-input" value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Écrire un message…" maxLength={2000} required/><button type="submit" disabled={sending} className="button button-dark"><ProceduralMotion kind="transmission" active={sending}/>Envoyer ↗</button></form></>:<div className="member-chat-placeholder"><span aria-hidden="true">✉</span><h3>Vos conversations</h3><p>Sélectionnez une discussion ou démarrez-en une nouvelle.</p></div>}</section>
 </div>}
 {view==="profile"&&<section className="member-profile-editor"><h3>Mon profil public</h3><p>Profil {me.profile?.kind??"membre"} · {me.profile?.approved?"Approuvé":"En attente de validation"}. Une validation est requise avant affichage comme revendeur ou prestataire.</p><form onSubmit={async e=>{e.preventDefault();await send("/api/profile/",{kind:profileKind,city,bio},"PATCH")}}><label>Type de compte<select value={profileKind} onChange={e=>setProfileKind(e.target.value)}><option value="buyer">Acheteur</option><option value="reseller">Revendeur</option><option value="care">Prestataire textile</option></select></label><label>Ville<input maxLength={100} value={city} onChange={e=>setCity(e.target.value)}/></label><label>Présentation<textarea maxLength={500} value={bio} onChange={e=>setBio(e.target.value)}/></label><button className="button button-dark" type="submit">Enregistrer mon profil</button></form></section>}
 {view==="following"&&<section className="member-social-panel"><h3>Mes abonnements</h3><form onSubmit={async e=>{e.preventDefault();await send("/api/follows/",{handle:target});setTarget("")}}><label>Suivre un membre<input value={target} required onChange={e=>setTarget(e.target.value)} placeholder="Pseudo du membre"/></label><button className="button button-dark" type="submit">Suivre</button></form>{follows.length?follows.map(f=><div className="member-social-row" key={f.id}><strong>{f.handle}</strong><button type="button" onClick={()=>void send("/api/follows/",{handle:f.handle},"DELETE")}>Ne plus suivre</button></div>):<p>Aucun revendeur suivi.</p>}</section>}
 {view==="appointments"&&<section className="member-social-panel"><h3>Mes rendez-vous</h3><form onSubmit={async e=>{e.preventDefault();await send("/api/appointments/",{providerHandle:target,startsAt:new Date(date).toISOString(),note})}}><label>Identifiant du prestataire<input required value={target} onChange={e=>setTarget(e.target.value)}/></label><label>Créneau souhaité<input type="datetime-local" required value={date} onChange={e=>setDate(e.target.value)}/></label><label>Informations<textarea maxLength={500} value={note} onChange={e=>setNote(e.target.value)}/></label><button className="button button-dark" type="submit">Demander un rendez-vous</button></form>{appointments.length?appointments.map(a=><div className="member-social-row" key={a.id}><span>{new Date(a.starts_at).toLocaleString("fr-FR")} · {a.status}</span>{a.status==="requested"&&<span className="admin-actions">{a.requester_id===me.user.id?<button type="button" onClick={()=>void send("/api/appointments/"+a.id,{action:"cancel"},"PATCH")}>Annuler</button>:a.provider_id===me.user.id?<><button type="button" onClick={()=>void send("/api/appointments/"+a.id,{action:"accept"},"PATCH")}>Accepter</button><button type="button" onClick={()=>void send("/api/appointments/"+a.id,{action:"decline"},"PATCH")}>Refuser</button></>:null}</span>}</div>):<p>Aucune demande.</p>}</section>}
 <div className="member-account-footer"><p aria-live="polite" role="status">{error}</p><button className="button button-plain" type="button" onClick={async()=>{await send("/api/auth/logout",{});router.replace("/compte/");router.refresh()}}>Se déconnecter</button></div>
 </div>
}
