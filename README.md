# Vercel Wrapped

A personal year-in-review for Vercel projects and deployments.

## Setup

1. Import this repository into Vercel.
2. Create a Vercel OAuth integration and configure its callback URL as `https://YOUR_DOMAIN/api/auth/callback`.
3. Add `VERCEL_CLIENT_ID`, `VERCEL_CLIENT_SECRET`, `NEXT_PUBLIC_APP_URL`, and `VERCEL_REDIRECT_URI` to Vercel Environment Variables.
4. Deploy.

The app requests read-only account data and keeps the OAuth access token in an HTTP-only cookie. The current recap queries up to 100 deployments from 2026 onward; pagination and additional historical breakdowns are planned.
