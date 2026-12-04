import { NextRequest, NextResponse } from "next/server";
import { integrationSessionCookie } from "@/lib/vercel-integration";

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ ok: true });
  for (const name of ["vw_access_token", "vw_refresh_token", "vw_oauth_state", "vw_oauth_nonce", "vw_code_verifier", integrationSessionCookie.name]) {
    response.cookies.set(name, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 0, path: "/" });
  }
  return response;
}
