# Website verification and remaining launch checks

## Current repository state

- Static website source is in this repository and requires no paid website builder.
- The material finder now uses local browser-side suggestions only. It does not call a paid AI API.
- The photo-led reuse library includes searchable, filterable project starters with steps and safety notes.
- Business and community interest forms prepare email drafts in the visitor's own email app.
- Supabase-backed free email/password accounts are implemented, with profile, business, material, community-post, and give/receive submission forms.
- New user submissions remain pending; public feeds query only approved records.
- Privacy and terms pages are linked in the footer.
- The impact feed reads verified records only and does not publish fabricated totals.
- GitHub Actions runs static checks on pushes to `main`.

## Hosting

Intended free hosting target: Cloudflare Pages at `https://waste-not-want-not.pages.dev/`.

A successful GitHub Actions check confirms repository checks only. It does not, by itself, prove that Cloudflare Pages has deployed the latest commit. Verify the latest Pages deployment in the Cloudflare dashboard before calling it live.

## Remaining launch checks

1. Confirm the newest commit has finished deploying to Cloudflare Pages.
2. Test the home page, navigation, material search, library filters, image loading, and both email-draft forms on desktop and a phone.
3. Confirm `valueization.com` and `www.valueization.com` are attached to the Pages project and that HTTPS works. Follow Cloudflare's exact DNS instructions; preserve MX/TXT mail records and do not remove records until their purpose is verified.
4. Locate the prior Waste Not Hub application and identify its database and authentication provider. Back up and verify its users, content, and records before any migration.
5. Build and test real user accounts, business listings, community posts, inquiry storage, subscriptions, billing, and impact reporting before presenting them as live services.

## Important boundaries

The public site now has a Supabase-backed account and submission foundation. The browser forms and database schema pass static checks and the database security review. End-to-end account confirmation, real user submission, moderation, Cloudflare production deployment, and custom-domain routing still require live verification. Payments, direct messaging, image uploads, and automated outreach are not live. Never overwrite or retire the prior app or its data as part of this site deployment.
