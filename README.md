# Waste Not Want Not

A responsive, static website for Valuization Collective. The public site is designed to run without a paid website builder or build step.

## Free hosting target: Cloudflare Pages

This repository is a plain static website: no build command, package install, or paid hosting service is required.

### Cloudflare Pages project settings

- Git provider: GitHub
- Repository: `valueization-cell/Waste-not-Want-not`
- Production branch: `main`
- Framework preset: `None`
- Build command: leave blank
- Build output directory: `/` (repository root)

Connect the repository in Cloudflare Dashboard > Workers & Pages > Create application > Pages > Import an existing Git repository. Authorize the Cloudflare Workers & Pages GitHub App for this repository, then save and deploy. Git integration should automatically deploy later commits to `main`.

### Automated Cloudflare Pages deployment

The repository now includes `.github/workflows/cloudflare-pages-deploy.yml`. After the two GitHub Actions repository secrets below are configured, each push to `main` runs Wrangler to create the Pages project if needed and deploy the repository root. The workflow deliberately skips publishing when either secret is absent.

Required GitHub repository secrets (Settings > Secrets and variables > Actions):

- `CF_API_TOKEN`: a Cloudflare API token with Account > Cloudflare Pages > Edit permission (and Account > Account Settings > Read if prompted by the token template).
- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID for the account that contains the `valueization.com` zone.

Create the token in Cloudflare > My Profile > API Tokens. Do not put the token in source files, commit it, or send it in chat. After both secrets are saved, use GitHub Actions > Deploy Cloudflare Pages > Run workflow, or push a new commit to `main`. The first successful deploy should produce `https://waste-not-want-not.pages.dev`.

Then add `valueization.com` and `www.valueization.com` under the Pages project > Custom domains. Cloudflare must associate the hostnames with this Pages project; do not point DNS at an invented CNAME. Preserve mail-related DNS records. Check the exact DNS records Cloudflare presents before replacing the old Wix website records.

### Custom domain

After the first successful `*.pages.dev` deployment, open the Pages project > Custom domains > Set up a custom domain. Add both `valueization.com` and `www.valueization.com` and follow the DNS records Cloudflare generates. Do not manually invent a Pages CNAME target.

The domain's nameservers were reported as changed to Cloudflare. Keep the existing MX, SPF, DKIM, DMARC, and Email Routing records intact while connecting the website. Do not delete records merely because they are not website records. The prior Wix A/CNAME records should only be replaced once the Pages project is deployed and Cloudflare provides the exact replacement instructions.

Cloudflare's documented custom-domain flow is required: adding a DNS CNAME by itself without associating the hostname with the Pages project can leave the hostname inactive. See the [Cloudflare Pages Git integration guide](https://developers.cloudflare.com/pages/configuration/git-integration/) and [custom-domain guide](https://developers.cloudflare.com/pages/configuration/custom-domains/).

### Deployment status

A successful GitHub Actions static validation does not mean a Cloudflare production deployment exists. The Cloudflare Pages GitHub authorization, initial Pages project creation, first deployment, custom-domain association, DNS propagation, and HTTPS issuance must each be confirmed in the Cloudflare dashboard before the site is described as live.


## Current visual theme

The public site's neon landscape is stored in `assets/neon-water-world.svg` and loaded as a shared fixed background. The forest, luminous Earth colors, and rainbow water reflections remain visible through translucent content sections on desktop and mobile. The existing living-pond finder, navigation, content, and Supabase-connected forms are retained. The home page preloads the background and versions the CSS/background URLs to reduce stale-cache display.

## Current functionality

- Responsive public-facing website and mobile navigation.
- Material finder powered by a local, browser-side starter suggestion library. It makes no paid AI/API requests and requires no account.
- Photo-led reuse library with search, category filters, step-by-step project guidance, and safety notes.
- Business interest and community contact links open an email draft to the published support address.
- No consumer membership fees and no live payment collection.

The material finder is an educational starting point, not a safety certification or professional assessment. Confirm material history, condition, and local reuse/recycling rules before acting.

## Features and current limits

The site includes Supabase-backed free email/password accounts, user profiles, business registration, pending surplus-material submissions, community posts, and give/receive listings. Public feeds show approved records only. The Supabase database has row-level security policies and public impact totals are read only from records marked verified.

Payments, paid subscription checkout, direct messaging, image uploads, automated sales outreach, and production account-confirmation testing are not yet live. Do not describe those as launched services until their respective end-to-end tests pass.

## Preservation and migration

This repository is a website foundation. It does not contain or replace the prior Waste Not Hub application's database, user accounts, or stored content. Those systems must be located, backed up, and verified separately before any migration or cutover. Never overwrite or retire the legacy service as part of this static-site deployment.

## Local preview

Open `index.html` in a browser. No package install or build step is required.

## Business operations added in the December 13 development branch

The feature branch adds:
- owner-scoped partner routing records for each material listing;
- a private `material-evidence` Storage bucket for photos, receipts, weight tickets, and acceptance confirmations (10 MB maximum; JPG, PNG, WebP, PDF);
- evidence metadata and owner-submitted impact records, with public totals limited to independently verified events;
- business subscription checkout UI and Stripe Checkout / webhook Edge Functions;
- account confirmation redirects and password recovery.

The additive migration is `supabase/migrations/20261213000100_partner_evidence_impact.sql`. It adds tables/columns and a private bucket; it does not delete or overwrite existing records.

### Stripe configuration (test mode first)

Do not configure live-mode prices or collect live payments until checkout and webhook tests pass. Configure these Edge Function secrets in Supabase Dashboard > Edge Functions > Secrets:

- `STRIPE_SECRET_KEY` (test-mode secret key)
- `STRIPE_WEBHOOK_SECRET` (test-mode webhook signing secret)
- `STRIPE_PRICE_ID_BUSINESS_PRO` (test-mode recurring $49 USD/month price)
- `STRIPE_PRICE_ID_BUSINESS_PLUS` (test-mode recurring $149 USD/month price)
- `APP_URL` (`https://valueization.com` after the custom domain is live)

Deploy `create-checkout-session` with JWT verification enabled. Configure Stripe to send subscription checkout and subscription lifecycle events to the deployed `stripe-webhook` function URL; webhook JWT verification must remain disabled because Stripe authenticates the event using its signature.

Never commit Stripe keys or webhook secrets. The webhook uses the Supabase server-side service-role key available to Edge Functions; never expose that key in browser code.

### Auth email setup

For production registration and password recovery, configure the Supabase Auth Site URL and redirect allowlist for `https://valueization.com/**` and `https://www.valueization.com/**`. Configure a reliable SMTP sender before opening registration to the public. The Supabase default SMTP service is rate-limited and is not a production bulk-email service.

### Cloudflare Pages release gate

The GitHub Actions deployment workflow requires repository secrets `CF_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. The latest checked deployment workflow reported success while skipping the actual deploy steps because those secrets were absent. Confirm a successful publish to the Pages project, then associate `valueization.com` and `www.valueization.com` as custom domains using the exact DNS targets Cloudflare provides.

### Administrator review role

The business-registration and impact/evidence review queue is visible only when the signed-in user's protected `auth.users.app_metadata.role` claim is set to `admin`. Do not use user-editable metadata for this role. After the founder account is created and email-confirmed, assign the role to that user from the Supabase Auth user administration interface. The database trigger prevents ordinary users from self-approving their business profiles; administrators can approve/suspend registrations and verify/reject evidence-backed impact submissions.

### Cloudflare GitHub App integration status

The Cloudflare Workers and Pages GitHub App is connected to this repository. It successfully built the December 13 feature-branch preview at `https://feature-live-operations-2026.waste-not-want-not.pages.dev`. The Cloudflare GitHub App automatically publishes the production branch when the pull request is merged. The separate GitHub Actions Wrangler workflow is an optional deployment route and will skip if its Cloudflare secrets are absent; its skipped job is not the same as the Cloudflare GitHub App deployment.
