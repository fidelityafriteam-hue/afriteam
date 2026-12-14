function json(data, status=200) {
  return new Response(JSON.stringify(data), {status, headers: {"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
}
const clean = (v, max=4000) => String(v ?? "").trim().slice(0,max);
export async function onRequestPost({request, env}) {
  if (!env.DB) return json({error:"Application service is being configured. Please contact us by email."},503);
  let data;
  try { data = await request.json(); } catch { return json({error:"Invalid application data."},400); }
  if (clean(data.website_url, 300) && clean(data.website_url, 300).length > 300) return json({error:"Invalid submission."},400);
  const required=["partnershipType","country","companyName","businessLocation","contactName","email","phone","proposal"];
  for (const key of required) if (!clean(data[key], key==="proposal"?4000:300)) return json({error:"Please complete all required fields."},400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(data.email,254))) return json({error:"Please enter a valid email address."},400);
  if (data.consent !== true) return json({error:"Consent is required."},400);
  const categories=Array.isArray(data.categories) ? data.categories.map(x=>clean(x,100)).filter(Boolean).slice(0,10) : [];
  if (!categories.length) return json({error:"Select at least one category."},400);
  const reference="TAS-"+new Date().toISOString().slice(0,10).replaceAll("-","")+"-"+crypto.randomUUID().slice(0,8).toUpperCase();
  try {
    await env.DB.prepare(`INSERT INTO partnership_applications
      (reference,partnership_type,categories,country,company_name,registration_number,website,business_location,contact_name,job_title,email,phone,markets,catalogue_url,proposal,requirements,consent)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .bind(reference,clean(data.partnershipType,120),JSON.stringify(categories),clean(data.country,120),clean(data.companyName,200),clean(data.registrationNumber,120),clean(data.website,300),clean(data.businessLocation,200),clean(data.contactName,160),clean(data.jobTitle,120),clean(data.email,254),clean(data.phone,60),clean(data.markets,300),clean(data.catalogue,500),clean(data.proposal,4000),clean(data.requirements,3000))
      .run();
    return json({ok:true,reference});
  } catch (e) {
    return json({error:"We could not save your application. Please try again or contact us by email."},500);
  }
}
