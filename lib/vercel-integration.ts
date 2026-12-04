import { createHmac, timingSafeEqual } from "node:crypto";

export type IntegrationSession = {
  installationId: string;
  teamId: string | null;
  createdAt: number;
};

const COOKIE_NAME = "vw_integration_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

function getSecret() {
  return process.env.VERCEL_INTEGRATION_CLIENT_SECRET;
}

export function createIntegrationSessionCookieValue(session: IntegrationSession) {
  const secret = getSecret();
  if (!secret) throw new Error("Vercel Integration credentials are not configured.");
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function readIntegrationSessionCookieValue(value: string | undefined): IntegrationSession | null {
  const secret = getSecret();
  if (!secret || !value) return null;

  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;

  const expected = createHmac("sha256", secret).update(payload).digest();
  let supplied: Buffer;
  try {
    supplied = Buffer.from(signature, "base64url");
  } catch {
    return null;
  }
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as IntegrationSession;
    if (
      typeof parsed.installationId !== "string" ||
      !parsed.installationId.startsWith("icfg_") ||
      typeof parsed.createdAt !== "number" ||
      Date.now() - parsed.createdAt > SESSION_MAX_AGE * 1000 ||
      (parsed.teamId !== null && typeof parsed.teamId !== "string")
    ) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function requestIntegrationAccessToken(installationId: string) {
  const clientId = process.env.VERCEL_INTEGRATION_CLIENT_ID;
  const clientSecret = getSecret();
  if (!clientId || !clientSecret) {
    throw new Error("Vercel Integration credentials are not configured.");
  }

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    installation_id: installationId,
  });
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const response = await fetch("https://api.vercel.com/v2/oauth/access_token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || typeof data.access_token !== "string") {
    throw new Error("Could not obtain a Vercel Integration access token.");
  }
  return data.access_token as string;
}

export const integrationSessionCookie = {
  name: COOKIE_NAME,
  maxAge: SESSION_MAX_AGE,
};
