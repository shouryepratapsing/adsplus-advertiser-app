# Ads+ Studio

Advertiser workspace frontend for `https://studio.adsplusprof.me`.

## Included

- Existing sign-in and sign-up screen with Better Auth email/password, Google sign-in and TOTP second-factor verification.
- Sign-in checks the server session before opening the dashboard; email-verification signup links return to the Studio origin.
- The User app and Studio use the same `https://api.adsplusprof.me/api/auth` session, without storing auth tokens in browser localStorage.
- Dashboard route checks the Better Auth session before rendering. No valid session redirects to sign-in.
- Dashboard workspace navigation: Overview, Campaigns, Create Campaign, Analytics, Audience, Wallet & Billing, Transactions, Settings, and Help & Support.
- Responsive navigation and light/dark theme.
- Sign-out calls the Better Auth API.

## Data and API status

No sample campaigns, fake balances, invented analytics, mock transactions, placeholder business identities, or simulated payment/approval actions are included in the dashboard UI.

Campaign, analytics, audience, wallet, transaction, business-profile and support data endpoints are not connected yet. Those sections therefore show honest unavailable/empty states; payment and campaign submission controls remain disabled until the actual APIs are connected. The session gate uses `GET https://api.adsplusprof.me/api/auth/get-session`.

The UI session check controls what the browser displays; advertiser data endpoints must independently enforce authentication and authorization when the backend is connected.

## Cloudflare Pages

- Project: `adsplus-studio`
- Production branch: `main`
- Dashboard URL: `/dashboard/`
- Root login page remains unchanged.
