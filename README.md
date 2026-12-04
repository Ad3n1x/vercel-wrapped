# Vercel Wrapped

A personal, read-only year-in-review for Vercel projects and deployments.

## Stack
- Next.js 15 App Router
- Sign in with Vercel (OAuth 2.0 / OpenID Connect)
- Vercel REST API for project and deployment statistics

## Local setup
1. Create a Vercel App in your Vercel account settings.
2. Configure the callback URL as `http://localhost:3000/api/auth/callback`.
3. Enable the `openid`, `profile`, `email`, and `offline_access` scopes.
4. If your Vercel App has API permissions available, grant **read-only Projects** and **read-only Deployments** access. Those API permissions are currently documented as private beta.
5. Copy `.env.example` to `.env.local` and add the App client ID and secret.
6. Run `npm install` then `npm run dev`.

## Production environment variables
Add these to the Vercel project:

- `VERCEL_CLIENT_ID` — Vercel App client ID
- `VERCEL_CLIENT_SECRET` — Vercel App client secret (keep server-side)
- `VERCEL_REDIRECT_URI` — `https://vercel-wrapped-github.vercel.app/api/auth/callback`

The callback URL must also be registered in the Vercel App settings exactly as shown. The app uses PKCE, state and nonce validation, HTTP-only cookies, and read-only API requests.

## Data coverage
The recap uses the current calendar year and paginates deployment history in batches. Project listing is capped at the Vercel API's 100-project page in this MVP. Data availability depends on the permissions the signed-in user grants.

## Deploy
Push to `main`; the connected Vercel project deploys automatically.
