function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}})}
const clean=(v,n=4000)=>String(v??'').trim().slice(0,n);
const ADMIN_EMAIL='fidelityafriteam@gmail.com';
function authorised(request){return (request.headers.get('Cf-Access-Authenticated-User-Email')||'').toLowerCase()===ADMIN_EMAIL}
const states=['New','Under review','Awaiting supplier quotes','Quotation prepared','Sent to customer','Approved','Declined','Completed','Archived'];
export async function onRequestPost({request,env}){
 if(!env.DB)return json({error:'The project enquiry service is being configured. Please contact us on WhatsApp +254727423376.'},503);
 let d;try{d=await request.json()}catch{return json({error:'Invalid request.'},400)}
 const required=['name','phone','location','type'];for(const k of required)if(!clean(d[k],300))return json({error:'Please complete all required fields.'},400);
 if(clean(d.email,254)&&! /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(clean(d.email,254)))return json({error:'Please enter a valid email address.'},400);
 const ref='TAS-SOL-'+new Date().toISOString().slice(0,10).replaceAll('-','')+'-'+crypto.randomUUID().slice(0,6).toUpperCase();
 try{await env.DB.prepare(`INSERT INTO solar_project_enquiries(reference,name,phone,email,location,project_type,stage,loads,bill,backup,supply,budget,details) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(ref,clean(d.name,160),clean(d.phone,60),clean(d.email,254),clean(d.location,180),clean(d.type,120),clean(d.stage,100),JSON.stringify(Array.isArray(d.loads)?d.loads.map(x=>clean(x,100)).slice(0,20):[]),clean(d.bill,30),clean(d.backup,100),clean(d.supply,100),clean(d.budget,100),clean(d.details,4000)).run();return json({ok:true,reference:ref},201)}catch(e){return json({error:'We could not save your request. Please try again or contact us by WhatsApp.'},500)}
}
export async function onRequestGet({request,env}){if(!authorised(request))return json({error:'Not authorised.'},401);if(!env.DB)return json({error:'Database is not connected.'},503);const r=await env.DB.prepare('SELECT * FROM solar_project_enquiries ORDER BY created_at DESC LIMIT 500').all();return json({projects:r.results||[]})}
export async function onRequestPatch({request,env}){if(!authorised(request))return json({error:'Not authorised.'},401);if(!env.DB)return json({error:'Database is not connected.'},503);let d;try{d=await request.json()}catch{return json({error:'Invalid request.'},400)}if(!Number.isInteger(d.id)||!states.includes(d.status))return json({error:'Invalid status update.'},400);await env.DB.prepare("UPDATE solar_project_enquiries SET status=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(d.status,d.id).run();return json({ok:true})}
