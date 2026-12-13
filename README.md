# Ads+ Advertiser Studio

Static, responsive advertiser authentication frontend using the Ads+ mechanical lock / porcelain login interface.

## Included

- Sign in and sign up modes.
- Mechanical dial interaction and responsive styling.
- Email/password authentication through the existing Better Auth API.
- Google sign-in through the existing Better Auth API.
- Existing session restore and sign-out.
- Policy consent checkbox on sign-up.

## API

By default the app calls `https://api.adsplusprof.me/api/auth`:

- `/get-session`
- `/sign-in/email`
- `/sign-up/email`
- `/sign-in/social` (Google)
- `/sign-out`

To override the API origin, define `window.ADSPLUS_CONFIG = { apiBaseUrl: "https://your-api.example" }` before loading `src/main.js`.

The API must allow `https://advertiser.adsplusprof.me` as a CORS origin and Better Auth trusted origin. Google OAuth callback configuration must also include the API's configured callback URL.

## Important access-control note

This frontend authenticates an Ads+ account. It does **not** assign an advertiser role or grant campaign permissions by itself. The API must enforce advertiser authorization on all advertiser-only endpoints before the studio dashboard is connected.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` publishes the repository root on pushes to `main`. Enable **Settings → Pages → GitHub Actions** to publish it.
