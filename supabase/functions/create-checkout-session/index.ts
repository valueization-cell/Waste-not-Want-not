import { createClient } from "npm:@supabase/supabase-js@2.89.0";
import Stripe from "npm:stripe@17.7.0";

const cors = {
  "Access-Control-Allow-Origin": Deno.env.get("APP_URL") ?? "https://valueization.com",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, "Content-Type": "application/json" },
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const auth = req.headers.get("Authorization");
    if (!auth) return json({ error: "Sign-in is required." }, 401);
    const url = Deno.env.get("SUPABASE_URL")!;
    const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(url, anon, { global: { headers: { Authorization: auth } } });
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) return json({ error: "Your session is invalid. Sign in again." }, 401);

    const body = await req.json();
    const planKey = body?.plan_key;
    const priceId = planKey === "business_pro"
      ? Deno.env.get("STRIPE_PRICE_ID_BUSINESS_PRO")
      : planKey === "business_plus"
        ? Deno.env.get("STRIPE_PRICE_ID_BUSINESS_PLUS")
        : null;
    if (!priceId) return json({ error: "This business plan is not configured for checkout yet." }, 503);

    const { data: business, error: businessError } = await supabase
      .from("business_profiles").select("id,company_name,verification_status")
      .eq("owner_id", userData.user.id).maybeSingle();
    if (businessError) throw businessError;
    if (!business || business.verification_status !== "approved")
      return json({ error: "Submit your business profile and wait for approval before checkout." }, 403);

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const appUrl = Deno.env.get("APP_URL") ?? "https://valueization.com";
    if (!stripeKey) return json({ error: "Secure billing is awaiting Stripe configuration." }, 503);
    const stripe = new Stripe(stripeKey);
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      customer_email: userData.user.email,
      client_reference_id: userData.user.id,
      success_url: `${appUrl}/?billing=success#account`,
      cancel_url: `${appUrl}/?billing=cancelled#account`,
      allow_promotion_codes: true,
      metadata: { owner_id: userData.user.id, business_id: business.id, plan_key: planKey },
      subscription_data: { metadata: { owner_id: userData.user.id, business_id: business.id, plan_key: planKey } },
    });
    return json({ url: session.url });
  } catch (error) {
    console.error("Checkout session error:", error);
    return json({ error: "Checkout could not be started. Please try again later." }, 500);
  }
});
