import { createClient } from "npm:@supabase/supabase-js@2.89.0";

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
    const authorization = req.headers.get("Authorization");
    if (!authorization) return json({ error: "Sign-in is required." }, 401);

    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anonKey || !serviceKey) return json({ error: "The trial service is not configured." }, 503);

    const userClient = createClient(url, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false },
    });
    const { data: authData, error: authError } = await userClient.auth.getUser();
    if (authError || !authData.user) return json({ error: "Your session is invalid. Please sign in again." }, 401);

    const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
    const { data: business, error: businessError } = await admin.from("business_profiles")
      .select("id,verification_status").eq("owner_id", authData.user.id).maybeSingle();
    if (businessError) throw businessError;
    if (!business || business.verification_status !== "approved") {
      return json({ error: "Your business must be approved before the free trial can start." }, 403);
    }

    const { data: existing, error: existingError } = await admin.from("business_subscriptions")
      .select("id,trial_started_at,trial_ends_at,provider_subscription_id")
      .eq("business_id", business.id).maybeSingle();
    if (existingError) throw existingError;
    if (existing) return json({ error: "A trial or subscription has already been created for this business. Trials cannot be restarted." }, 409);

    const startedAt = new Date();
    const endsAt = new Date(startedAt.getTime() + 30 * 24 * 60 * 60 * 1000);
    const { error: insertError } = await admin.from("business_subscriptions").insert({
      business_id: business.id,
      owner_id: authData.user.id,
      plan_key: "business_pro",
      status: "trialing",
      trial_started_at: startedAt.toISOString(),
      trial_ends_at: endsAt.toISOString(),
    });
    if (insertError) {
      if (insertError.code === "23505") return json({ error: "A trial or subscription already exists for this business." }, 409);
      throw insertError;
    }

    return json({
      started: true,
      trial_started_at: startedAt.toISOString(),
      trial_ends_at: endsAt.toISOString(),
      message: "Your 30-day free Business Pro trial has started. No payment method is required and no automatic charge will occur.",
    }, 201);
  } catch (error) {
    console.error("Business trial error:", error);
    return json({ error: "The free trial could not be started. Please try again later." }, 500);
  }
});
