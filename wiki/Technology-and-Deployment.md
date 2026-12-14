# Technology and Deployment

## Repository architecture

The current public website is documented as a responsive static site. It is designed to run without a paid website builder, package installation, or build step.

- **Source control:** GitHub
- **Repository:** https://github.com/valueization-cell/Waste-not-Want-not
- **Production branch:** `main`
- **Hosting target:** Cloudflare Pages
- **Framework preset:** None
- **Build command:** blank
- **Build output directory:** repository root (`/`)
- **Database and account services:** Supabase, for the features documented in the repository

## Cloudflare Pages setup

1. In Cloudflare, open **Workers & Pages** and create a Pages application.
2. Import the GitHub repository `valueization-cell/Waste-not-Want-not`.
3. Select the `main` production branch.
4. Choose the **None** framework preset.
5. Leave the build command blank.
6. Set the build output directory to `/`.
7. Deploy and verify the resulting Pages URL.
8. Add `valueization.com` and `www.valueization.com` through the Pages project's **Custom domains** flow.

Use the exact DNS instructions Cloudflare generates for the Pages project. Do not invent a CNAME target or remove mail-related DNS records while configuring the website.

## GitHub Actions deployment

The repository README documents a workflow at `.github/workflows/cloudflare-pages-deploy.yml`. It requires these repository Actions secrets:

- `CF_API_TOKEN`: Cloudflare API token with the required Pages edit permission.
- `CLOUDFLARE_ACCOUNT_ID`: the account ID for the Cloudflare account containing the Pages project.

Keep secrets in GitHub Actions secrets. Never commit API tokens, passwords, or private keys to the repository.

The workflow is designed to skip publishing when either secret is missing. A successful code validation is not proof of a successful production deployment.

## Verification checklist

- Confirm the latest commit is on `main`.
- Confirm the GitHub Actions deployment completed successfully.
- Confirm the Pages project shows a successful deployment.
- Confirm both custom domains are associated with the Pages project.
- Confirm DNS resolution and HTTPS.
- Test the homepage and key pages on desktop and mobile.
- Test forms, account journeys, and database permissions separately.

## Data preservation

The static website repository does not, by itself, contain or replace the legacy Waste Not Hub database, users, or stored content. Back up and verify those systems independently before any migration or cutover. Do not retire the legacy service as part of a static-site deployment.
