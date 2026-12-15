# Ads+ Studio

Advertiser workspace for https://studio.adsplusprof.me.

## Shared Ads+ authentication

Studio uses the central Better Auth service at https://api.adsplusprof.me/api/auth. The User App at https://user.adsplusprof.me uses the same account service and session.

- Email/password sign-in and sign-up use Better Auth.
- Email verification is required by the API before protected account access.
- Google sign-in is initiated server-side through Better Auth.
- The Studio page checks GET /api/auth/get-session before showing the dashboard.
- All auth requests use credentials: include so Secure HttpOnly session cookies stay server-managed.
- Sign-out calls POST /api/auth/sign-out.
- OAuth and email-verification return URLs are pinned to the Studio origin.

## Google OAuth provider setup

The Google OAuth web client and consent-screen branding must use the correct Google Cloud project for the GOOGLE_CLIENT_ID configured on the Ads+ API.

- Authorized domain for Google Auth Platform branding: adsplusprof.me (the top private domain; it covers the Studio subdomain).
- OAuth client authorized redirect URI: https://api.adsplusprof.me/api/auth/callback/google
- The API server stores GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and BETTER_AUTH_SECRET. Never put these values in this frontend repository.

Google Cloud console: https://console.cloud.google.com/auth/branding

## Dashboard status

Overview, Campaigns, Create Campaign, Analytics, Audience, Wallet & Billing, Transactions, Settings and Help & Support are present. Campaign/billing data routes are being connected separately; the dashboard must continue to show unavailable states rather than inventing balances or campaigns.

## Cloudflare Pages

- Project: adsplus-studio
- Production branch: main
- Dashboard path: /dashboard/
- The login and dashboard session checks use the shared Ads+ Better Auth service.
