# Live deployment QA notes

Target: https://waste-not-want-not.pages.dev/

A live smoke test confirmed that the homepage loads and the AI material finder responds successfully to a sample query (`clean wood offcuts`). No visible page errors were observed.

## Follow-up items (still open)

- Repeat navigation testing at a narrow mobile viewport. The first browser test did not confirm a dedicated mobile menu toggle; inspect the rendered mobile breakpoint and verify the existing `.menu-toggle` behavior.
- Test the AI endpoint with an unknown material and a malformed request to confirm useful error handling and the browser-side fallback.
- Verify the root domain after routing is connected to the Pages deployment. Current Cloudflare zone inspection found the root A record still points at a legacy Wix origin, which caused a 525 handshake failure. Do not change DNS until the Pages custom domain is prepared and all existing MX/TXT mail records are preserved.
- Locate the prior Waste Not Hub application and identify its database/authentication provider before planning any integration or migration. Never overwrite or delete the legacy data.
- Build and test real account, listing, community, B2B subscription, billing, and inquiry workflows before presenting them as available.

This file is a QA checklist, not proof that those remaining items have been completed. The repository now also includes a GitHub Actions static-check workflow (`.github/workflows/site-check.yml`) for JavaScript syntax, page anchors, and local CSS/JS asset references. A workflow run has not yet been observed for the latest commit.