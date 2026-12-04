import { NextRequest, NextResponse } from "next/server";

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

export async function GET(request: NextRequest) {
  const token = request.cookies.get("vw_access_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Sign in to view your Wrapped." }, { status: 401 });
  }

  const base = "https://api.vercel.com";
  const userResult = await getJson(`${base}/login/oauth/userinfo`, token, "POST");
  if (!userResult.response.ok) {
    return NextResponse.json(
      { error: "Your Vercel session expired or account access was not granted. Sign in again." },
      { status: 401 },
    );
  }

  const user = userResult.data as {
    name?: string; preferred_username?: string; picture?: string; email?: string;
  };

  const year = new Date().getUTCFullYear();
  const since = Date.UTC(year, 0, 1);
  const projectsResult = await getJson(`${base}/v9/projects?limit=100`, token);
  if (!projectsResult.response.ok) {
    return NextResponse.json({
      error: "Vercel identity is connected, but project access is not enabled for this app. Enable read-only Projects and Deployments permissions in the Vercel App settings, then reconnect.",
    }, { status: 403 });
  }

  const projects = Array.isArray(projectsResult.data.projects) ? projectsResult.data.projects : [];
  const deployments: VercelDeployment[] = [];
  let until: number | undefined;
  for (let page = 0; page < 20; page++) {
    const params = new URLSearchParams({ limit: "100", since: String(since) });
    if (until) params.set("until", String(until));
    const result = await getJson(`${base}/v6/deployments?${params.toString()}`, token);
    if (!result.response.ok) {
      return NextResponse.json({
        error: "Vercel sign-in worked, but deployment access was not granted. Enable read-only Deployments permission in your Vercel App settings.",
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
  });
}
