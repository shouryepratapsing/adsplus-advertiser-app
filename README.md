# Ads+ Studio

Advertiser-facing dashboard UI for `https://studio.adsplusprof.me`.

## Included

- Existing sign-in and sign-up screen with the original mechanical dial design.
- Existing Better Auth email/password and Google sign-in calls are preserved.
- Successful sign-in and restored sessions open `/dashboard/`.
- Dashboard UI pages: Overview, Campaigns, Create Campaign, Analytics, Audience, Wallet & Billing, Transactions, Settings, and Help.
- Responsive mobile navigation, light/dark themes, campaign preview, charts, tables, and interface states.
- Dashboard session restore and real sign-out call the existing Better Auth API.

## Important: UI preview only

The dashboard's campaigns, analytics, audience figures, wallet, transactions, invoices, payment methods, review states, and notifications are **sample data**. Create, pause, resume, billing, approval, support, and settings actions do not change real accounts or charge money. The UI is prepared first; backend integration comes later.

## Cloudflare Pages

- Project: `adsplus-studio`
- Production branch: `main`
- Build command: none (static HTML)
- Build output directory: repository root (`/`)
- Custom domain: `studio.adsplusprof.me`

The login UI continues to use `https://api.adsplusprof.me` through the existing `src/main.js`. The dashboard's session check and sign-out use the same API origin. No API, DNS, Cloudflare project, or deployment settings are changed by this UI commit.
