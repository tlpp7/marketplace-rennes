import nodemailer from "nodemailer";
import {getServerConfig} from "@/lib/config/env";

const TIMEOUT_MS=10000;
export async function sendAccountEmail(to:string,subject:string,actionUrl:string){
 const {mail}=getServerConfig();
 if(!mail.configured)throw Error("Envoi email non configuré");
 const text=`Renn'Fripes : ${subject}\n\nOuvre ce lien : ${actionUrl}\n\nCe lien expire rapidement. Ignore ce message si tu n'as rien demandé.`;
 if(mail.provider==="resend"){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),TIMEOUT_MS);
  try{
   const response=await fetch("https://api.resend.com/emails",{
    method:"POST",signal:controller.signal,
    headers:{"Authorization":`Bearer ${mail.apiKey}`,"Content-Type":"application/json"},
    body:JSON.stringify({from:mail.from,to:[to],subject,text})
   });
   if(!response.ok)throw Error(`Email API rejected request (HTTP ${response.status})`);
  }finally{clearTimeout(timeout)}
  return;
 }
 const smtp=nodemailer.createTransport({
  host:mail.host,port:mail.port,secure:mail.secure,
  auth:{user:mail.username,pass:mail.password},
  connectionTimeout:TIMEOUT_MS,greetingTimeout:TIMEOUT_MS,socketTimeout:TIMEOUT_MS
 });
 try{await smtp.sendMail({from:mail.from,to,subject,text})}
 finally{smtp.close()}
}
