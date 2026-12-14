function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});}
const ADMIN_EMAIL="fidelityafriteam@gmail.com";
function authorized(request){
  // This endpoint must be protected by a Cloudflare Access application and an allow policy for ADMIN_EMAIL.
  const email=(request.headers.get("Cf-Access-Authenticated-User-Email")||"").toLowerCase();
  return email===ADMIN_EMAIL;
}
export async function onRequestGet({request,env}){
  if(!authorized(request)) return json({error:"Not authorised."},401);
  if(!env.DB) return json({error:"Database is not connected."},503);
  const result=await env.DB.prepare("SELECT id,reference,partnership_type,categories,country,company_name,registration_number,website,business_location,contact_name,job_title,email,phone,markets,catalogue_url,proposal,requirements,status,created_at,updated_at FROM partnership_applications ORDER BY created_at DESC LIMIT 500").all();
  return json({applications:result.results||[]});
}
export async function onRequestPatch({request,env}){
  if(!authorized(request)) return json({error:"Not authorised."},401);
  if(!env.DB) return json({error:"Database is not connected."},503);
  let data; try{data=await request.json();}catch{return json({error:"Invalid request."},400);}
  const allowed=["New","Under review","Due diligence","Contacted","Approved","Declined","Archived"];
  if(!Number.isInteger(data.id)||!allowed.includes(data.status)) return json({error:"Invalid status update."},400);
  await env.DB.prepare("UPDATE partnership_applications SET status=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(data.status,data.id).run();
  return json({ok:true});
}
