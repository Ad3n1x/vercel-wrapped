"use client";
import { useEffect, useState } from "react";
type Summary = {
  year: number;
  user: { name: string; username: string; avatar: string };
  totals: { projects: number; deployments: number; production: number; ready: number; failed: number };
  projects: Array<{ name: string; framework: string; url?: string; deployments: number }>;
  topProject?: string;
};

const authErrors: Record<string, string> = {
  oauth_config: "Sign-in is not configured yet. The site owner needs to add the Vercel App credentials.",
  oauth_provider: "Vercel rejected the sign-in request. The diagnostic details are shown below.",
  oauth_denied: "Vercel sign-in was cancelled. You can try again whenever you're ready.",
  oauth_invalid: "The sign-in request could not be verified. Please start again.",
  oauth_exchange: "Vercel could not complete sign-in. Please try again.",
  oauth_validation: "Vercel identity validation failed. Please try again.",
};

const integrationErrors: Record<string, string> = {
  configuration: "Marketplace Integration credentials are missing. Check the Vercel project environment variables.",
  state: "The installation request could not be verified. Start the connection again.",
  exchange: "Vercel could not complete the Integration installation. Try again.",
  cancelled: "The Integration installation was cancelled.",
};

export default function Home() {
  const [data, setData] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [integrationRequired, setIntegrationRequired] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("error");
    const integrationError = params.get("integration_error");
    if (code) {
      const baseMessage = authErrors[code] || "Something went wrong. Please try again.";
      if (code === "oauth_provider") {
        const providerCode = params.get("provider_error");
        const providerDescription = params.get("provider_error_description");
        const details = [providerCode, providerDescription].filter(Boolean).join(" — ");
        setError(details ? baseMessage + " Provider response: " + details : baseMessage);
      } else {
        setError(baseMessage);
      }
    } else if (integrationError) {
      setError(integrationErrors[integrationError] || "The Vercel Integration could not be connected.");
    }

    fetch("/api/wrapped")
      .then(async (response) => {
        const json = await response.json().catch(() => ({}));
        if (response.status === 401) return;
        if (response.status === 403 && json.integrationRequired) {
          setIntegrationRequired(true);
          setError("");
          return;
        }
        if (!response.ok) throw new Error(json.error || "Could not load your Wrapped.");
        setData(json);
        setIntegrationRequired(false);
        setError("");
        if (window.location.search) {
          window.history.replaceState(null, "", window.location.pathname);
        }
      })
      .catch((reason) => setError(reason.message))
      .finally(() => setLoading(false));
  }, []);

  const login = () => { window.location.href = "/api/auth/login"; };
  const connectIntegration = () => { window.location.href = "/api/integrations/vercel/install"; };
  const year = data?.year || new Date().getFullYear();

  return (
    <main className="shell">
      <nav className="nav">
        <a className="brand" href="/">vercel<span>wrapped</span><i>®</i></a>
        <span className="navnote">YOUR YEAR, DEPLOYED.</span>
      </nav>

      {!data ? (
        <section className="hero">
          <div className="eyebrow"><b /> THE DEVELOPER RECAP YOU DIDN'T KNOW YOU NEEDED</div>
          {integrationRequired ? (
            <>
              <h1>One last<br /><em>connection.</em></h1>
              <p className="lead">Your Vercel identity is connected. Install Vercel Wrapped to grant read-only access to your projects and deployment history.</p>
              <div className="actions">
                <button onClick={connectIntegration} className="primary">Connect Vercel Wrapped <span>↗</span></button>
                <span className="secure">↳ Read-only access · You can revoke access at any time</span>
              </div>
            </>
          ) : (
            <>
              <h1>Your year<br />in <em>deployments.</em></h1>
              <p className="lead">A personal highlight reel of everything you shipped on Vercel. Projects, deployments, momentum — all in one place.</p>
              <div className="actions">
                <button onClick={login} className="primary">Continue with Vercel <span>↗</span></button>
                <span className="secure">↳ Secure Vercel sign-in · Read-only access</span>
              </div>
            </>
          )}
          {error && <p className="error" role="alert">{error}</p>}
          <div className="preview">
            <div className="previewtop"><span>YOUR RECAP PREVIEW</span><span>{year} / EDITION 01</span></div>
            <div className="previewgrid">
              <div><small>DEPLOYMENTS</small><strong>∞</strong><label>Every ship counts.</label></div>
              <div><small>PROJECTS</small><strong>✳</strong><label>Your work, in orbit.</label></div>
              <div><small>BUILD MOMENTS</small><strong>↗</strong><label>The year in motion.</label></div>
            </div>
          </div>
        </section>
      ) : (
        <section className="dashboard">
          <div className="eyebrow"><b /> YOUR VERCEL WRAPPED · {year}</div>
          <div className="profile">
            {data.user.avatar && <img src={data.user.avatar} alt="" />}
            <div><span>BUILT BY</span><h2>{data.user.name || data.user.username}</h2><small>@{data.user.username}</small></div>
            <button className="logout" onClick={() => fetch("/api/auth/logout", { method: "POST" }).then(() => location.reload())}>Sign out ↗</button>
          </div>
          <h1>Your year,<br /><em>shipped.</em></h1>
          <div className="stats">
            <article><small>PROJECTS</small><strong>{data.totals.projects}</strong></article>
            <article><small>DEPLOYMENTS</small><strong>{data.totals.deployments}</strong></article>
            <article><small>PRODUCTION SHIPS</small><strong>{data.totals.production}</strong></article>
            <article><small>SUCCESSFUL BUILDS</small><strong>{data.totals.ready}</strong></article>
          </div>
          <div className="split">
            <article className="panel"><small>YOUR TOP PROJECT</small><h3>{data.topProject || "Getting started"}</h3><p>Most active project by deployment volume.</p></article>
            <article className="panel"><small>BUILD HEALTH</small><h3>{data.totals.failed} failed builds</h3><p>{data.totals.ready} successful deployments recorded.</p></article>
          </div>
          <div className="panel projectpanel">
            <small>YOUR PROJECTS</small>
            {data.projects.map((project) => (
              <div className="project" key={project.name}>
                <div><b>{project.name}</b><span>{project.framework || "Project"}</span></div>
                <strong>{project.deployments} deploys</strong>
              </div>
            ))}
          </div>
          <p className="foot">Made for the people who ship. <button onClick={() => window.print()}>Save recap ↗</button></p>
        </section>
      )}
      <footer><span>VERCEL WRAPPED</span><span>INDEPENDENT COMMUNITY PROJECT · NOT AFFILIATED WITH VERCEL</span></footer>
    </main>
  );
}
