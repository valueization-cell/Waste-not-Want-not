import { createClient } from "npm:@supabase/supabase-js@2.89.0";
import Stripe from "npm:stripe@17.7.0";
const cors = {
  "Access-Control-Allow-Origin": Deno.env.get("APP_URL") ?? "https://valueization.com",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status=200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, "Content-Type": "application/json" },
});
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok",{headers:cors});
  if (req.method !== "POST") return json({error:"Method not allowed"},405);
  const auth=req.headers.get("Authorization");
  if(!auth)return json({error:"Sign-in is required."},401);
  try {
    const supabase=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_ANON_KEY")!,{
      global:{headers:{Authorization:auth}}
    });
    const {data:userData,error:userError}=await supabase.auth.getUser();
    if(userError||!userData.user)return json({error:"Your session is invalid. Sign in again."},401);
    const {data:sub,error:subError}=await supabase.from("business_subscriptions")
      .select("provider_customer_id").eq("owner_id",userData.user.id).maybeSingle();
    if(subError)throw subError;
    if(!sub?.provider_customer_id)return json({error:"No Stripe customer is linked to this account yet."},404);
    const secret=Deno.env.get("STRIPE_SECRET_KEY");
    if(!secret)return json({error:"Secure billing is awaiting Stripe configuration."},503);
    const stripe=new Stripe(secret);
    const appUrl=Deno.env.get("APP_URL")??"https://valueization.com";
    const session=await stripe.billingPortal.sessions.create({
      customer:sub.provider_customer_id,
      return_url:`${appUrl}/?billing=managed#account`
    });
    return json({url:session.url});
  } catch(error) {
    console.error("Billing portal error:",error);
    return json({error:"Billing management could not be opened. Please try again later."},500);
  }
});
