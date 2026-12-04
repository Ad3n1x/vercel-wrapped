import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

function randomString(length = 48) {
  return randomBytes(length).toString("base64url");
}

export async function GET(request: NextRequest) {
  const clientId = process.env.VERCEL_CLIENT_ID;
  if (!clientId) {
    return NextResponse.redirect(new URL("/?error=oauth_config", request.url));
  }

  const state = randomString();
  const nonce = randomString();
  const verifier = randomString(64);
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const redirectUri = process.env.VERCEL_REDIRECT_URI || new URL("/api/auth/callback", request.url).toString();

  const authorization = new URL("https://vercel.com/oauth/authorize");
  authorization.searchParams.set("client_id", clientId);
  authorization.searchParams.set("redirect_uri", redirectUri);
  authorization.searchParams.set("response_type", "code");
  // Let Vercel apply the scopes enabled for this OAuth app in its dashboard.
  // Explicit scopes can be rejected when they do not match the app's configured permissions.
  authorization.searchParams.set("state", state);
  authorization.searchParams.set("nonce", nonce);
  authorization.searchParams.set("code_challenge", challenge);
  authorization.searchParams.set("code_challenge_method", "S256");

  const response = NextResponse.redirect(authorization);
  const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, maxAge: 600, path: "/" };
  response.cookies.set("vw_oauth_state", state, cookieOptions);
  response.cookies.set("vw_oauth_nonce", nonce, cookieOptions);
  response.cookies.set("vw_code_verifier", verifier, cookieOptions);
  return response;
}
