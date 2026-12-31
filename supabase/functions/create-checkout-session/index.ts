import { createClient } from "npm:@supabase/supabase-js@2.89.0";
import Stripe from "npm:stripe@17.7.0";

const appUrl = Deno.env.get("APP_URL") ?? "https://valueization.com";
const cors = {
  "Access-Control-Allow-Origin": appUrl,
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
    const url = Deno.env.get("SUPABASE_URL");
    const anon = Deno.env.get("SUPABASE_ANON_KEY");
    if (!url || !anon) return json({ error: "Billing service is not configured." }, 503);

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
    if (!business || business.verification_status !== "approved") {
      return json({ error: "Submit your business profile and wait for approval before checkout." }, 403);
    }

    const { data: trial, error: trialError } = await supabase.from("business_subscriptions")
      .select("status,trial_started_at,trial_ends_at,provider_subscription_id")
      .eq("business_id", business.id).maybeSingle();
    if (trialError) throw trialError;
    if (!trial?.trial_started_at || !trial?.trial_ends_at) {
      return json({ error: "Start your 30-day free trial before choosing a paid plan." }, 403);
    }
    if (Date.parse(trial.trial_ends_at) > Date.now()) {
      return json({ error: "Your free trial is still active. You can decide whether to continue after it ends." }, 403);
    }
    if (trial.provider_subscription_id && ["active", "trialing", "past_due", "incomplete"].includes(trial.status)) {
      return json({ error: "A paid subscription is already linked to this business. Use Manage billing instead." }, 409);
    }

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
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
