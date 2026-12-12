# Waste Not Want Not

A responsive, static website for Valuization Collective. The public site is designed to run without a paid website builder or build step.

## Free hosting target: Cloudflare Pages

1. Connect this GitHub repository to a Cloudflare Pages project.
2. Use branch `main`.
3. Choose framework preset **None**.
4. Leave the build command blank.
5. Set the build output directory to `/`.
6. Deploy.

After deployment, add `valueization.com` and `www.valueization.com` under the Pages project's Custom Domains. Follow the DNS instructions Cloudflare displays. Do not delete existing DNS records until their purpose is confirmed, and preserve all MX/TXT records used for email.

## Current functionality

- Responsive public-facing website and mobile navigation.
- Material finder powered by a local, browser-side starter suggestion library. It makes no paid AI/API requests and requires no account.
- Photo-led reuse library with search, category filters, step-by-step project guidance, and safety notes.
- Business interest and community contact links open an email draft to the published support address.
- No consumer membership fees and no live payment collection.

The material finder is an educational starting point, not a safety certification or professional assessment. Confirm material history, condition, and local reuse/recycling rules before acting.

## Features not yet live

This static website does not currently store contact submissions, create user accounts, publish community posts, manage business listings, or process subscriptions/payments. Do not describe those as active services until a secure backend and end-to-end tests are in place.

## Preservation and migration

This repository is a website foundation. It does not contain or replace the prior Waste Not Hub application's database, user accounts, or stored content. Those systems must be located, backed up, and verified separately before any migration or cutover. Never overwrite or retire the legacy service as part of this static-site deployment.

## Local preview

Open `index.html` in a browser. No package install or build step is required.
