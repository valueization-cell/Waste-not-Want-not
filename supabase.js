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
  const adminPanel = byId("admin-review-panel");
  if (adminPanel) adminPanel.hidden = user?.app_metadata?.role !== "admin";
}
async function ensureProfile(user) {
  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    display_name: user.email?.split("@")[0] || "Community member"
  }, { onConflict: "id", ignoreDuplicates: true });
  if (error) console.warn("Profile setup:", error.message);
}

async function loadNotificationPreferences() {
  const form = byId("notification-preferences-form");
  if (!form || !currentUser) return;
  const { data, error } = await supabase.from("notification_preferences")
    .select("email_enabled,email_frequency,sms_enabled,phone_number")
    .eq("user_id", currentUser.id).maybeSingle();
  if (error) {
    const status = byId("notification-preferences-status");
    if (status) status.textContent = "Notification settings are temporarily unavailable. Please try again later.";
    console.warn("Notification preferences:", error.message);
    return;
  }
  form.elements.email_enabled.checked = !!data?.email_enabled;
  form.elements.email_frequency.value = data?.email_frequency || "weekly";
  form.elements.sms_enabled.checked = !!data?.sms_enabled;
  form.elements.phone_number.value = data?.phone_number || "";
  const status = byId("notification-preferences-status");
  if (status) status.textContent = data
    ? "Your notification choices are loaded. You can change them anytime."
    : "Email and text updates are off until you choose to turn them on.";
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
  const buttons = [...document.querySelectorAll("[data-plan]")];
  const trialButton = byId("start-business-trial");
  const portal = byId("billing-portal-button");
  buttons.forEach(button => { button.hidden = true; button.disabled = true; });
  if (trialButton) { trialButton.hidden = true; trialButton.disabled = true; }
  if (portal) portal.hidden = true;

  if (!business) {
    if (status) status.textContent = "Register your business first. Your profile will be reviewed before the free trial is available.";
    return;
  }
  if (business.verification_status !== "approved") {
    if (status) status.textContent = "Your business profile is awaiting review. The free trial and billing options will unlock after approval.";
    return;
  }

  const { data: subscription, error } = await supabase.from("business_subscriptions")
    .select("id,status,trial_started_at,trial_ends_at,provider_customer_id,provider_subscription_id")
    .eq("business_id", business.id).maybeSingle();
  if (error) throw error;

  if (!subscription) {
    if (trialButton) { trialButton.hidden = false; trialButton.disabled = false; }
    if (status) status.textContent = "Your business is approved. Start your 30-day Business Pro trial at no cost. No credit card is required, and no automatic charge will occur.";
    return;
  }

  const trialEnd = subscription.trial_ends_at ? Date.parse(subscription.trial_ends_at) : NaN;
  const hasPaidSubscription = !!subscription.provider_subscription_id &&
    ["active", "past_due", "incomplete"].includes(subscription.status);

  if (hasPaidSubscription) {
    if (portal) portal.hidden = !subscription.provider_customer_id;
    if (status) status.textContent = subscription.status === "active"
      ? "Your paid business subscription is active. Manage billing any time."
      : "Your subscription needs attention. Open billing management to review it.";
    return;
  }

  if (subscription.status === "trialing" && Number.isFinite(trialEnd) && trialEnd > Date.now()) {
    if (status) status.textContent = "Your free trial is active until " + new Date(trialEnd).toLocaleDateString() + ". No payment method is on file and no automatic charge will occur. You will choose whether to continue after the trial.";
    return;
  }

  if (subscription.trial_started_at && Number.isFinite(trialEnd) && trialEnd <= Date.now()) {
    buttons.forEach(button => { button.hidden = false; button.disabled = false; });
    if (status) status.textContent = "Your 30-day free trial has ended. Choose a paid plan only if you want to continue. Nothing will be charged unless you complete the secure checkout.";
    if (portal) portal.hidden = !subscription.provider_customer_id;
    return;
  }

  if (status) status.textContent = "Your business subscription needs a review. No payment will be taken automatically. Please contact support before continuing.";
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
    try { await loadNotificationPreferences(); } catch (error) { console.warn("Notification preferences:", error.message); }
  }
  await loadPublicContent();
  if (user) await loadAccountResources();
  if (user?.app_metadata?.role === "admin") await loadAdminReview();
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

byId("notification-preferences-form")?.addEventListener("submit", async event => {
  event.preventDefault();
  if (!currentUser) return message("Sign in to manage notification preferences.", true);
  const form = event.currentTarget;
  const emailEnabled = form.elements.email_enabled.checked;
  const smsEnabled = form.elements.sms_enabled.checked;
  const phoneNumber = form.elements.phone_number.value.trim();
  if (smsEnabled && !/^\+[1-9]\d{7,14}$/.test(phoneNumber.replace(/[\s().-]/g, ""))) {
    return message("Enter a valid phone number with country code, such as +1 555 555 0123.", true);
  }
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const payload = {
      user_id: currentUser.id,
      email_enabled: emailEnabled,
      email_frequency: form.elements.email_frequency.value,
      sms_enabled: smsEnabled,
      phone_number: smsEnabled ? phoneNumber.replace(/[\s().-]/g, "") : null,
      sms_consent_at: smsEnabled ? new Date().toISOString() : null,
      sms_consent_text: smsEnabled
        ? "I agree to receive recurring automated Waste Not Want Not SMS updates. Consent is not a condition of purchase or website use. Message frequency varies; message and data rates may apply. Reply STOP to opt out or HELP for help."
        : null,
      updated_at: new Date().toISOString()
    };
    const { error } = await supabase.from("notification_preferences")
      .upsert(payload, { onConflict: "user_id" });
    if (error) throw error;
    const status = byId("notification-preferences-status");
    if (status) status.textContent = "Your choices have been saved. Actual email and text delivery will begin once the messaging services are connected.";
    message("Your notification preferences were saved.");
  } catch (error) {
    message(error.message || "Notification preferences could not be saved.", true);
  } finally {
    button.disabled = false;
  }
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


byId("start-business-trial")?.addEventListener("click", async event => {
  const button = event.currentTarget;
  if (!currentUser) return message("Sign in before starting your business trial.", true);
  if (button.disabled) return;
  button.disabled = true;
  try {
    const { data, error } = await supabase.functions.invoke("start-business-trial", { body: {} });
    if (error) throw new Error(data?.error || error.message || "The free trial could not be started.");
    await loadBusinessProfile();
    message("Your 30-day free Business Pro trial has started. No card is required and no automatic charge will occur.");
  } catch (error) {
    message(error.message || "The free trial could not be started.", true);
    button.disabled = false;
  }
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


let accountMaterials = [];
let accountRoutes = [];
let accountEvidence = [];

function fillSelect(node, rows, placeholder, labelFor) {
  if (!node) return;
  node.replaceChildren();
  const first = document.createElement("option");
  first.value = "";
  first.textContent = placeholder;
  node.append(first);
  rows.forEach(row => {
    const option = document.createElement("option");
    option.value = row.id;
    option.textContent = labelFor(row);
    node.append(option);
  });
}

function refreshEvidenceParentOptions() {
  const kind = byId("evidence-parent-kind")?.value || "material";
  const node = byId("evidence-parent-id");
  if (kind === "route") {
    fillSelect(node, accountRoutes, "Choose a partner route", row => row.partner_name + " · " + row.route_status);
  } else {
    fillSelect(node, accountMaterials, "Choose a material listing", row => row.title + " · " + row.condition);
  }
}

async function loadAccountResources() {
  if (!currentUser) return;
  try {
    const [materials, routes, evidence] = await Promise.all([
      supabase.from("material_listings")
        .select("id,title,material_type,condition,publication_status")
        .eq("owner_id", currentUser.id).order("created_at", { ascending: false }).limit(100),
      supabase.from("partner_routes")
        .select("id,partner_name,partner_type,route_status,destination_city")
        .eq("owner_id", currentUser.id).order("created_at", { ascending: false }).limit(100),
      supabase.from("evidence_files")
        .select("id,evidence_type,original_filename,verified,created_at")
        .eq("owner_id", currentUser.id).order("created_at", { ascending: false }).limit(100)
    ]);
    if (materials.error) throw materials.error;
    if (routes.error) throw routes.error;
    if (evidence.error) throw evidence.error;
    accountMaterials = materials.data || [];
    accountRoutes = routes.data || [];
    accountEvidence = evidence.data || [];
    fillSelect(byId("route-material-listing"), accountMaterials, "No specific listing", row => row.title + " · " + row.condition);
    fillSelect(byId("impact-material-listing"), accountMaterials, "None", row => row.title + " · " + row.condition);
    fillSelect(byId("impact-partner-route"), accountRoutes, "None", row => row.partner_name + " · " + row.route_status);
    fillSelect(byId("impact-evidence-id"), accountEvidence, "Choose uploaded evidence", row => row.evidence_type + " · " + row.original_filename + (row.verified ? " · verified" : " · pending"));
    refreshEvidenceParentOptions();
  } catch (error) {
    console.warn("Account resource loading:", error.message);
    message("Your account is signed in, but its saved listings or evidence could not be loaded.", true);
  }
}

byId("evidence-parent-kind")?.addEventListener("change", refreshEvidenceParentOptions);

byId("partner-route-form")?.addEventListener("submit", async event => {
  event.preventDefault();
  if (!currentUser) return message("Sign in before adding a partner route.", true);
  const form = event.currentTarget;
  const values = formValues(form);
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const { error } = await supabase.from("partner_routes").insert({
      owner_id: currentUser.id,
      material_listing_id: values.material_listing_id || null,
      partner_name: values.partner_name.trim(),
      partner_type: values.partner_type,
      partner_website: values.partner_website.trim() || null,
      destination_city: values.destination_city.trim() || null,
      notes: values.notes.trim() || null,
      route_status: "proposed"
    });
    if (error) throw error;
    form.reset();
    await loadAccountResources();
    message("Partner route saved as proposed. It is not marked accepted until the partner confirms.");
  } catch (error) {
    message(error.message || "Partner route could not be saved.", true);
  } finally {
    button.disabled = false;
  }
});

byId("evidence-upload-form")?.addEventListener("submit", async event => {
  event.preventDefault();
  if (!currentUser) return message("Sign in before uploading evidence.", true);
  const form = event.currentTarget;
  const values = formValues(form);
  const file = form.elements.evidence_file?.files?.[0];
  const allowed = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
  if (!file) return message("Choose a JPG, PNG, WEBP, or PDF evidence file.", true);
  if (!allowed.includes(file.type)) return message("That file type is not accepted.", true);
  if (file.size <= 0 || file.size > 10 * 1024 * 1024) return message("Evidence files must be 10 MB or smaller.", true);
  if (!values.parent_id) return message("Choose a material listing or partner route for this evidence.", true);
  const safeName = file.name.replace(/[^A-Za-z0-9._-]/g, "_").slice(-150) || "evidence";
  const storagePath = currentUser.id + "/" + crypto.randomUUID() + "-" + safeName;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  let uploaded = false;
  try {
    const { error: uploadError } = await supabase.storage.from("material-evidence")
      .upload(storagePath, file, { contentType: file.type, upsert: false });
    if (uploadError) throw uploadError;
    uploaded = true;
    const metadata = {
      owner_id: currentUser.id,
      material_listing_id: values.parent_kind === "material" ? values.parent_id : null,
      partner_route_id: values.parent_kind === "route" ? values.parent_id : null,
      evidence_type: values.evidence_type,
      storage_path: storagePath,
      original_filename: file.name.slice(0, 255),
      mime_type: file.type,
      size_bytes: file.size,
      verified: false
    };
    const { error: metadataError } = await supabase.from("evidence_files").insert(metadata);
    if (metadataError) throw metadataError;
    form.reset();
    await loadAccountResources();
    message("Evidence uploaded privately and submitted for review.");
  } catch (error) {
    if (uploaded) await supabase.storage.from("material-evidence").remove([storagePath]);
    message(error.message || "Evidence upload failed.", true);
  } finally {
    button.disabled = false;
  }
});

byId("impact-event-form")?.addEventListener("submit", async event => {
  event.preventDefault();
  if (!currentUser) return message("Sign in before submitting an impact record.", true);
  const form = event.currentTarget;
  const values = formValues(form);
  const amount = Number(values.amount);
  if (!Number.isFinite(amount) || amount < 0) return message("Enter a valid non-negative impact amount.", true);
  if (!values.evidence_file_id && !values.evidence_reference.trim()) {
    return message("Attach an uploaded evidence file or enter a verifiable receipt/reference.", true);
  }
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const { error } = await supabase.from("impact_events").insert({
      owner_id: currentUser.id,
      event_type: values.event_type,
      amount,
      unit: values.unit.trim(),
      description: values.description.trim() || null,
      evidence_reference: values.evidence_reference.trim() || null,
      evidence_file_id: values.evidence_file_id || null,
      material_listing_id: values.material_listing_id || null,
      partner_route_id: values.partner_route_id || null,
      verified: false,
      verification_status: "pending"
    });
    if (error) throw error;
    form.reset();
    message("Impact record submitted for verification. It will not affect public totals until approved.");
  } catch (error) {
    message(error.message || "Impact record could not be submitted.", true);
  } finally {
    button.disabled = false;
  }
});


async function moderateAdminRecord(table, id, updates, successMessage) {
  try {
    const { error } = await supabase.from(table).update(updates).eq("id", id);
    if (error) throw error;
    message(successMessage);
    await loadAdminReview();
    await loadPublicContent();
  } catch (error) {
    message(error.message || "The review action could not be saved.", true);
  }
}

function addAdminAction(container, label, table, id, updates, successMessage, variant = "light") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "button " + (variant === "primary" ? "button-primary" : "button-light");
  button.textContent = label;
  button.addEventListener("click", async () => {
    button.disabled = true;
    await moderateAdminRecord(table, id, updates, successMessage);
    button.disabled = false;
  });
  container.append(button);
}

async function loadAdminReview() {
  const panel = byId("admin-review-panel");
  const queue = byId("admin-review-queue");
  if (!panel || !queue || currentUser?.app_metadata?.role !== "admin") return;
  queue.replaceChildren();
  const loading = document.createElement("p");
  loading.className = "form-note";
  loading.textContent = "Loading pending reviews…";
  queue.append(loading);
  try {
    const [businesses, materials, posts, exchanges, evidence, impacts] = await Promise.all([
      supabase.from("business_profiles").select("id,company_name,business_type,city,region,created_at")
        .eq("verification_status", "pending").order("created_at", { ascending: true }).limit(100),
      supabase.from("material_listings").select("id,title,material_type,category,quantity,unit,condition,city,region,created_at")
        .eq("publication_status", "pending").order("created_at", { ascending: true }).limit(100),
      supabase.from("community_posts").select("id,title,body,category,created_at")
        .eq("publication_status", "pending").order("created_at", { ascending: true }).limit(100),
      supabase.from("exchange_listings").select("id,title,listing_type,material_type,condition,city,region,created_at")
        .eq("publication_status", "pending").order("created_at", { ascending: true }).limit(100),
      supabase.from("evidence_files").select("id,evidence_type,original_filename,storage_path,mime_type,created_at")
        .eq("verified", false).order("created_at", { ascending: true }).limit(100),
      supabase.from("impact_events").select("id,event_type,amount,unit,description,evidence_reference,evidence_file_id,created_at")
        .eq("verification_status", "pending").order("recorded_at", { ascending: true }).limit(100)
    ]);
    for (const result of [businesses, materials, posts, exchanges, evidence, impacts]) {
      if (result.error) throw result.error;
    }
    const items = [];
    businesses.data.forEach(row => items.push({
      kind: "Business profile", title: row.company_name,
      detail: [row.business_type, row.city, row.region].filter(Boolean).join(" · "),
      table: "business_profiles", id: row.id,
      approve: { verification_status: "approved" }, reject: { verification_status: "suspended" },
      approveText: "Approve business", rejectText: "Suspend"
    }));
    materials.data.forEach(row => items.push({
      kind: "Material listing", title: row.title,
      detail: [row.material_type, row.category, row.quantity == null ? "" : row.quantity + " " + (row.unit || ""), row.condition, row.city, row.region].filter(Boolean).join(" · "),
      table: "material_listings", id: row.id,
      approve: { publication_status: "published" }, reject: { publication_status: "rejected" },
      approveText: "Publish listing", rejectText: "Reject"
    }));
    posts.data.forEach(row => items.push({
      kind: "Community post", title: row.title,
      detail: [row.category, row.body].filter(Boolean).join(" · "),
      table: "community_posts", id: row.id,
      approve: { publication_status: "published" }, reject: { publication_status: "rejected" },
      approveText: "Publish post", rejectText: "Reject"
    }));
    exchanges.data.forEach(row => items.push({
      kind: "Give / receive listing", title: row.title,
      detail: [row.listing_type, row.material_type, row.condition, row.city, row.region].filter(Boolean).join(" · "),
      table: "exchange_listings", id: row.id,
      approve: { publication_status: "published" }, reject: { publication_status: "rejected" },
      approveText: "Publish listing", rejectText: "Reject"
    }));
    for (const row of evidence.data) {
      let signedUrl = "";
      try {
        const { data } = await supabase.storage.from("material-evidence").createSignedUrl(row.storage_path, 300);
        signedUrl = data?.signedUrl || "";
      } catch (_error) {}
      items.push({
        kind: "Evidence file", title: row.original_filename,
        detail: row.evidence_type + " · " + row.mime_type,
        table: "evidence_files", id: row.id, approve: { verified: true },
        approveText: "Verify evidence", signedUrl
      });
    }
    impacts.data.forEach(row => items.push({
      kind: "Impact record", title: row.event_type.replaceAll("_", " "),
      detail: [row.amount + " " + row.unit, row.description, row.evidence_reference].filter(Boolean).join(" · "),
      table: "impact_events", id: row.id,
      approve: { verified: true, verification_status: "verified" },
      reject: { verified: false, verification_status: "rejected" },
      approveText: "Verify impact", rejectText: "Reject"
    }));
    queue.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "form-note";
      empty.textContent = "No pending items need review.";
      queue.append(empty);
      return;
    }
    const summary = document.createElement("p");
    summary.className = "form-note";
    summary.textContent = items.length + " pending item(s) across business profiles, listings, evidence, and impact.";
    queue.append(summary);
    items.forEach(item => {
      const card = document.createElement("article");
      card.className = "public-card admin-review-item";
      const type = document.createElement("span");
      type.textContent = item.kind;
      const heading = document.createElement("h4");
      heading.textContent = item.title || "Untitled submission";
      const detail = document.createElement("p");
      detail.textContent = item.detail || "No additional details supplied.";
      card.append(type, heading, detail);
      if (item.signedUrl) {
        const link = document.createElement("a");
        link.href = item.signedUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Open private evidence file";
        card.append(link);
      } else if (item.kind === "Evidence file") {
        const unavailable = document.createElement("small");
        unavailable.textContent = "Evidence preview link could not be created.";
        card.append(unavailable);
      }
      const actions = document.createElement("div");
      actions.className = "billing-actions";
      if (item.approve) addAdminAction(actions, item.approveText || "Approve", item.table, item.id, item.approve, item.kind + " reviewed successfully.", "primary");
      if (item.reject) addAdminAction(actions, item.rejectText || "Reject", item.table, item.id, item.reject, item.kind + " decision saved.");
      card.append(actions);
      queue.append(card);
    });
  } catch (error) {
    queue.replaceChildren();
    const failure = document.createElement("p");
    failure.className = "form-note";
    failure.textContent = "The review queue could not be loaded: " + (error.message || "Unknown error");
    queue.append(failure);
  }
}

byId("refresh-admin-review")?.addEventListener("click", loadAdminReview);
