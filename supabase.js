import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const SUPABASE_URL = "https://zszviwyrzeqbhgtsvzpt.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_wUa9-C5ZRxvIUap3LwumAQ_VHI0gLO0";
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const byId = (id) => document.getElementById(id);
const authPanel = byId("account-auth");
const dashboard = byId("account-dashboard");
const statusBox = byId("account-status");
let currentUser = null;

function message(text, isError = false) {
  if (!statusBox) return;
  statusBox.textContent = text;
  statusBox.dataset.state = isError ? "error" : "success";
}
function formValues(form) {
  return Object.fromEntries(new FormData(form).entries());
}
function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
}
function showSession(user) {
  currentUser = user || null;
  if (authPanel) authPanel.hidden = !!user;
  if (dashboard) dashboard.hidden = !user;
  if (byId("account-email")) byId("account-email").textContent = user?.email || "";
}
async function ensureProfile(user) {
  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    display_name: user.email?.split("@")[0] || "Community member"
  }, { onConflict: "id", ignoreDuplicates: true });
  if (error) console.warn("Profile setup:", error.message);
}
async function loadBusinessProfile() {
  if (!currentUser) return null;
  const { data, error } = await supabase.from("business_profiles")
    .select("id,company_name,business_type,city,region,website,about,verification_status")
    .eq("owner_id", currentUser.id).maybeSingle();
  if (error) throw error;
  const form = byId("business-profile-form");
  if (data && form) {
    for (const key of ["company_name","business_type","city","region","website","about"]) {
      if (form.elements[key]) form.elements[key].value = data[key] ?? "";
    }
  }
  await updateBusinessBilling(data);
  return data;
}
async function updateBusinessBilling(business) {
  const status = byId("business-billing-status");
  const buttons = document.querySelectorAll("[data-plan]");
  const approved = business?.verification_status === "approved";
  buttons.forEach(button => { button.disabled = !approved; });
  if (status) {
    status.textContent = !business
      ? "Register your business first. Your profile will be reviewed before checkout is enabled."
      : approved
        ? "Your business is approved. Choose a plan to continue to secure checkout."
        : "Your business profile is awaiting approval. Subscription checkout stays locked until approval.";
  }
  const portal = byId("billing-portal-button");
  if (portal) {
    portal.hidden = true;
    if (currentUser) {
      const { data, error } = await supabase.from("business_subscriptions")
        .select("provider_customer_id").eq("owner_id", currentUser.id).maybeSingle();
      portal.hidden = !!error || !data?.provider_customer_id;
    }
  }
}
async function loadPublicContent() {
  const [posts, materials, exchanges, impact] = await Promise.all([
    supabase.from("community_posts").select("title,body,category,created_at")
      .eq("publication_status","published").order("created_at",{ascending:false}).limit(6),
    supabase.from("material_listings").select("title,description,material_type,quantity,unit,condition,city,region")
      .eq("publication_status","published").eq("availability_status","available")
      .order("created_at",{ascending:false}).limit(6),
    supabase.from("exchange_listings").select("listing_type,title,description,material_type,condition,city,region")
      .eq("publication_status","published").order("created_at",{ascending:false}).limit(6),
    supabase.from("impact_events").select("event_type,amount,unit,description,recorded_at")
      .eq("verified",true).order("recorded_at",{ascending:false}).limit(100)
  ]);
  const postsNode = byId("public-posts");
  const materialsNode = byId("public-materials");
  if (postsNode) {
    postsNode.innerHTML = posts.error
      ? '<p class="form-note">Community posts are temporarily unavailable.</p>'
      : (posts.data.length ? posts.data.map(post => `<article class="public-card"><span>${safe(post.category)}</span><h4>${safe(post.title)}</h4><p>${safe(post.body)}</p></article>`).join("")
        : '<p class="form-note">No approved community posts yet. Be the first to share an idea.</p>');
  }
  if (materialsNode) {
    materialsNode.innerHTML = materials.error
      ? '<p class="form-note">Material listings are temporarily unavailable.</p>'
      : (materials.data.length ? materials.data.map(item => `<article class="public-card"><span>${safe(item.material_type)} · ${safe(item.condition)}</span><h4>${safe(item.title)}</h4><p>${safe(item.description || "Contact the listing business for details.")}</p><small>${safe([item.quantity,item.unit].filter(Boolean).join(" "))} ${safe([item.city,item.region].filter(Boolean).join(", "))}</small></article>`).join("")
        : '<p class="form-note">No approved surplus listings yet.</p>');
  }
  const impactNode = byId("verified-impact");
  if (impactNode) {
    if (impact.error) {
      impactNode.innerHTML = '<p>Verified impact information is temporarily unavailable.</p>';
    } else if (!impact.data.length) {
      impactNode.innerHTML = '<p>No verified impact records have been published yet. Totals will appear here when evidence-backed records are approved.</p>';
    } else {
      const totals = new Map();
      for (const row of impact.data) {
        const key = row.event_type + "|" + row.unit;
        const entry = totals.get(key) || { type: row.event_type, unit: row.unit, amount: 0 };
        entry.amount += Number(row.amount);
        totals.set(key, entry);
      }
      impactNode.innerHTML = [...totals.values()].map(item =>
        `<span class="verified-impact-item"><b>${safe(item.amount.toLocaleString(undefined,{maximumFractionDigits:2}))} ${safe(item.unit)}</b><small>${safe(item.type.replaceAll("_"," "))}</small></span>`
      ).join("");
    }
  }
  const exchangeNode = byId("public-exchanges");
  if (exchangeNode) {
    exchangeNode.innerHTML = exchanges.error
      ? '<p class="form-note">Community exchanges are temporarily unavailable.</p>'
      : (exchanges.data.length ? exchanges.data.map(item => `<article class="public-card"><span>${item.listing_type === "offer" ? "Available to give" : "Requested"} · ${safe(item.condition)}</span><h4>${safe(item.title)}</h4><p>${safe(item.description || item.material_type)}</p><small>${safe([item.city,item.region].filter(Boolean).join(", "))}</small></article>`).join("")
        : '<p class="form-note">No approved exchange listings yet.</p>');
  }
}
async function refreshAccount(user) {
  showSession(user);
  if (user) {
    await ensureProfile(user);
    try { await loadBusinessProfile(); } catch (error) { message(error.message, true); }
  }
  await loadPublicContent();
}

byId("signup-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const { email, password } = formValues(form);
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    if (data.session && data.user) {
      await refreshAccount(data.user);
      message("Your free account is ready.");
    } else {
      message("Check your email for the confirmation link. After confirming, return here and sign in.");
    }
    form.reset();
  } catch (error) { message(error.message || "Account creation failed.", true); }
  finally { button.disabled = false; }
});
byId("login-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const { email, password } = formValues(form);
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    await refreshAccount(data.user);
    message("You are signed in.");
    form.reset();
  } catch (error) { message(error.message || "Sign-in failed.", true); }
  finally { button.disabled = false; }
});
byId("signout-button")?.addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();
  if (error) message(error.message, true);
  else { showSession(null); message("You have signed out."); }
});
byId("business-profile-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentUser) return message("Sign in before registering a business.", true);
  const form = event.currentTarget;
  const values = formValues(form);
  const payload = {
    owner_id: currentUser.id,
    company_name: values.company_name.trim(),
    business_type: values.business_type,
    city: values.city.trim() || null,
    region: values.region.trim() || null,
    website: values.website.trim() || null,
    about: values.about.trim() || null
  };
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const existing = await supabase.from("business_profiles").select("id")
      .eq("owner_id", currentUser.id).maybeSingle();
    if (existing.error) throw existing.error;
    const result = existing.data
      ? await supabase.from("business_profiles").update({
          company_name: payload.company_name, business_type: payload.business_type,
          city: payload.city, region: payload.region, website: payload.website, about: payload.about
        }).eq("id", existing.data.id)
      : await supabase.from("business_profiles").insert(payload);
    if (result.error) throw result.error;
    await loadBusinessProfile();
    message("Business profile submitted. It remains pending review until approved.");
  } catch (error) { message(error.message || "Business profile could not be saved.", true); }
  finally { button.disabled = false; }
});
byId("material-listing-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentUser) return message("Sign in before listing materials.", true);
  const form = event.currentTarget;
  const values = formValues(form);
  const business = await loadBusinessProfile();
  if (!business) return message("Register your business first, then submit its surplus materials.", true);
  const quantity = values.quantity === "" ? null : Number(values.quantity);
  if (quantity !== null && (!Number.isFinite(quantity) || quantity < 0)) return message("Enter a valid non-negative quantity.", true);
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const { error } = await supabase.from("material_listings").insert({
      business_id: business.id, owner_id: currentUser.id,
      title: values.title.trim(), description: values.description.trim() || null,
      material_type: values.material_type.trim(), category: values.category,
      quantity, unit: values.unit.trim() || null, condition: values.condition,
      city: values.city.trim() || business.city || null,
      region: values.region.trim() || business.region || null
    });
    if (error) throw error;
    form.reset();
    message("Material listing submitted for review. It will not appear publicly until approved.");
  } catch (error) { message(error.message || "Material listing could not be saved.", true); }
  finally { button.disabled = false; }
});
byId("community-post-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentUser) return message("Sign in before posting.", true);
  const form = event.currentTarget;
  const values = formValues(form);
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const { error } = await supabase.from("community_posts").insert({
      author_id: currentUser.id, title: values.title.trim(),
      body: values.body.trim(), category: values.category
    });
    if (error) throw error;
    form.reset();
    message("Your community post was submitted for review.");
  } catch (error) { message(error.message || "Community post could not be saved.", true); }
  finally { button.disabled = false; }
});

supabase.auth.onAuthStateChange((_event, session) => {
  showSession(session?.user || null);
  if (session?.user) setTimeout(() => refreshAccount(session.user), 0);
  else loadPublicContent();
});
supabase.auth.getSession().then(({ data, error }) => {
  if (error) message(error.message, true);
  refreshAccount(data.session?.user || null);
});

byId("exchange-listing-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentUser) return message("Sign in before submitting an exchange listing.", true);
  const form = event.currentTarget;
  const values = formValues(form);
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const { error } = await supabase.from("exchange_listings").insert({
      owner_id: currentUser.id, listing_type: values.listing_type,
      title: values.title.trim(), description: values.description.trim() || null,
      material_type: values.material_type.trim(), condition: values.condition,
      city: values.city.trim() || null, region: values.region.trim() || null
    });
    if (error) throw error;
    form.reset();
    message("Your give / receive listing was submitted for review.");
  } catch (error) { message(error.message || "Exchange listing could not be saved.", true); }
  finally { button.disabled = false; }
});


document.querySelectorAll("[data-plan]").forEach(button => {
  button.addEventListener("click", async () => {
    if (!currentUser) return message("Sign in before starting business checkout.", true);
    if (button.disabled) return;
    button.disabled = true;
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout-session", {
        body: { plan_key: button.dataset.plan }
      });
      if (error) throw new Error(data?.error || error.message || "Checkout could not be started.");
      if (!data?.url) throw new Error(data?.error || "Secure checkout is not configured yet.");
      window.location.assign(data.url);
    } catch (error) {
      message(error.message || "Checkout could not be started.", true);
      button.disabled = false;
    }
  });
});
byId("billing-portal-button")?.addEventListener("click", async () => {
  const button = byId("billing-portal-button");
  button.disabled = true;
  try {
    const { data, error } = await supabase.functions.invoke("create-billing-portal", { body: {} });
    if (error) throw new Error(data?.error || error.message || "Billing management could not be opened.");
    if (!data?.url) throw new Error(data?.error || "No billing portal is available for this account.");
    window.location.assign(data.url);
  } catch (error) {
    message(error.message || "Billing management could not be opened.", true);
    button.disabled = false;
  }
});
