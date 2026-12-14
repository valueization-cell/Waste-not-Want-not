# Roadmap and Project Status

This page separates documented existing functionality from work that remains to be completed. Update it only after changes have been tested.

## Documented foundation

- Responsive static public website.
- Browser-side material finder with starter suggestions.
- Reuse library with search, category filters, project guidance, and safety notes.
- Supabase-backed free email/password accounts and user profiles.
- Business registration and pending surplus-material submissions.
- Community posts and give/receive listings.
- Public feeds intended to show approved records only.
- Public impact totals intended to read only from verified records.
- Cloudflare Pages deployment workflow documented in the repository.

## Not yet documented as launched

The repository README identifies the following as not yet live:

- Paid subscription checkout and live payment collection.
- Direct messaging.
- Image uploads.
- Automated sales outreach.
- Production account-confirmation testing.

The full partner-routing and evidence-upload workflows also require end-to-end verification before they can be described as operational.

## Completion priorities

1. Verify the current production deployment and custom-domain HTTPS.
2. Test sign-up, sign-in, sign-out, email confirmation, password recovery, and profile updates.
3. Verify Supabase row-level security for every user and public data path.
4. Complete business registration and surplus-material submission from beginning to end.
5. Build and test partner discovery, matching, and routing.
6. Implement secure evidence upload and review.
7. Complete verified impact calculations and reporting.
8. If paid business subscriptions are introduced, test checkout, webhooks, billing state, cancellation, and subscription-gated access.
9. Test all critical journeys on mobile and desktop.
10. Document known limitations and provide a clear support path.

## Definition of done

A feature is complete only when:

- The user can finish the full workflow.
- Invalid and unauthorized actions are handled safely.
- Data is saved correctly and remains available after refresh or sign-in.
- Access controls are tested.
- Errors are understandable.
- The experience works on mobile and desktop.
- The feature has been tested against the production configuration.

Never mark a feature complete based only on a visual change, a successful commit, or a passing static check.
