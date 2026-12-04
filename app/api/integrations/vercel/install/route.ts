import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const state = randomBytes(32).toString("base64url");
  const installUrl = new URL("https://vercel.com/integrations/vercel-2-wrapped/new");
  installUrl.searchParams.set("source", "external");
  installUrl.searchParams.set("state", state);

  const response = NextResponse.redirect(installUrl);
  response.cookies.set("vw_integration_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 10 * 60,
    path: "/",
  });
  return response;
}
