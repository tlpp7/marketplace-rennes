import {body,fail,stringField,trustedRequest} from "@/lib/security";
import {sql} from "@/lib/db";
import {createToken,recordFailure,throttled} from "@/lib/auth-guard";
import {getServerConfig} from "@/lib/config/env";
import {sendAccountEmail} from "@/lib/mail";
import {publicOrigin} from "@/lib/public-origin";

export const runtime="nodejs";

export async function POST(request:Request){
 try{
  if(!getServerConfig().flags.accountsEnabled)return fail("Comptes indisponibles",503);
  if(!await trustedRequest(request))return fail("Origine non autorisée",403);
  const data=await body(request);
  const email=stringField(data.email,254).toLowerCase();
  if(!/^\S+@\S+\.\S+$/.test(email))return fail("Adresse email invalide",400);
  const key="resend-verification:"+email;
  if(await throttled(key))return fail("Réessaie plus tard",429);
  await recordFailure(key);
  const users=await sql<{id:string}>("SELECT id FROM users WHERE email=$1 AND disabled=false AND email_verified_at IS NULL",[email]);
  if(users.length){
   const token=await createToken(users[0].id,"verify");
   await sendAccountEmail(email,"Confirme ton adresse email",new URL("/api/auth/verify?token="+token,publicOrigin(request)).toString());
  }
  return Response.json({ok:true,message:"Si ce compte nécessite une confirmation, un nouveau lien a été envoyé."});
 }catch{
  return fail("Envoi indisponible, réessaie plus tard",503);
 }
}
