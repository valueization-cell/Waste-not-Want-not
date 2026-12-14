import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
const sb=createClient("https://zszviwyrzeqbhgtsvzpt.supabase.co","sb_publishable_wUa9-C5ZRxvIUap3LwumAQ_VHI0gLO0");
const $=id=>document.getElementById(id);
const status=(id,msg,bad=false)=>{const n=$(id);if(n){n.textContent=msg;n.dataset.state=bad?"error":"success";}};
const vals=f=>Object.fromEntries(new FormData(f).entries());
const esc=v=>String(v??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
let user=null, files=[];
function fill(id,rows,placeholder){const s=$(id);if(!s)return;const prev=s.value;s.replaceChildren(new Option(placeholder,""));rows.forEach(x=>s.add(new Option(x.title+" · "+x.material_type,x.id)));if(rows.some(x=>x.id===prev))s.value=prev;}

async function loadAdminQueue(){
 const panel=$("admin-review-panel");
 if(!panel||user?.app_metadata?.role!=="admin")return;
 panel.hidden=false;
 const [businesses,evidenceRows,impacts]=await Promise.all([
  sb.from("business_profiles").select("id,company_name,business_type,city,region,created_at").eq("verification_status","pending").order("created_at",{ascending:true}).limit(50),
  sb.from("evidence_files").select("id,storage_path,original_filename,evidence_type,mime_type,size_bytes,created_at").eq("verified",false).order("created_at",{ascending:true}).limit(50),
  sb.from("impact_events").select("id,event_type,amount,unit,description,recorded_at,evidence_file_id").eq("verification_status","pending").order("recorded_at",{ascending:true}).limit(50)
 ]);
 const render=(id,rows,empty,makeCard)=>{
  const node=$(id);node.replaceChildren();
  if(!rows?.length){node.textContent=empty;return;}
  rows.forEach(row=>node.append(makeCard(row)));
 };
 const card=(title,detail,actions)=>{
  const article=document.createElement("article");article.className="public-card";
  const h=document.createElement("h4");h.textContent=title;
  const p=document.createElement("p");p.textContent=detail;
  article.append(h,p);
  actions.forEach(([label,handler])=>{const b=document.createElement("button");b.type="button";b.className="text-link";b.textContent=label;b.addEventListener("click",handler);article.append(b);});
  return article;
 };
 render("admin-business-queue",businesses.data||[],"No pending business registrations.",row=>card(row.company_name,[row.business_type,row.city,row.region].filter(Boolean).join(" · "),[
  ["Approve",()=>review("business_profiles",row.id,{verification_status:"approved"})],
  ["Suspend",()=>review("business_profiles",row.id,{verification_status:"suspended"})]
 ]));
 render("admin-evidence-queue",evidenceRows.data||[],"No unverified evidence files.",row=>card(row.original_filename,row.evidence_type+" · "+Math.ceil(row.size_bytes/1024)+" KB",[
  ["Open evidence",async()=>{
   const file=await sb.storage.from("material-evidence").createSignedUrl(row.storage_path,120);
   if(file.error)return status("operations-status",file.error.message,true);
   window.open(file.data.signedUrl,"_blank","noopener,noreferrer");
  }],
  ["Verify evidence",()=>review("evidence_files",row.id,{verified:true})]
 ]));
 render("admin-impact-queue",impacts.data||[],"No pending impact submissions.",row=>card(row.amount+" "+row.unit+" · "+row.event_type.replaceAll("_"," "),row.description||"No description. "+(row.evidence_file_id?"Evidence attached.":"No evidence attached."),[
  ["Verify impact",()=>review("impact_events",row.id,{verified:true,verification_status:"verified"})],
  ["Reject",()=>review("impact_events",row.id,{verified:false,verification_status:"rejected"})]
 ]));
 if(businesses.error||evidenceRows.error||impacts.error)status("operations-status","Some administrator review queues could not be loaded.",true);
}
async function review(table,id,values){
 try{
  const result=await sb.from(table).update(values).eq("id",id);
  if(result.error)throw result.error;
  status("operations-status","Review decision saved.");
  await loadAdminQueue();
  await load();
 }catch(error){status("operations-status",error.message||"Review decision could not be saved.",true);}
}
\nasync function load(){
 if(!user)return;
 const [m,r,e,i,b]=await Promise.all([
  sb.from("material_listings").select("id,title,material_type,created_at").eq("owner_id",user.id).order("created_at",{ascending:false}),
  sb.from("partner_routes").select("id,partner_name,partner_type,route_status,notes").eq("owner_id",user.id).order("created_at",{ascending:false}).limit(30),
  sb.from("evidence_files").select("id,storage_path,original_filename,evidence_type,mime_type,size_bytes").eq("owner_id",user.id).order("created_at",{ascending:false}).limit(50),
  sb.from("impact_events").select("id,event_type,amount,unit,verification_status,description").eq("owner_id",user.id).order("recorded_at",{ascending:false}).limit(50),
  sb.from("business_subscriptions").select("status,plan_key").eq("owner_id",user.id).maybeSingle()
 ]);
 if(m.error)throw m.error;
 const materials=m.data||[];fill("route-material-select",materials,"Select a material");fill("evidence-material-select",materials,"Select a material");fill("impact-material-select",materials,"Select a material");
 files=e.data||[];
 const es=$("impact-evidence-select");if(es){es.replaceChildren(new Option("No evidence attached",""));files.forEach(x=>es.add(new Option(x.original_filename,x.id)));}
 const routesNode=$("my-partner-routes");routesNode.innerHTML=r.error?"Routes unavailable":(r.data.length?r.data.map(x=>`<article class="public-card"><span>${esc(x.partner_type)} · ${esc(x.route_status)}</span><h4>${esc(x.partner_name)}</h4><p>${esc(x.notes||"")}</p><div class="route-status-edit"><select aria-label="Update route status" data-route-status><option value="proposed" ${x.route_status==="proposed"?"selected":""}>Proposed</option><option value="accepted" ${x.route_status==="accepted"?"selected":""}>Accepted</option><option value="declined" ${x.route_status==="declined"?"selected":""}>Declined</option><option value="completed" ${x.route_status==="completed"?"selected":""}>Completed</option><option value="cancelled" ${x.route_status==="cancelled"?"selected":""}>Cancelled</option></select><button type="button" class="text-link" data-save-route="${esc(x.id)}">Save status</button></div></article>`).join(""):"No routes submitted.");
 routesNode.querySelectorAll("[data-save-route]").forEach(btn=>btn.addEventListener("click",async()=>{
  const id=btn.dataset.saveRoute, select=btn.parentElement.querySelector("[data-route-status]");
  btn.disabled=true;
  try{
    const result=await sb.from("partner_routes").update({route_status:select.value,updated_at:new Date().toISOString()}).eq("id",id).eq("owner_id",user.id);
    if(result.error)throw result.error;
    status("operations-status","Partner route status updated.");
    await load();
  }catch(error){status("operations-status",error.message||"Route status could not be updated.",true);}
  finally{btn.disabled=false;}
}));
const en=$("my-evidence-files");en.replaceChildren();
 if(e.error)en.textContent="Evidence unavailable.";else if(!files.length)en.textContent="No evidence uploaded.";else files.forEach(x=>{const a=document.createElement("article");a.className="public-card";const h=document.createElement("h4");h.textContent=x.original_filename;const p=document.createElement("p");p.textContent=x.evidence_type+" · "+Math.ceil(x.size_bytes/1024)+" KB";const btn=document.createElement("button");btn.type="button";btn.className="text-link";btn.textContent="Open private file";btn.addEventListener("click",async()=>{const z=await sb.storage.from("material-evidence").createSignedUrl(x.storage_path,120);if(z.error)return status("operations-status",z.error.message,true);window.open(z.data.signedUrl,"_blank","noopener,noreferrer");});a.append(h,p,btn);en.append(a);});
 $("my-impact-records").innerHTML=i.error?"Impact records unavailable":(i.data.length?i.data.map(x=>`<article class="public-card"><span>${esc(x.verification_status)}</span><h4>${esc(x.amount)} ${esc(x.unit)} · ${esc(x.event_type.replaceAll("_"," "))}</h4><p>${esc(x.description||"")}</p></article>`).join(""):"No impact records submitted.");
 $("billing-status").textContent=b.error?"Subscription status unavailable":(b.data?"Current plan: "+b.data.plan_key+" · "+b.data.status:"No active business subscription.");\n if(user.app_metadata?.role==="admin")await loadAdminQueue();
}
$("partner-route-form")?.addEventListener("submit",async ev=>{ev.preventDefault();if(!user)return;const f=ev.currentTarget,v=vals(f),btn=f.querySelector("button");btn.disabled=true;try{const z=await sb.from("partner_routes").insert({owner_id:user.id,material_listing_id:v.material_listing_id,partner_name:v.partner_name.trim(),partner_type:v.partner_type,partner_website:v.partner_website||null,destination_city:v.destination_city||null,notes:v.notes||null});if(z.error)throw z.error;f.reset();await load();status("operations-status","Partner route saved.");}catch(e){status("operations-status",e.message,true);}finally{btn.disabled=false;}});
$("evidence-upload-form")?.addEventListener("submit",async ev=>{ev.preventDefault();if(!user)return;const f=ev.currentTarget,v=vals(f),file=v.evidence_file,btn=f.querySelector("button");if(!file||!file.size)return status("operations-status","Choose a file.",true);if(!["image/jpeg","image/png","image/webp","application/pdf"].includes(file.type)||file.size>10485760)return status("operations-status","Use JPG, PNG, WebP, or PDF up to 10 MB.",true);btn.disabled=true;const path=user.id+"/"+crypto.randomUUID()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_").slice(-100);try{const up=await sb.storage.from("material-evidence").upload(path,file,{contentType:file.type,upsert:false});if(up.error)throw up.error;const z=await sb.from("evidence_files").insert({owner_id:user.id,material_listing_id:v.material_listing_id,evidence_type:v.evidence_type,storage_path:path,original_filename:file.name,mime_type:file.type,size_bytes:file.size});if(z.error){await sb.storage.from("material-evidence").remove([path]);throw z.error;}f.reset();await load();status("operations-status","Evidence uploaded privately.");}catch(e){status("operations-status",e.message,true);}finally{btn.disabled=false;}});
$("impact-submit-form")?.addEventListener("submit",async ev=>{ev.preventDefault();if(!user)return;const f=ev.currentTarget,v=vals(f),amount=Number(v.amount),btn=f.querySelector("button");if(!Number.isFinite(amount)||amount<0)return status("operations-status","Enter a valid quantity.",true);btn.disabled=true;try{const z=await sb.from("impact_events").insert({owner_id:user.id,material_listing_id:v.material_listing_id,evidence_file_id:v.evidence_file_id||null,event_type:v.event_type,amount,unit:v.unit.trim(),description:v.description||null,verified:false,verification_status:"pending"});if(z.error)throw z.error;f.reset();await load();status("operations-status","Impact submission saved for independent verification.");}catch(e){status("operations-status",e.message,true);}finally{btn.disabled=false;}});
$("manage-billing-button")?.addEventListener("click",async()=>{
 if(!user)return status("billing-status","Sign in first.",true);
 const btn=$("manage-billing-button");btn.disabled=true;
 try{const z=await sb.functions.invoke("create-billing-portal",{body:{}});if(z.error)throw z.error;if(!z.data?.url)throw new Error("Billing portal is not configured.");location.assign(z.data.url);}
 catch(e){status("billing-status",e.message,true);}finally{btn.disabled=false;}
});
document.querySelectorAll("[data-checkout-plan]").forEach(btn=>btn.addEventListener("click",async()=>{if(!user)return status("billing-status","Sign in first.",true);btn.disabled=true;try{const z=await sb.functions.invoke("create-checkout-session",{body:{plan_key:btn.dataset.checkoutPlan}});if(z.error)throw z.error;if(!z.data?.url)throw new Error("Checkout is not configured.");location.assign(z.data.url);}catch(e){status("billing-status",e.message,true);}finally{btn.disabled=false;}}));
sb.auth.getSession().then(({data,error})=>{if(error)return status("operations-status",error.message,true);user=data.session?.user||null;if(user)load().catch(e=>status("operations-status",e.message,true));});
sb.auth.onAuthStateChange((_e,s)=>{user=s?.user||null;if(user)load().catch(e=>status("operations-status",e.message,true));});
