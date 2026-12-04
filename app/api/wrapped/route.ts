import { NextRequest, NextResponse } from "next/server";
import { readIntegrationSessionCookieValue, requestIntegrationAccessToken, integrationSessionCookie } from "@/lib/vercel-integration";

type VercelDeployment = {
  name?: string;
  projectId?: string;
  createdAt?: number;
  target?: string;
  readyState?: string;
  state?: string;
};

async function getJson(url: string, token: string, method: "GET" | "POST" = "GET") {
  const response = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

function addTeamId(url: string, teamId: string | null) {
  const target = new URL(url);
  if (teamId) target.searchParams.set("teamId", teamId);
  return target.toString();
}

export async function GET(request: NextRequest) {
  const identityToken = request.cookies.get("vw_access_token")?.value;
  if (!identityToken) {
    return NextResponse.json({ error: "Sign in with Vercel to view your Wrapped." }, { status: 401 });
  }

  const installation = readIntegrationSessionCookieValue(
    request.cookies.get(integrationSessionCookie.name)?.value,
  );
  if (!installation) {
    return NextResponse.json({
      error: "Your Vercel identity is connected. Install Vercel Wrapped from the Vercel Integrations page to grant read-only project and deployment access.",
      integrationRequired: true,
    }, { status: 403 });
  }

  const base = "https://api.vercel.com";
  const userResult = await getJson(`${base}/login/oauth/userinfo`, identityToken, "POST");
  if (!userResult.response.ok) {
    return NextResponse.json(
      { error: "Your Vercel sign-in expired. Sign in again to continue." },
      { status: 401 },
    );
  }

  let integrationToken: string;
  try {
    integrationToken = await requestIntegrationAccessToken(installation.installationId);
  } catch {
    return NextResponse.json({
      error: "Vercel could not authorise this integration installation. Reinstall Vercel Wrapped and approve its read-only permissions.",
      integrationRequired: true,
    }, { status: 403 });
  }

  const user = userResult.data as {
    sub?: string; name?: string; preferred_username?: string; picture?: string; email?: string;
  };

  const year = new Date().getUTCFullYear();
  const since = Date.UTC(year, 0, 1);
  const projectsUrl = addTeamId(`${base}/v9/projects?limit=100`, installation.teamId);
  const projectsResult = await getJson(projectsUrl, integrationToken);
  if (!projectsResult.response.ok) {
    return NextResponse.json({
      error: "Project access was not granted to this integration. Enable read-only Projects access and approve the permission request in Vercel.",
    }, { status: 403 });
  }

  const projects = Array.isArray(projectsResult.data.projects) ? projectsResult.data.projects : [];
  const deployments: VercelDeployment[] = [];
  let until: number | undefined;
  for (let page = 0; page < 20; page++) {
    const params = new URLSearchParams({ limit: "100", since: String(since) });
    if (until) params.set("until", String(until));
    if (installation.teamId) params.set("teamId", installation.teamId);
    const result = await getJson(`${base}/v6/deployments?${params.toString()}`, integrationToken);
    if (!result.response.ok) {
      return NextResponse.json({
        error: "Deployment access was not granted to this integration. Enable read-only Deployments access and approve the permission request in Vercel.",
      }, { status: 403 });
    }
    const batch: VercelDeployment[] = Array.isArray(result.data.deployments) ? result.data.deployments : [];
    if (!batch.length) break;
    deployments.push(...batch);
    const oldest = Math.min(...batch.map((item) => item.createdAt || Date.now()));
    if (batch.length < 100 || oldest <= since || until === oldest) break;
    until = oldest - 1;
  }

  const counts = new Map<string, number>();
  for (const deployment of deployments) {
    const name = deployment.name || deployment.projectId || "Unknown";
    counts.set(name, (counts.get(name) || 0) + 1);
  }

  const projectRows = projects.map((project: {
    id?: string; name: string; framework?: string;
    latestDeployments?: Array<{ url?: string }>;
  }) => ({
    name: project.name,
    framework: project.framework || "",
    url: project.latestDeployments?.[0]?.url ? `https://${project.latestDeployments[0].url}` : undefined,
    deployments: counts.get(project.name) || 0,
  })).sort((a: { deployments: number }, b: { deployments: number }) => b.deployments - a.deployments);


  const monthlyCounts = Array.from({ length: 12 }, (_, month) => ({
    month: new Date(Date.UTC(year, month, 1)).toLocaleString("en", { month: "long", timeZone: "UTC" }),
    deployments: 0,
  }));
  const activeDates = new Set<string>();
  for (const deployment of deployments) {
    if (!deployment.createdAt) continue;
    const date = new Date(deployment.createdAt);
    if (date.getUTCFullYear() !== year) continue;
    monthlyCounts[date.getUTCMonth()].deployments += 1;
    activeDates.add(date.toISOString().slice(0, 10));
  }
  const busiest = monthlyCounts.reduce((best, item) => item.deployments > best.deployments ? item : best, monthlyCounts[0]);
  const weekdayCounts = Array.from({ length: 7 }, () => 0);
  for (const deployment of deployments) {
    if (!deployment.createdAt) continue;
    const date = new Date(deployment.createdAt);
    if (date.getUTCFullYear() === year) weekdayCounts[date.getUTCDay()] += 1;
  }
  const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const peakWeekdayIndex = weekdayCounts.indexOf(Math.max(0, ...weekdayCounts));
  const sortedDates = [...activeDates].sort();
  let longestStreak = 0;
  let currentStreak = 0;
  let previousDay = 0;
  for (const value of sortedDates) {
    const currentDay = Date.parse(value + "T00:00:00Z");
    currentStreak = previousDay && currentDay - previousDay === 86400000 ? currentStreak + 1 : 1;
    longestStreak = Math.max(longestStreak, currentStreak);
    previousDay = currentDay;
  }
  const rhythm = {
    activeDays: activeDates.size,
    activeMonths: monthlyCounts.filter((item) => item.deployments > 0).length,
    busiestMonth: busiest.deployments > 0 ? busiest.month : "",
    busiestDay: weekdayCounts[peakWeekdayIndex] > 0 ? weekdays[peakWeekdayIndex] : "",
    longestStreak,
  };

  const ready = deployments.filter((item) => item.readyState === "READY" || item.state === "READY").length;
  const failed = deployments.filter((item) => item.readyState === "ERROR" || item.state === "ERROR").length;
  const production = deployments.filter((item) => item.target === "production").length;

  return NextResponse.json({
    year,
    user: {
      name: user.name || user.preferred_username || "",
      username: user.preferred_username || "",
      avatar: user.picture || "",
    },
    totals: {
      projects: projects.length,
      deployments: deployments.length,
      production,
      ready,
      failed,
    },
    projects: projectRows,
    topProject: projectRows[0]?.name || "",
    monthlyActivity: monthlyCounts,
    rhythm,
  });
}
