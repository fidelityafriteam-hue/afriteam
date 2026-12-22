function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}})}
const ADMIN='fidelityafriteam@gmail.com';
const clean=(v,n=2000)=>String(v??'').trim().slice(0,n);
const num=(v,def=0)=>{const x=Number(v);return Number.isFinite(x)&&x>=0?x:def};
const quoteStates=['Received','Under review','Shortlisted','Selected','Not selected','Expired'];
function authorised(request){return (request.headers.get('Cf-Access-Authenticated-User-Email')||'').toLowerCase()===ADMIN}
function dbCheck(env){return !!env.DB}
export async function onRequestGet({request,env}){
 if(!authorised(request))return json({error:'Not authorised.'},401);
 if(!dbCheck(env))return json({error:'Database is not connected.'},503);
 try{
  const [s,q,p]=await Promise.all([
   env.DB.prepare('SELECT * FROM solar_suppliers ORDER BY supplier_name').all(),
   env.DB.prepare(`SELECT q.*,s.supplier_name,s.country,p.reference AS project_reference,p.name AS customer_name FROM solar_supplier_quotes q JOIN solar_suppliers s ON s.id=q.supplier_id LEFT JOIN solar_project_enquiries p ON p.id=q.project_id ORDER BY q.created_at DESC LIMIT 1000`).all(),
   env.DB.prepare('SELECT id,reference,name,location,project_type,status FROM solar_project_enquiries ORDER BY created_at DESC LIMIT 500').all()
  ]);
  return json({suppliers:s.results||[],quotes:q.results||[],projects:p.results||[]});
 }catch(e){return json({error:'Supplier comparison tables are not ready. Apply solar-supplier-comparison-migration.sql to the connected D1 database.'},503)}
}
export async function onRequestPost({request,env}){
 if(!authorised(request))return json({error:'Not authorised.'},401);
 if(!dbCheck(env))return json({error:'Database is not connected.'},503);
 let d;try{d=await request.json()}catch{return json({error:'Invalid request.'},400)}
 try{
  if(d.kind==='supplier'){
   const name=clean(d.supplier_name,200),country=clean(d.country,120);
   if(!name||!country)return json({error:'Supplier name and country are required.'},400);
   const r=await env.DB.prepare(`INSERT INTO solar_suppliers(supplier_name,country,contact_name,email,phone,website,product_categories,certifications,after_sales_support,notes) VALUES(?,?,?,?,?,?,?,?,?,?)`)
   .bind(name,country,clean(d.contact_name,160),clean(d.email,254),clean(d.phone,80),clean(d.website,300),clean(d.product_categories,500),clean(d.certifications,1000),clean(d.after_sales_support,1000),clean(d.notes,2000)).run();
   return json({ok:true,id:r.meta?.last_row_id},201);
  }
  if(d.kind==='quote'){
   const supplierId=Number(d.supplier_id),summary=clean(d.system_summary,500),currency=clean(d.currency,8).toUpperCase()||'USD',fx=num(d.exchange_rate_to_kes,0);
   if(!Number.isInteger(supplierId)||supplierId<1||!summary||fx<=0)return json({error:'Choose a supplier, describe the system and enter a valid KES exchange rate.'},400);
   const exists=await env.DB.prepare('SELECT id FROM solar_suppliers WHERE id=?').bind(supplierId).first();
   if(!exists)return json({error:'Supplier not found.'},400);
   const projectId=d.project_id?Number(d.project_id):null;
   if(projectId!==null&&!Number.isInteger(projectId))return json({error:'Invalid project.'},400);
   const equipment=num(d.equipment_price),freight=num(d.freight_cost),clearing=num(d.clearing_cost),delivery=num(d.local_delivery_cost),installation=num(d.installation_cost);
   const total=(equipment+freight+clearing+delivery+installation)*fx;
   const ref='TAS-Q-'+new Date().toISOString().slice(0,10).replaceAll('-','')+'-'+crypto.randomUUID().slice(0,6).toUpperCase();
   await env.DB.prepare(`INSERT INTO solar_supplier_quotes(reference,supplier_id,project_id,system_summary,panel_spec,inverter_spec,battery_spec,other_components,equipment_price,freight_cost,clearing_cost,local_delivery_cost,installation_cost,currency,exchange_rate_to_kes,total_landed_kes,warranty_years,delivery_days,delivery_terms,payment_terms,certifications,after_sales_support,validity_date,notes) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
   .bind(ref,supplierId,projectId,summary,clean(d.panel_spec,1000),clean(d.inverter_spec,1000),clean(d.battery_spec,1000),clean(d.other_components,1500),equipment,freight,clearing,delivery,installation,currency,fx,total,d.warranty_years===''||d.warranty_years==null?null:num(d.warranty_years),d.delivery_days===''||d.delivery_days==null?null:Math.round(num(d.delivery_days)),clean(d.delivery_terms,500),clean(d.payment_terms,500),clean(d.certifications,1000),clean(d.after_sales_support,1000),clean(d.validity_date,30),clean(d.notes,2000)).run();
   return json({ok:true,reference:ref,total_landed_kes:total},201);
  }
  return json({error:'Unknown record type.'},400);
 }catch(e){return json({error:'Could not save this record. Check that the database migration has been applied.'},503)}
}
export async function onRequestPatch({request,env}){
 if(!authorised(request))return json({error:'Not authorised.'},401);
 if(!dbCheck(env))return json({error:'Database is not connected.'},503);
 let d;try{d=await request.json()}catch{return json({error:'Invalid request.'},400)}
 if(!Number.isInteger(d.id)||!quoteStates.includes(d.status))return json({error:'Invalid quote status.'},400);
 try{await env.DB.prepare("UPDATE solar_supplier_quotes SET status=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(d.status,d.id).run();return json({ok:true})}
 catch(e){return json({error:'Could not update quotation status.'},500)}
}