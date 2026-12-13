# Ads+ Studio

Static advertiser authentication frontend for `https://studio.adsplusprof.me`.

## Included

- Sign in and sign up modes.
- Mechanical dial interaction and responsive styling.
- Email/password authentication through the existing Better Auth API.
- Google sign-in through the existing Better Auth API.
- Existing session restore and sign-out.
- Policy consent checkbox on sign-up.

## Cloudflare Pages

- Project: `adsplus-studio`
- Production branch: `main`
- Build command: none (static HTML)
- Build output directory: repository root (`/`)
- Custom domain: `studio.adsplusprof.me`

The API origin defaults to `https://api.adsplusprof.me`. To override it, define `window.ADSPLUS_CONFIG = { apiBaseUrl: "https://your-api.example" }` before loading `src/main.js`.

## Authentication requirements

The API must allow `https://studio.adsplusprof.me` as a CORS origin and Better Auth trusted origin. Google OAuth callback configuration must also include the API's configured callback URL.

This frontend authenticates an Ads+ account. It does **not** assign an advertiser role or grant campaign permissions by itself. The API must enforce advertiser authorization on all advertiser-only endpoints before the studio dashboard is connected.
