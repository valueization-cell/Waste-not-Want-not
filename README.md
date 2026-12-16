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

The repository includes `.github/workflows/cloudflare-pages-deploy.yml`. It requires both GitHub Actions repository secrets:

- `CF_API_TOKEN`: a Cloudflare API token with Account > Cloudflare Pages > Edit permission (and Account > Account Settings > Read if prompted by the token template).
- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID for the account that contains the `valueization.com` zone.

Create the token in Cloudflare > My Profile > API Tokens. Do not put the token in source files, commit it, or send it in chat. If either secret is missing, deployment now fails clearly instead of reporting a misleading green success while skipping the deploy. After both secrets are saved, use GitHub Actions > Deploy Cloudflare Pages > Run workflow, or push a new commit to `main`. The first successful deploy should produce `https://waste-not-want-not.pages.dev`.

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
- Supabase-backed free email/password account, profile, business registration, material listing, community post, and give/receive listing flows are present in the code.
- Public feeds show approved records only. Public impact totals are read only from records marked verified.

## Business pricing and billing status

The intended public pricing is:

- Community: free.
- Business Pro: $49/month.
- Business Plus: $149/month.
- Enterprise: custom pricing.

Supabase contains deployed Stripe checkout, subscription-webhook, and billing-portal Edge Functions. However, the static website's account interface does not yet invoke these billing functions, and live Stripe credentials, configured price IDs, webhook delivery, approved-business checkout, subscription persistence, and customer billing-portal flows have not passed end-to-end production tests. Do not collect or advertise live subscription payments until those steps pass. No consumer premium membership is offered.

## Backend connection and preservation gate

The Supabase project currently referenced by `supabase.js` is active and has the expected foundational tables, but its current records check returned zero authenticated users, business profiles, material listings, community posts, exchange listings, and subscriptions. The only seeded records are the four subscription-tier definitions. This is a new/empty backend from the perspective of user content; it is not proof that the previous Waste Not Hub database has been migrated.

Do not treat this empty project as the authoritative community database, and do not overwrite, retire, or migrate the prior Waste Not Hub service until its original database, users, stored files, and content have been located, backed up, and verified. Before connecting existing members to a replacement backend, confirm the original source of truth and complete a tested migration plan.

## Features and current limits

Direct messaging, verified image uploads, automated sales outreach, business approval tooling, end-to-end subscription checkout, and production account-confirmation testing are not yet confirmed live. Do not describe those as launched services until their respective end-to-end tests pass.

The material finder is an educational starting point, not a safety certification or professional assessment. Confirm material history, condition, and local reuse/recycling rules before acting.

## Preservation and migration

This repository is a website foundation. It does not contain or replace the prior Waste Not Hub application's database, user accounts, or stored content. Those systems must be located, backed up, and verified separately before any migration or cutover. Never overwrite or retire the legacy service as part of this static-site deployment.

## Local preview

Open `index.html` in a browser. No package install or build step is required.

## Project wiki

The project documentation is organized as a browsable [Wiki home](wiki/Home.md), with pages covering the mission, platform, community, business workflows, impact verification, deployment, safety, roadmap, and contributions.
