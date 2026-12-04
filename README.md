# Vercel Wrapped

A read-only year-in-review for Vercel projects and deployments.

## Stack
- Next.js 15 App Router
- Sign in with Vercel for account identity
- Vercel Marketplace Integration for read-only Projects and Deployments API access
- Short-lived Vercel Integration access tokens

## Local setup

1. Create a Sign in with Vercel app and register `http://localhost:3000/api/auth/callback`.
2. Enable the OpenID scopes required for sign-in: `openid`, `profile`, `email`, and `offline_access`.
3. Create a separate Vercel Integration. Set its Redirect URL to `http://localhost:3000/api/integrations/vercel/callback`.
4. Request read-only `Projects` and `Deployments` scopes. No write scopes are needed.
5. Copy `.env.example` to `.env.local` and add both sets of credentials.
6. Run `npm install` then `npm run dev`.

## Environment variables

### Sign in with Vercel
- `VERCEL_CLIENT_ID` — Sign in with Vercel app client ID
- `VERCEL_CLIENT_SECRET` — Sign in with Vercel app secret
- `VERCEL_REDIRECT_URI` — Sign-in callback URL

### Vercel Integration
- `VERCEL_INTEGRATION_CLIENT_ID` — Integration client ID
- `VERCEL_INTEGRATION_CLIENT_SECRET` — Integration client secret; keep server-side
- `VERCEL_INTEGRATION_REDIRECT_URI` — Integration installation callback URL

Production Integration Redirect URL:
`https://vercel-wrapped-github.vercel.app/api/integrations/vercel/callback`

Production Sign in with Vercel callback:
`https://vercel-wrapped-github.vercel.app/api/auth/callback`

## How the integration works

The integration callback exchanges Vercel's one-time installation code and stores the installation identifier in a signed, HTTP-only cookie. For dashboard requests, the server requests a short-lived access token using the `client_credentials` grant. Access tokens are not sent to the browser. Team installations include the corresponding `teamId` on API requests.

## Public information pages

- Privacy: `/privacy`
- Terms / EULA: `/terms`
- Support: `/support`
- Integration docs: `/docs/integration`

## Data coverage

The recap uses the current calendar year and paginates deployment history in batches. Project listing is capped at 100 projects in this MVP. Data availability depends on the permissions granted to the installation.

## Deploy

Push to `main`; the connected Vercel project deploys automatically.
