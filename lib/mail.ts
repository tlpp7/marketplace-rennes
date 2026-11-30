import nodemailer from "nodemailer";
import {getServerConfig} from "@/lib/config/env";

export async function sendAccountEmail(to:string,subject:string,actionUrl:string){
 const {mail,resend}=getServerConfig();
 const message=`Renn'Fripes : ${subject}\n\nOuvre ce lien : ${actionUrl}\n\nCe lien expire rapidement. Ignore ce message si tu n'as rien demandé.`;
 if(resend.apiKey){
  if(!resend.from)throw Error("RESEND_FROM or SMTP_FROM is required");
  const response=await fetch("https://api.resend.com/emails",{
   method:"POST",
   headers:{"Authorization":`Bearer ${resend.apiKey}`,"Content-Type":"application/json"},
   body:JSON.stringify({from:resend.from,to:[to],subject,text:message}),
   signal:AbortSignal.timeout(10000),
  });
  if(!response.ok)throw Error(`Resend email delivery failed (HTTP ${response.status})`);
  return;
 }
 if(!mail.configured)throw Error("Email provider not configured");
 const smtp=nodemailer.createTransport({host:mail.host,port:mail.port,secure:mail.secure,auth:{user:mail.username,pass:mail.password}});
 await smtp.sendMail({from:mail.from,to,subject,text:message});
}
