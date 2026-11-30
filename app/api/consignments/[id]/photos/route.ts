import {currentUser,fail,trustedRequest} from "@/lib/security";
import {sql} from "@/lib/db";
export const runtime="nodejs";
const MAX=2*1024*1024;
type Params={params:Promise<{id:string}>};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function validImage(bytes:Buffer,mime:string){
 if(mime==="image/jpeg")return bytes.length>=3&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
 if(mime==="image/png")return bytes.length>=8&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
 if(mime==="image/webp")return bytes.length>=12&&bytes.toString("ascii",0,4)==="RIFF"&&bytes.toString("ascii",8,12)==="WEBP";
 return false;
}
export async function GET(_request:Request,{params}:Params){
 const user=await currentUser();if(!user)return fail("Connexion requise",401);
 const {id}=await params;if(!uuid.test(id))return fail("Identifiant invalide",400);
 const rows=await sql<{id:string}>(`SELECT p.id FROM consignment_photos p JOIN consignment_requests r ON r.id=p.request_id WHERE p.request_id=$1 AND p.owner_id=$2 AND r.owner_id=$2 ORDER BY p.created_at,p.id`,[id,user.id]);
 return Response.json({photos:rows.map(r=>({id:r.id,url:"/api/consignments/"+id+"/photos/"+r.id+"/"}))},{headers:{"Cache-Control":"no-store"}});
}
export async function POST(request:Request,{params}:Params){
 if(!await trustedRequest(request))return fail("Origine non autorisée",403);
 const user=await currentUser();if(!user)return fail("Connexion requise",401);
 const {id}=await params;if(!uuid.test(id))return fail("Identifiant invalide",400);
 const own=await sql<{id:string}>(`SELECT id FROM consignment_requests WHERE id=$1 AND owner_id=$2 AND status NOT IN ('withdrawn','declined')`,[id,user.id]);
 if(!own.length)return fail("Dépôt introuvable ou fermé",404);
 const announced=Number(request.headers.get("content-length"));
 if(!Number.isSafeInteger(announced)||announced<=0||announced>MAX+65536)return fail("Photo trop volumineuse (2 Mo maximum)",413);
 if(!request.headers.get("content-type")?.startsWith("multipart/form-data;"))return fail("Formulaire attendu",415);
 const form=await request.formData();const file=form.get("photo");
 if(!(file instanceof File)||file.size===0||file.size>MAX)return fail("Photo invalide (2 Mo maximum)",400);
 const bytes=Buffer.from(await file.arrayBuffer());
 if(!validImage(bytes,file.type))return fail("Format accepté : JPG, PNG ou WebP",415);
 const rows=await sql<{id:string}>(`INSERT INTO consignment_photos(request_id,owner_id,mime_type,bytes)
 SELECT $1,$2,$3,$4 WHERE (SELECT COUNT(*) FROM consignment_photos WHERE request_id=$1 AND owner_id=$2)<5 RETURNING id`,[id,user.id,file.type,bytes]);
 if(!rows.length)return fail("Maximum 5 photos par vêtement",409);
 return Response.json({photo:{id:rows[0].id,url:"/api/consignments/"+id+"/photos/"+rows[0].id+"/"}},{status:201});
}
