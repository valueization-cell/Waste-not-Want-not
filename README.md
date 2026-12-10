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
