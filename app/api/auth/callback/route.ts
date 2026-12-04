import { NextRequest, NextResponse } from "next/server";

type TokenResponse = {
  access_token: string;
  refresh_token?: string;
  id_token: string;
  expires_in?: number;
};

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

function safeProviderValue(value: string | null, maxLength: number): string {
  return (value || "").replace(/[\u0000-\u001f\u007f]/g, "").slice(0, maxLength);
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const oauthError = safeProviderValue(url.searchParams.get("error"), 80);
  if (oauthError) {
    const destination = new URL("/", request.url);
    destination.searchParams.set("error", "oauth_provider");
    destination.searchParams.set("provider_error", oauthError);
    const description = safeProviderValue(url.searchParams.get("error_description"), 180);
    if (description) destination.searchParams.set("provider_error_description", description);
    return NextResponse.redirect(destination);
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const storedState = request.cookies.get("vw_oauth_state")?.value;
  const nonce = request.cookies.get("vw_oauth_nonce")?.value;
  const verifier = request.cookies.get("vw_code_verifier")?.value;
  const clientId = process.env.VERCEL_CLIENT_ID;
  const clientSecret = process.env.VERCEL_CLIENT_SECRET;

  if (!code || !state || !storedState || state !== storedState || !nonce || !verifier || !clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/?error=oauth_invalid", request.url));
  }

  const redirectUri = process.env.VERCEL_REDIRECT_URI || new URL("/api/auth/callback", request.url).toString();
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: clientId,
    client_secret: clientSecret,
    code,
    code_verifier: verifier,
    redirect_uri: redirectUri,
  });

  try {
    const tokenResponse = await fetch("https://api.vercel.com/login/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    });
    if (!tokenResponse.ok) {
      return NextResponse.redirect(new URL("/?error=oauth_exchange", request.url));
    }

    const tokens = (await tokenResponse.json()) as TokenResponse;
    const claims = decodeJwtPayload(tokens.id_token);
    if (!tokens.access_token || claims?.nonce !== nonce) {
      return NextResponse.redirect(new URL("/?error=oauth_validation", request.url));
    }

    const response = NextResponse.redirect(new URL("/api/integrations/vercel/install", request.url));
    const secure = process.env.NODE_ENV === "production";
    response.cookies.set("vw_access_token", tokens.access_token, {
      httpOnly: true, secure, sameSite: "lax", maxAge: Math.max(60, tokens.expires_in || 3600), path: "/",
    });
    if (tokens.refresh_token) {
      response.cookies.set("vw_refresh_token", tokens.refresh_token, {
        httpOnly: true, secure, sameSite: "lax", maxAge: 60 * 60 * 24 * 30, path: "/",
      });
    }
    for (const name of ["vw_oauth_state", "vw_oauth_nonce", "vw_code_verifier"]) {
      response.cookies.set(name, "", { httpOnly: true, secure, sameSite: "lax", maxAge: 0, path: "/" });
    }
    return response;
  } catch {
    return NextResponse.redirect(new URL("/?error=oauth_exchange", request.url));
  }
}
