import {currentUser,fail} from "@/lib/security";
import {sql} from "@/lib/db";
export async function GET(){
 try{if(!await currentUser())return fail("Connexion requise",401);const [r]=await sql<{available:boolean}>("SELECT to_regclass('consignment_request_media') IS NOT NULL AS available");return Response.json({available:r.available});}catch{return fail("Stockage indisponible",503)}
}
