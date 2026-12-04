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
    const candidate = new URL(value, "https://vercel.com");
    if (candidate.protocol !== "https:" || (candidate.hostname !== "vercel.com" && !candidate.hostname.endsWith(".vercel.com"))) {
      return new URL("/?integration=connected", origin);
    }
    return candidate;
  } catch {
    return new URL("/?integration=connected", origin);
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const providerError = searchParams.get("error");
  if (providerError) {
    return NextResponse.redirect(new URL("/?integration_error=cancelled", request.url));
  }

  const code = searchParams.get("code");
  const clientId = process.env.VERCEL_INTEGRATION_CLIENT_ID;
  const clientSecret = process.env.VERCEL_INTEGRATION_CLIENT_SECRET;
  const redirectUri = process.env.VERCEL_INTEGRATION_REDIRECT_URI;

  if (!code || !clientId || !clientSecret || !redirectUri) {
    return NextResponse.redirect(new URL("/?integration_error=configuration", request.url));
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
      return NextResponse.redirect(new URL("/?integration_error=exchange", request.url));
    }

    // New Vercel integrations use short-lived tokens. Keep only the installation
    // identifier; the API route requests a fresh server-side token when needed.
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
    return response;
  } catch {
    return NextResponse.redirect(new URL("/?integration_error=exchange", request.url));
  }
}
