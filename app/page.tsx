"use client";
import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import StoryExperience from "./components/story-experience";

type Summary = {
  year: number;
  user: { name: string; username: string; avatar: string };
  totals: { projects: number; deployments: number; production: number; ready: number; failed: number };
  projects: Array<{ name: string; framework: string; url?: string; deployments: number }>;
  topProject?: string;
  monthlyActivity: Array<{ month: string; deployments: number }>;
  rhythm: { activeDays: number; activeMonths: number; busiestMonth: string; busiestDay?: string; longestStreak?: number };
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
const number = (value: number) => new Intl.NumberFormat().format(value);
const percent = (value: number) => Math.round(value) + "%";

export default function Home() {
  const [data, setData] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [integrationRequired, setIntegrationRequired] = useState(false);
  const [view, setView] = useState<"stories" | "dashboard">("stories");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("error");
    const integrationError = params.get("integration_error");
    if (code) {
      const baseMessage = authErrors[code] || "Something went wrong. Please try again.";
      if (code === "oauth_provider") {
        const details = [params.get("provider_error"), params.get("provider_error_description")].filter(Boolean).join(" — ");
        setError(details ? baseMessage + " Provider response: " + details : baseMessage);
      } else setError(baseMessage);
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
        if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
      })
      .catch((reason) => setError(reason.message))
      .finally(() => setLoading(false));
  }, []);

  const login = () => { window.location.href = "/api/auth/login"; };
  const connectIntegration = () => { window.location.href = "/api/integrations/vercel/install"; };
  const year = data?.year || new Date().getFullYear();
  const successRate = data && data.totals.deployments ? data.totals.ready / Math.max(1, data.totals.ready + data.totals.failed) * 100 : 0;
  const productionShare = data && data.totals.deployments ? data.totals.production / data.totals.deployments * 100 : 0;
  const frameworks = useMemo(() => {
    if (!data) return [];
    const counts = new Map<string, number>();
    data.projects.forEach((project) => {
      const name = project.framework || "Other";
      counts.set(name, (counts.get(name) || 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  }, [data]);

  if (loading && !data) {
    return (
      <main className="shell loading-shell" aria-live="polite" aria-busy="true">
        <nav className="nav">
          <a className="brand" href="/">vercel<span>wrapped</span><i>®</i></a>
          <span className="navnote">YOUR YEAR, DEPLOYED.</span>
        </nav>
        <section className="loading-screen">
          <span className="eyebrow"><b /> CONNECTING TO VERCEL</span>
          <div className="loading-orbit"><span>V</span></div>
          <h1>Preparing your<br /><em>year in review.</em></h1>
          <p className="lead">Checking your Vercel account and loading your Wrapped experience.</p>
          <div className="loading-track"><span /></div>
          <small>THIS CAN TAKE A FEW SECONDS</small>
        </section>
      </main>
    );
  }

  return (
    <main className="shell">
      <nav className="nav">
        <a className="brand" href="/">vercel<span>wrapped</span><i>®</i></a>
        <span className="navnote">YOUR YEAR, DEPLOYED.</span>
      </nav>
      {!data ? (
        <section className="hero">
          <div className="eyebrow"><b /> THE DEVELOPER RECAP YOU DIDN'T KNOW YOU NEEDED</div>
          {integrationRequired ? <>
            <h1>One last<br /><em>connection.</em></h1>
            <p className="lead">Connect your Vercel account and approve the read-only Wrapped integration in one guided setup. Your projects and deployment history stay under your control.</p>
            <div className="actions"><button onClick={connectIntegration} className="primary">Continue setup <span>↗</span></button><span className="secure">↳ Read-only access · You can revoke access at any time</span></div>
          </> : <>
            <h1>Your year<br />in <em>deployments.</em></h1>
            <p className="lead">A personal highlight reel of everything you shipped on Vercel. Projects, deployments, momentum — all in one place.</p>
            <div className="actions"><button onClick={login} className="primary">Connect Vercel <span>↗</span></button><span className="secure">↳ Account sign-in + read-only integration</span></div>
          </>}
          {error && <p className="error" role="alert">{error}</p>}
          {loading && <p className="loading-note">Preparing your recap…</p>}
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
        view === "stories" ? <StoryExperience data={data} onClose={() => setView("dashboard")} /> : <section className="dashboard">
          <div className="experience-toolbar"><div><span>YOUR VERCEL RECAP</span><p>You are viewing the detailed dashboard.</p></div><button className="story-launch" onClick={() => setView("stories")}>Back to stories <span>↗</span></button></div>
          <div className="eyebrow"><b /> YOUR VERCEL WRAPPED · {year}</div>
          <div className="profile">
            {data.user.avatar && <img src={data.user.avatar} alt="" />}
            <div className="profile-copy"><span>BUILT BY</span><h2>{data.user.name || data.user.username}</h2><small>@{data.user.username}</small></div>
            <button className="logout" onClick={() => fetch("/api/auth/logout", { method: "POST" }).then(() => location.reload())}>Sign out ↗</button>
          </div>

          <div className="wrapped-cover">
            <div className="cover-copy"><span className="cover-kicker">THE YEAR IN REVIEW · {year}</span><h1>You made<br />things <em>ship.</em></h1><p>Connect your Vercel account, approve the read-only integration, and get your projects and deployment story in one place.</p></div>
            <div className="cover-orbit" aria-hidden="true"><span>V</span><i /><b /></div>
            <div className="cover-index"><span>VERCEL WRAPPED</span><span>01 — {String(year).slice(-2)}</span></div>
          </div>

          <div className="section-heading"><div><span>01 / THE BIG PICTURE</span><h2>Your year in numbers.</h2></div><p>Every project. Every push. One recap.</p></div>
          <div className="stats">
            <article className="stat-card stat-lime"><small>TOTAL DEPLOYMENTS</small><strong>{number(data.totals.deployments)}</strong><span className="stat-note">Your work, out in the world ↗</span><span className="card-mark">01</span></article>
            <article className="stat-card stat-violet"><small>PROJECTS BUILT</small><strong>{number(data.totals.projects)}</strong><span className="stat-note">Ideas turned into products</span><span className="card-mark">02</span></article>
            <article className="stat-card stat-blue"><small>PRODUCTION SHIPS</small><strong>{number(data.totals.production)}</strong><span className="stat-note">Deployments sent live</span><span className="card-mark">03</span></article>
            <article className="stat-card stat-dark"><small>SUCCESSFUL BUILDS</small><strong>{number(data.totals.ready)}</strong><span className="stat-note">Green lights along the way</span><span className="card-mark">04</span></article>
          </div>

          <div className="section-heading"><div><span>02 / YOUR SIGNATURE</span><h2>What defined your year.</h2></div></div>
          <div className="highlight-grid">
            <article className="highlight-card top-project">
              <div className="card-topline"><small>MOST ACTIVE PROJECT</small><span>✳</span></div>
              <div><span className="mini-label">YOUR TOP PROJECT</span><h3>{data.topProject || "A new beginning"}</h3><p>{data.projects[0]?.deployments || 0} deployments recorded for your most active project.</p></div>
              <div className="highlight-footer"><span>PROJECT SPOTLIGHT</span><span>↗</span></div>
            </article>
            <article className="highlight-card reliability">
              <div className="card-topline"><small>BUILD RELIABILITY</small><span>◉</span></div>
              <div className="ring-wrap"><div className="progress-ring" style={{ "--progress": successRate + "%" } as CSSProperties}><strong>{percent(successRate)}</strong></div><div><h3>{number(data.totals.failed)} failed builds</h3><p>{number(data.totals.ready)} successful deployments</p></div></div>
              <div className="highlight-footer"><span>SUCCESS RATE</span><span>{percent(successRate)}</span></div>
            </article>
            <article className="highlight-card production-card">
              <div className="card-topline"><small>LIVE ON THE INTERNET</small><span>↗</span></div>
              <strong className="big-percent">{percent(productionShare)}</strong><p>of your deployments were production releases.</p>
              <div className="meter"><span style={{ width: Math.min(100, productionShare) + "%" }} /></div>
              <div className="highlight-footer"><span>PRODUCTION SHARE</span><span>{number(data.totals.production)} SHIPS</span></div>
            </article>
            <article className="highlight-card stack-card">
              <div className="card-topline"><small>YOUR BUILDING TOOLKIT</small><span>⌘</span></div>
              <h3>Your stack, in the mix.</h3>
              {frameworks.length ? <div className="framework-list">{frameworks.map(([name, count]) => <div className="framework-row" key={name}><span>{name}</span><b>{count} {count === 1 ? "project" : "projects"}</b></div>)}</div> : <p>Framework details will appear when Vercel provides them for your projects.</p>}
              <div className="highlight-footer"><span>FRAMEWORKS DETECTED</span><span>{frameworks.length}</span></div>
            </article>
          </div>


          <div className="section-heading"><div><span>03 / YOUR SHIPPING RHYTHM</span><h2>When you made things happen.</h2></div><p>A month-by-month view of your Vercel activity.</p></div>
          <article className="rhythm-card">
            <div className="rhythm-summary">
              <div><small>BUSIEST MONTH</small><strong>{data.rhythm.busiestMonth || "—"}</strong></div>
              <div><small>ACTIVE DAYS</small><strong>{number(data.rhythm.activeDays)}</strong></div>
              <div><small>ACTIVE MONTHS</small><strong>{number(data.rhythm.activeMonths)}<i> / 12</i></strong></div>
            </div>
            <div className="activity-chart" role="img" aria-label={data.monthlyActivity.map((item) => item.month + ": " + item.deployments + " deployments").join(", ")}>
              {data.monthlyActivity.map((item) => <div className="activity-month" key={item.month} title={item.month + ": " + item.deployments + " deployments"}>
                <div className="activity-track"><span style={{ height: Math.max(4, item.deployments / Math.max(1, ...data.monthlyActivity.map((entry) => entry.deployments)) * 100) + "%" }} /></div>
                <small>{item.month.slice(0, 3)}</small>
                <b>{item.deployments}</b>
              </div>)}
            </div>
            <p className="rhythm-footnote">Based on deployment creation dates returned by Vercel for {year}. Months with no deployments remain visible.</p>
          </article>

          <div className="section-heading projects-heading"><div><span>04 / THE LINEUP</span><h2>Projects you put in motion.</h2></div><span className="project-count">{data.projects.length} TOTAL</span></div>
          <div className="project-grid">
            {data.projects.map((project, index) => <article className="project-card" key={project.name}>
              <div className="project-card-top"><span className="project-number">{String(index + 1).padStart(2, "0")}</span><span className="project-symbol">{index % 3 === 0 ? "✳" : index % 3 === 1 ? "◈" : "⌘"}</span></div>
              <h3>{project.name}</h3>
              <div className="project-meta"><span>{project.framework || "Framework not specified"}</span><b>{number(project.deployments)} deploys</b></div>
              {project.url && <a className="project-link" href={project.url} target="_blank" rel="noreferrer">VISIT PROJECT <span>↗</span></a>}
            </article>)}
            {!data.projects.length && <article className="project-card empty-project"><h3>No projects found yet</h3><p>Create a project in Vercel and refresh your Wrapped.</p></article>}
          </div>

          <div className="closing-card"><span>THAT'S A WRAP.</span><h2>Keep building.<br /><em>The next chapter is yours.</em></h2><button onClick={() => window.print()}>Save your Wrapped ↗</button></div>
          <p className="foot">Made for the people who ship. <button onClick={() => window.print()}>Print recap ↗</button></p>
        </section>
      )}
      <footer><span>VERCEL WRAPPED</span><span>INDEPENDENT COMMUNITY PROJECT · NOT AFFILIATED WITH VERCEL</span><a className="footer-create-link" href="/">Create your own Vercel Wrapped ↗</a></footer>
    </main>
  );
}
