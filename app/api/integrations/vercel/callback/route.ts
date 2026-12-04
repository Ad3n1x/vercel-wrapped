import { NextRequest, NextResponse } from "next/server";
import { createIntegrationSessionCookieValue, integrationSessionCookie } from "@/lib/vercel-integration";

type ExchangeResponse = {
  installation_id?: string;
  team_id?: string | null;
  user_id?: string;
  error?: { code?: string; message?: string };
};

function safeNextUrl(value: string | null, origin: string) {
  if (!value) return new URL("/?integration=connected", origin);
  try {
    const candidate = new URL(value);
    const isVercelHost = candidate.hostname === "vercel.com" || candidate.hostname.endsWith(".vercel.com");
    if (candidate.protocol !== "https:" || !isVercelHost) {
      return new URL("/?integration=connected", origin);
    }
    return candidate;
  } catch {
    return new URL("/?integration=connected", origin);
  }
}

function redirectWithError(request: NextRequest, code: string) {
  const response = NextResponse.redirect(new URL(`/?integration_error=${code}`, request.url));
  response.cookies.set("vw_integration_state", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return response;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const providerError = searchParams.get("error");
  if (providerError) return redirectWithError(request, "cancelled");

  const code = searchParams.get("code");
  const returnedState = searchParams.get("state");
  const storedState = request.cookies.get("vw_integration_state")?.value;
  const clientId = process.env.VERCEL_INTEGRATION_CLIENT_ID;
  const clientSecret = process.env.VERCEL_INTEGRATION_CLIENT_SECRET;
  const redirectUri = process.env.VERCEL_INTEGRATION_REDIRECT_URI;

  if (!code || !returnedState || !storedState || returnedState !== storedState) {
    return redirectWithError(request, "state");
  }
  if (!clientId || !clientSecret || !redirectUri) {
    return redirectWithError(request, "configuration");
  }

  try {
    const body = new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri,
    });
    const exchange = await fetch("https://api.vercel.com/v2/oauth/access_token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    });
    const result = (await exchange.json().catch(() => ({}))) as ExchangeResponse;

    if (!exchange.ok || !result.installation_id || !result.installation_id.startsWith("icfg_")) {
      return redirectWithError(request, "exchange");
    }

    // Keep the installation ID only. Request short-lived access tokens server-side as needed.
    const cookieValue = createIntegrationSessionCookieValue({
      installationId: result.installation_id,
      teamId: result.team_id || null,
      createdAt: Date.now(),
    });
    const response = NextResponse.redirect(safeNextUrl(searchParams.get("next"), request.nextUrl.origin));
    response.cookies.set(integrationSessionCookie.name, cookieValue, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: integrationSessionCookie.maxAge,
      path: "/",
    });
    response.cookies.set("vw_integration_state", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0,
      path: "/",
    });
    return response;
  } catch {
    return redirectWithError(request, "exchange");
  }
}
