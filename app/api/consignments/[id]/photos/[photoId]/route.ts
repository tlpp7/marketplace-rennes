import {currentUser,fail,trustedRequest} from "@/lib/security";
import {sql} from "@/lib/db";
export const runtime="nodejs";
type Params={params:Promise<{id:string;photoId:string}>};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function GET(_request:Request,{params}:Params){
 const user=await currentUser();if(!user)return fail("Connexion requise",401);
 const {id,photoId}=await params;if(!uuid.test(id)||!uuid.test(photoId))return fail("Identifiant invalide",400);
 const rows=await sql<{mime_type:string;bytes:Buffer}>(`SELECT p.mime_type,p.bytes FROM consignment_photos p JOIN consignment_requests r ON r.id=p.request_id WHERE p.id=$1 AND p.request_id=$2 AND p.owner_id=$3 AND r.owner_id=$3`,[photoId,id,user.id]);
 if(!rows.length)return fail("Photo introuvable",404);
 return new Response(new Uint8Array(rows[0].bytes),{headers:{"Content-Type":rows[0].mime_type,"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'; sandbox"}});
}
export async function DELETE(request:Request,{params}:Params){
 if(!await trustedRequest(request))return fail("Origine non autorisée",403);
 const user=await currentUser();if(!user)return fail("Connexion requise",401);
 const {id,photoId}=await params;if(!uuid.test(id)||!uuid.test(photoId))return fail("Identifiant invalide",400);
 const rows=await sql<{id:string}>(`DELETE FROM consignment_photos p USING consignment_requests r WHERE p.id=$1 AND p.request_id=$2 AND p.owner_id=$3 AND r.id=p.request_id AND r.owner_id=$3 RETURNING p.id`,[photoId,id,user.id]);
 if(!rows.length)return fail("Photo introuvable",404);
 return Response.json({ok:true});
}
