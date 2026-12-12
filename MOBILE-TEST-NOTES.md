# Website verification and remaining launch checks

## Current repository state

- Static website source is in this repository and requires no paid website builder.
- The material finder now uses local browser-side suggestions only. It does not call a paid AI API.
- The photo-led reuse library includes searchable, filterable project starters with steps and safety notes.
- Business and community interest forms prepare email drafts in the visitor's own email app. They do not submit data to a server or create accounts.
- Privacy and preliminary terms pages are linked in the footer.
- An impact section explains future verified reporting without publishing fabricated totals.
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

This is a static public website foundation. It does not currently store user submissions, create accounts, publish community posts, manage business listings, or process payments. Do not claim those features are active until a secure backend exists and end-to-end tests pass. Never overwrite or retire the prior app or its data as part of this site deployment.
