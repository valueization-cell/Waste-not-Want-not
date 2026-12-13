import { createClient } from "npm:@supabase/supabase-js@2.89.0";
import Stripe from "npm:stripe@17.7.0";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "");
const provider = Stripe.createSubtleCryptoProvider();

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const signature = req.headers.get("stripe-signature");
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  if (!signature || !secret) return new Response("Webhook is not configured", { status: 503 });
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(await req.text(), signature, secret, undefined, provider);
  } catch (_error) {
    return new Response("Invalid signature", { status: 400 });
  }
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceKey) return new Response("Server configuration error", { status: 503 });
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey);

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const meta = session.metadata ?? {};
      if (session.mode === "subscription" && meta.owner_id && meta.business_id && meta.plan_key && session.subscription) {
        await supabase.from("business_subscriptions").upsert({
          business_id: meta.business_id,
          owner_id: meta.owner_id,
          plan_key: meta.plan_key,
          status: "active",
          provider_customer_id: String(session.customer ?? ""),
          provider_subscription_id: String(session.subscription),
          updated_at: new Date().toISOString(),
        }, { onConflict: "business_id" });
      }
    } else if (event.type.startsWith("customer.subscription.")) {
      const sub = event.data.object as Stripe.Subscription;
      const meta = sub.metadata ?? {};
      if (meta.business_id && meta.owner_id && meta.plan_key) {
        const status = sub.status === "active" || sub.status === "trialing" ? sub.status
          : sub.status === "past_due" ? "past_due"
          : sub.status === "canceled" ? "canceled" : "incomplete";
        await supabase.from("business_subscriptions").upsert({
          business_id: meta.business_id,
          owner_id: meta.owner_id,
          plan_key: meta.plan_key,
          status,
          provider_customer_id: String(sub.customer),
          provider_subscription_id: sub.id,
          current_period_ends_at: new Date(sub.current_period_end * 1000).toISOString(),
          updated_at: new Date().toISOString(),
        }, { onConflict: "business_id" });
      }
    }
    return new Response(JSON.stringify({ received: true }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Stripe webhook persistence error:", error);
    return new Response("Webhook processing failed", { status: 500 });
  }
});
