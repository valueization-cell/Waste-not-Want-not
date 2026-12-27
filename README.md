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

### Automated deployment and monitoring

Cloudflare Pages is connected directly to this GitHub repository. Commits to `main` automatically trigger production deployments; no separate Cloudflare API token or GitHub deployment secret is required for this native integration.

GitHub Actions runs static website checks and a scheduled production health check every six hours. The health check verifies the Pages deployment, essential static assets, and custom-domain edge/TLS responses. Cloudflare managed challenge responses are recognized separately from origin failures.

The old manual GitHub deployment workflow was removed because it duplicated the native Pages integration and failed when unused API-token secrets were absent.

### Custom domain and production status

The Cloudflare Pages project `waste-not-want-not` is connected to this repository's `main` branch. Both `valueization.com` and `www.valueization.com` are associated with the Pages project. Cloudflare DNS points both hostnames to `waste-not-want-not.pages.dev`.

The zone is active on Cloudflare nameservers. Preserve its MX, SPF, DKIM, DMARC, and Email Routing records when making future website changes. Do not replace mail records as part of a website deployment.

The production deployment and the GitHub health-check workflow have both been verified successful. The custom domains are configured as Pages aliases. See the [Cloudflare Pages Git integration guide](https://developers.cloudflare.com/pages/configuration/git-integration/) and [custom-domain guide](https://developers.cloudflare.com/pages/configuration/custom-domains/).

## Current visual theme

The public site's neon landscape is stored in `assets/neon-water-world.svg` and loaded as a shared fixed background. The forest, luminous Earth colors, and rainbow water reflections remain visible through translucent content sections on desktop and mobile. The existing living-pond finder, navigation, content, and Supabase-connected forms are retained. The home page preloads the background and versions the CSS/background URLs to reduce stale-cache display.

## Current functionality

- Responsive public-facing website and mobile navigation.
- Material finder powered by a local, browser-side starter suggestion library. It makes no paid AI/API requests and requires no account.
- Photo-led reuse library with search, category filters, step-by-step project guidance, and safety notes.
- Business interest and community contact links open an email draft to the published support address.
- Supabase-backed free email/password account, profile, business registration, material listing, community post, and give/receive listing flows are present in the code.
- Public feeds show approved records only. Public impact totals are read only from records marked verified.\n- Approved business accounts have gated Business Pro ($49/month) and Business Plus ($149/month) checkout controls, plus a billing-portal entry point. Checkout remains locked until the business profile is approved.

## Business pricing and billing status

The intended public pricing is:

- Community: free.
- Business Pro: $49/month.
- Business Plus: $149/month.
- Enterprise: custom pricing.

Supabase contains deployed Stripe checkout, subscription-webhook, and billing-portal Edge Functions. The account interface now invokes these functions for approved businesses. Live Stripe credentials, configured price IDs, webhook delivery, approved-business checkout, subscription persistence, and customer billing-portal flows have not passed end-to-end production tests. Do not collect or advertise live subscription payments until those steps pass. No consumer premium membership is offered.

## Backend connection and preservation gate

The Supabase project currently referenced by `supabase.js` is active and has the expected foundational tables, but its current records check returned zero authenticated users, business profiles, material listings, community posts, exchange listings, and subscriptions. The only seeded records are the four subscription-tier definitions. This is a new/empty backend from the perspective of user content; it is not proof that the previous Waste Not Hub database has been migrated.

Do not treat this empty project as the authoritative community database, and do not overwrite, retire, or migrate the prior Waste Not Hub service until its original database, users, stored files, and content have been located, backed up, and verified. Before connecting existing members to a replacement backend, confirm the original source of truth and complete a tested migration plan.

## Features and current limits

Direct messaging, verified image uploads, automated sales outreach, business approval tooling, end-to-end production subscription checkout, and production account-confirmation testing are not yet confirmed live. Do not describe those as launched services until their respective end-to-end tests pass.

The material finder is an educational starting point, not a safety certification or professional assessment. Confirm material history, condition, and local reuse/recycling rules before acting.

## Preservation and migration

This repository is a website foundation. It does not contain or replace the prior Waste Not Hub application's database, user accounts, or stored content. Those systems must be located, backed up, and verified separately before any migration or cutover. Never overwrite or retire the legacy service as part of this static-site deployment.

## Local preview

Open `index.html` in a browser. No package install or build step is required.

## Project wiki

The project documentation is organized as a browsable [Wiki home](wiki/Home.md), with pages covering the mission, platform, community, business workflows, impact verification, deployment, safety, roadmap, and contributions.
