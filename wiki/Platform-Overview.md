# Platform Overview

## What the platform is

Waste Not Want Not is the public-facing reuse and material-recovery platform associated with Valuization Collective. It is designed to make it easier to discover what can be done with everyday materials and to connect community members and businesses with reuse opportunities.

## Core pathways

The platform organizes material recovery around five practical pathways:

- **Reuse:** use an item again with little or no modification.
- **Repair:** restore an item so it can continue serving its original purpose.
- **Upcycle:** transform an item into something useful or higher-value.
- **Donate:** pass usable items to a person or organization that needs them.
- **Recycle:** send suitable materials through an appropriate recovery process when higher-value options are not practical.

## Public website

The repository contains a responsive static website. Its current documented features include:

- Mobile-friendly navigation and page layouts.
- A browser-side material finder with a starter suggestion library.
- A reuse library with search, category filters, project guidance, and safety notes.
- Community and business contact paths.
- Supabase-backed account and community data features described in the project README.

The material finder currently uses local browser-side suggestions. It does not make paid AI/API requests.

## Accounts and community data

The project README documents Supabase-backed free email/password accounts, user profiles, business registration, pending surplus-material submissions, community posts, and give/receive listings. Public feeds are intended to show approved records only.

The existence of database-backed components does not by itself prove every account workflow is production-ready. Account confirmation, permissions, uploads, and all user journeys must be tested end to end before being advertised as fully operational.

## What is not currently represented as launched

According to the repository's current project documentation, paid subscription checkout, live payment collection, direct messaging, image uploads, automated sales outreach, and production account-confirmation testing are not yet live. Check the [Roadmap and project status](Roadmap-and-Project-Status) page for the current boundary between existing and planned work.
