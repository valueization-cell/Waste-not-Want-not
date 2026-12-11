# Waste Not Want Not

A responsive, static website for Valuization Collective.

## Run locally

Open `index.html` in a browser. No build step or paid service is required.

## Free hosting target: Cloudflare Pages

1. In Cloudflare, open **Workers & Pages → Create → Pages → Connect to Git**.
2. Select `valueization-cell/Waste-not-Want-not`.
3. Use branch `main`.
4. Choose **None** for the framework preset.
5. Set the build command to `exit 0` (no build step is needed).
6. Set the build output directory to `/`.
7. Deploy. Cloudflare Pages will publish the static files.

After the first deployment, add `valueization.com` and `www.valueization.com` under the Pages project's Custom Domains. Follow the DNS instructions Cloudflare displays. Do not delete existing DNS records until their purpose is confirmed.

## Current scope

The material finder is a browser-side starter tool with general ideas. Contact links open an email draft; this site does not yet store submissions, create accounts, publish community posts, or process payments. Business Pro pricing is presented as planned pricing only. No payment is collected.

## Preservation note

This repository is a new website foundation. It does not contain or replace the prior Waste Not Hub application's database, user accounts, or stored content. Those systems must be inspected and migrated separately before any legacy service is retired.


## Cloudflare Workers AI material finder

The material finder now calls a Cloudflare Pages Function at `/api/reuse`.
The function uses the Workers AI binding named `AI` and the
`@cf/google/gemma-4-26b-a4b-it` model. If the AI endpoint is unavailable,
the browser falls back to the built-in starter suggestions.

### Deploying with Cloudflare Pages

1. Connect this GitHub repository to a Cloudflare Pages project.
2. Use branch `main` after the AI changes are merged.
3. Use framework preset **None**, leave the build command blank, and set output directory `/`.
4. Keep `wrangler.jsonc` in the repository root. It declares the Pages output
   directory and Workers AI binding.
5. In the Pages project, confirm the Workers AI binding is available as
   `AI` (Workers & Pages → your Pages project → Settings → Functions → Bindings).
6. Deploy and test the material finder with a sample item.

Workers AI is usage-priced by model and token volume. Do not assume requests are free:
check the current account allowance and model pricing before enabling production
traffic. The API limits input length and caps generated output at 900 tokens; the
browser retains local starter suggestions as a fallback when AI is unavailable.

### API

- `POST /api/reuse`
- JSON body: `{"item":"clean wood offcuts"}`
- The item must be 1–500 characters.
- The endpoint does not write to the existing database.
- Do not send personal, confidential, or sensitive information in item descriptions.

This integration adds an AI endpoint only. It does not migrate, modify, or replace
the legacy application's database, authentication, users, or community content.
