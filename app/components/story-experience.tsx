"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Summary = {
  year: number;
  user: { name: string; username: string; avatar: string };
  totals: { projects: number; deployments: number; production: number; ready: number; failed: number };
  projects: Array<{ name: string; framework: string; url?: string; deployments: number }>;
  topProject?: string;
  monthlyActivity: Array<{ month: string; deployments: number }>;
  rhythm: { activeDays: number; activeMonths: number; busiestMonth: string };
};
type Props = { data: Summary; onClose: () => void };
type Layout = "story" | "square" | "landscape" | "print";
type Theme = "lime" | "violet" | "blue" | "sunset" | "mono";
type Slide = { kicker: string; eyebrow: string; title: string; metric: string; description: string; footer: string };

const fmt = (n: number) => new Intl.NumberFormat().format(n);
const escapeXml = (value: string) => value.replace(/[<>&'"]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[char] || char));

export default function StoryExperience({ data, onClose }: Props) {
  const [index, setIndex] = useState(0);
  const [layout, setLayout] = useState<Layout>("story");
  const [theme, setTheme] = useState<Theme>("lime");
  const touchStart = useRef<number | null>(null);
  const slides = useMemo<Slide[]>(() => {
    const busiest = data.monthlyActivity.reduce((best, item) => item.deployments > best.deployments ? item : best, data.monthlyActivity[0] || { month: "—", deployments: 0 });
    const top = data.projects[0];
    const topFramework = data.projects.reduce((map, project) => {
      const name = project.framework || "Other";
      map.set(name, (map.get(name) || 0) + 1);
      return map;
    }, new Map<string, number>());
    const stack = [...topFramework.entries()].sort((a, b) => b[1] - a[1])[0];
    const success = data.totals.deployments ? Math.round(data.totals.ready / data.totals.deployments * 100) : 0;
    return [
      { kicker: "VERCEL WRAPPED", eyebrow: "YOUR YEAR IN REVIEW", title: "You made things <em>ship.</em>", metric: String(data.year), description: "A year of ideas becoming projects, projects becoming deployments, and work making its way into the world.", footer: "THE YEAR, DEPLOYED" },
      { kicker: "01 / THE BIG NUMBER", eyebrow: "TOTAL DEPLOYMENTS", title: "You kept <em>shipping.</em>", metric: fmt(data.totals.deployments), description: "Every deployment recorded by Vercel in your connected account this year.", footer: "EVERY SHIP COUNTS" },
      { kicker: "02 / THE BUILDER", eyebrow: "YOUR PROJECTS", title: "Ideas turned into <em>products.</em>", metric: fmt(data.totals.projects), description: "Projects in your Vercel workspace. Each one is another thing brought to life.", footer: "YOUR BUILDING GROUND" },
      { kicker: "03 / THE LAUNCHPAD", eyebrow: "PRODUCTION RELEASES", title: "Out of preview. <em>Into the world.</em>", metric: fmt(data.totals.production), description: "Production-targeted deployments from the activity Vercel returned for your account.", footer: "LIVE ON THE INTERNET" },
      { kicker: "04 / THE GREEN LIGHT", eyebrow: "BUILD RELIABILITY", title: "A lot went <em>right.</em>", metric: success + "%", description: fmt(data.totals.ready) + " successful deployments and " + fmt(data.totals.failed) + " failed deployments in the returned activity.", footer: "SUCCESSFUL DEPLOYMENTS" },
      { kicker: "05 / THE SPOTLIGHT", eyebrow: "MOST ACTIVE PROJECT", title: top?.name || "Your next project", metric: fmt(top?.deployments || 0), description: top ? "Your most active project by deployment count. " + (top.framework || "Framework not specified") + " · " + fmt(top.deployments) + " deployments." : "Your project spotlight will appear when Vercel has project activity to show.", footer: "PROJECT SPOTLIGHT" },
      { kicker: "06 / YOUR TOOLKIT", eyebrow: "MOST COMMON FRAMEWORK", title: stack?.[0] || "Your stack, your way", metric: stack ? fmt(stack[1]) : fmt(data.projects.length), description: stack ? "The most common framework across your " + fmt(data.projects.length) + " projects." : "Framework information was not available for this account.", footer: "FRAMEWORKS DETECTED" },
      { kicker: "07 / YOUR RHYTHM", eyebrow: "BUSIEST MONTH", title: busiest.deployments ? busiest.month + " was your <em>momentum month.</em>" : "Your rhythm is <em>taking shape.</em>", metric: fmt(busiest.deployments), description: fmt(data.rhythm.activeDays) + " active days across " + fmt(data.rhythm.activeMonths) + " active months this year.", footer: "DEPLOYMENT ACTIVITY" },
      { kicker: "08 / THE FINALE", eyebrow: "THAT'S A WRAP", title: "Keep building. <em>Keep shipping.</em>", metric: fmt(data.totals.deployments), description: "Your " + data.year + " on Vercel, in one recap. Here's to whatever you make next.", footer: "MADE FOR THE PEOPLE WHO SHIP" },
    ];
  }, [data]);
  const slide = slides[index];
  const next = useCallback(() => setIndex((value) => Math.min(slides.length - 1, value + 1)), [slides.length]);
  const previous = useCallback(() => setIndex((value) => Math.max(0, value - 1)), []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight" || event.key === " ") { event.preventDefault(); next(); }
      if (event.key === "ArrowLeft") { event.preventDefault(); previous(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, previous, onClose]);

  const downloadCard = (targetIndex: number) => {
    const item = slides[targetIndex];
    const dims = layout === "square" ? [1080, 1080] : layout === "landscape" ? [1600, 900] : layout === "print" ? [1240, 1754] : [1080, 1920];
    const [width, height] = dims;
    const colors: Record<Theme, { bg: string; accent: string; muted: string }> = {
      lime: { bg: "#10150f", accent: "#c5f467", muted: "#aab49e" },
      violet: { bg: "#171321", accent: "#b8a2ff", muted: "#b9b0cc" },
      blue: { bg: "#101923", accent: "#8ecbff", muted: "#a9bdcc" },
      sunset: { bg: "#211611", accent: "#ffad83", muted: "#cbb2a6" },
      mono: { bg: "#111318", accent: "#f1f2f4", muted: "#a6aab2" },
    };
    const c = colors[theme];
    const title = item.title.replace(/<\/?em>/g, "");
    const titleLines = title.length > 26 ? [title.slice(0, 26), title.slice(26, 52)] : [title];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><radialGradient id="glow"><stop stop-color="${c.accent}" stop-opacity=".22"/><stop offset="1" stop-color="${c.bg}" stop-opacity="0"/></radialGradient></defs><rect width="100%" height="100%" fill="${c.bg}"/><circle cx="${width*.82}" cy="${height*.25}" r="${Math.min(width,height)*.48}" fill="url(#glow)"/><circle cx="${width*.82}" cy="${height*.25}" r="${Math.min(width,height)*.34}" fill="none" stroke="${c.accent}" stroke-opacity=".25" stroke-width="2"/><text x="${width*.09}" y="${height*.09}" fill="${c.accent}" font-family="Arial,sans-serif" font-size="${Math.round(width*.018)}" letter-spacing="4">${escapeXml(item.kicker)}</text><text x="${width*.09}" y="${height*.43}" fill="${c.muted}" font-family="Arial,sans-serif" font-size="${Math.round(width*.022)}" letter-spacing="3">${escapeXml(item.eyebrow)}</text><text x="${width*.09}" y="${height*.53}" fill="#ffffff" font-family="Arial,sans-serif" font-size="${Math.round(width*.062)}" font-weight="700">${escapeXml(titleLines[0])}</text>${titleLines[1] ? `<text x="${width*.09}" y="${height*.60}" fill="${c.accent}" font-family="Arial,sans-serif" font-size="${Math.round(width*.062)}" font-weight="700">${escapeXml(titleLines[1])}</text>` : ""}<text x="${width*.09}" y="${height*.73}" fill="${c.accent}" font-family="Arial,sans-serif" font-size="${Math.round(width*.13)}" font-weight="700">${escapeXml(item.metric)}</text><foreignObject x="${width*.09}" y="${height*.79}" width="${width*.78}" height="${height*.12}"><div xmlns="http://www.w3.org/1999/xhtml" style="font: ${Math.round(width*.021)}px Arial,sans-serif;line-height:1.55;color:${c.muted}">${escapeXml(item.description)}</div></foreignObject><text x="${width*.09}" y="${height*.95}" fill="${c.muted}" font-family="Arial,sans-serif" font-size="${Math.round(width*.015)}" letter-spacing="3">VERCEL WRAPPED · ${data.year}</text><text x="${width*.91}" y="${height*.95}" text-anchor="end" fill="${c.accent}" font-family="Arial,sans-serif" font-size="${Math.round(width*.015)}">${String(targetIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}</text></svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `vercel-wrapped-${data.year}-${layout}-${String(targetIndex + 1).padStart(2, "0")}.svg`;
    document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  };

  const downloadRecap = () => {
    const dims = layout === "square" ? [1080, 1080] : layout === "landscape" ? [1600, 900] : layout === "print" ? [1240, 1754] : [1080, 1920];
    const width = dims[0], height = dims[1];
    const palettes: Record<Theme, { bg: string; panel: string; accent: string; muted: string }> = {
      lime: { bg: "#10150f", panel: "#1b2418", accent: "#c5f467", muted: "#aab49e" },
      violet: { bg: "#171321", panel: "#252035", accent: "#b8a2ff", muted: "#b9b0cc" },
      blue: { bg: "#101923", panel: "#1c2a37", accent: "#8ecbff", muted: "#a9bdcc" },
      sunset: { bg: "#211611", panel: "#302019", accent: "#ffad83", muted: "#cbb2a6" },
      mono: { bg: "#111318", panel: "#22252c", accent: "#f1f2f4", muted: "#a6aab2" }
    };
    const c = palettes[theme];
    const fs = (n: number) => Math.round(n * width / 1080);
    const topProjects = data.projects.slice(0, layout === "landscape" ? 3 : 4).map((project, i) => {
      const y = height * .555 + i * fs(42);
      return '<text x="' + (width * .09) + '" y="' + y + '" fill="#ffffff" font-family="Arial" font-size="' + fs(22) + '">' + escapeXml(project.name.slice(0, 30)) + '</text><text x="' + (width * .91) + '" y="' + y + '" text-anchor="end" fill="' + c.accent + '" font-family="Arial" font-size="' + fs(19) + '">' + fmt(project.deployments) + ' deploys</text>';
    }).join("");
    const maxMonth = Math.max(1, ...data.monthlyActivity.map((m) => m.deployments));
    const bars = data.monthlyActivity.map((month, i) => {
      const x = width * .09 + i * width * .069;
      const barHeight = Math.max(fs(3), height * .065 * month.deployments / maxMonth);
      const y = height * .82 - barHeight;
      return '<rect x="' + x + '" y="' + y + '" width="' + (width * .035) + '" height="' + barHeight + '" rx="' + fs(4) + '" fill="' + c.accent + '"/><text x="' + (x + width * .0175) + '" y="' + (height * .835) + '" text-anchor="middle" fill="' + c.muted + '" font-family="Arial" font-size="' + fs(12) + '">' + escapeXml(month.month.slice(0,3)) + '</text>';
    }).join("");
    const success = data.totals.deployments ? Math.round(data.totals.ready / data.totals.deployments * 100) : 0;
    const title = escapeXml(data.user.name || data.user.username || "Your year in deployments");
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '"><rect width="100%" height="100%" fill="' + c.bg + '"/><circle cx="' + (width*.84) + '" cy="' + (height*.14) + '" r="' + (Math.min(width,height)*.28) + '" fill="' + c.accent + '" opacity=".07"/><text x="' + (width*.09) + '" y="' + (height*.075) + '" fill="' + c.accent + '" font-family="Arial" font-size="' + fs(19) + '" letter-spacing="4">VERCEL WRAPPED · ' + data.year + '</text><text x="' + (width*.09) + '" y="' + (height*.145) + '" fill="#ffffff" font-family="Arial" font-size="' + fs(46) + '" font-weight="700">' + title + '</text><text x="' + (width*.09) + '" y="' + (height*.18) + '" fill="' + c.muted + '" font-family="Arial" font-size="' + fs(18) + '">@' + escapeXml(data.user.username) + ' · YOUR YEAR, DEPLOYED</text><rect x="' + (width*.07) + '" y="' + (height*.22) + '" width="' + (width*.86) + '" height="' + (height*.205) + '" rx="' + fs(18) + '" fill="' + c.panel + '"/><text x="' + (width*.11) + '" y="' + (height*.27) + '" fill="' + c.muted + '" font-family="Arial" font-size="' + fs(17) + '">TOTAL DEPLOYMENTS</text><text x="' + (width*.11) + '" y="' + (height*.36) + '" fill="' + c.accent + '" font-family="Arial" font-size="' + fs(58) + '" font-weight="700">' + fmt(data.totals.deployments) + '</text><text x="' + (width*.52) + '" y="' + (height*.27) + '" fill="' + c.muted + '" font-family="Arial" font-size="' + fs(17) + '">PROJECTS BUILT</text><text x="' + (width*.52) + '" y="' + (height*.36) + '" fill="#ffffff" font-family="Arial" font-size="' + fs(58) + '" font-weight="700">' + fmt(data.totals.projects) + '</text><text x="' + (width*.11) + '" y="' + (height*.405) + '" fill="' + c.muted + '" font-family="Arial" font-size="' + fs(15) + '">PRODUCTION ' + fmt(data.totals.production) + ' · SUCCESSFUL ' + fmt(data.totals.ready) + ' · FAILED ' + fmt(data.totals.failed) + ' · SUCCESS RATE ' + success + '%</text><text x="' + (width*.09) + '" y="' + (height*.49) + '" fill="' + c.accent + '" font-family="Arial" font-size="' + fs(17) + '" letter-spacing="3">PROJECT SPOTLIGHT</text>' + topProjects + '<text x="' + (width*.09) + '" y="' + (height*.74) + '" fill="' + c.accent + '" font-family="Arial" font-size="' + fs(17) + '" letter-spacing="3">YOUR DEPLOYMENT RHYTHM</text>' + bars + '<text x="' + (width*.09) + '" y="' + (height*.89) + '" fill="' + c.muted + '" font-family="Arial" font-size="' + fs(17) + '">BUSIEST MONTH: ' + escapeXml(data.rhythm.busiestMonth || "—") + ' · ACTIVE DAYS: ' + fmt(data.rhythm.activeDays) + ' · ACTIVE MONTHS: ' + fmt(data.rhythm.activeMonths) + '</text><text x="' + (width*.09) + '" y="' + (height*.95) + '" fill="' + c.accent + '" font-family="Arial" font-size="' + fs(16) + '" letter-spacing="3">MADE FOR THE PEOPLE WHO SHIP</text></svg>';
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "vercel-wrapped-" + data.year + "-full-recap-" + layout + ".svg";
    document.body.appendChild(link); link.click(); link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const downloadAll = () => slides.forEach((_, slideIndex) => window.setTimeout(() => downloadCard(slideIndex), slideIndex * 180));
  const layoutLabel: Record<Layout, string> = { story: "Story · 9:16", square: "Square · 1:1", landscape: "Landscape · 16:9", print: "Print · A4" };

  return <div className="story-overlay" role="dialog" aria-modal="true" aria-label="Vercel Wrapped story and layout studio">
    <div className="story-main">
      <div className="story-topbar"><span>VERCEL WRAPPED / {data.year}</span><button className="story-close" onClick={onClose}>Open dashboard ↗</button></div>
      <div className="story-stage" data-layout={layout} onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => { if (touchStart.current === null) return; const delta = event.changedTouches[0].clientX - touchStart.current; if (Math.abs(delta) > 45) delta < 0 ? next() : previous(); touchStart.current = null; }}>
        <div className={`story-art theme-${theme}`}>
          <div className="story-kicker">{slide.kicker}</div>
          <div className="story-copy"><small>{slide.eyebrow}</small><h2>{slide.title.split(/(<em>.*?<\/em>)/g).map((part, partIndex) => part.startsWith("<em>") ? <em key={partIndex}>{part.slice(4, -5)}</em> : part)}</h2><div className="story-metric">{slide.metric}</div><p>{slide.description}</p></div>
          <div className="story-footer"><span>VERCEL WRAPPED · {data.year}</span><span>{String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span></div>
        </div>
      </div>
      <div className="story-nav"><button onClick={previous} disabled={index === 0}>← Back</button><div className="story-progress" aria-label={`Story ${index + 1} of ${slides.length}`}>{slides.map((_, i) => <span key={i} className={i === index ? "active" : i < index ? "done" : ""} />)}</div><button onClick={next} disabled={index === slides.length - 1}>Next →</button></div>
    </div>
    <aside className="story-studio">
      <div><span className="story-kicker">MAKE IT YOURS</span><h3>Layout studio</h3></div>
      <p>Change the canvas without changing your Vercel statistics. Your recap card combines your real totals, projects and activity. Export that complete recap or individual story slides.</p>
      <div className="studio-field"><label>EXPORT FORMAT</label><div className="studio-options">{(Object.keys(layoutLabel) as Layout[]).map((key) => <button key={key} className={layout === key ? "selected" : ""} onClick={() => setLayout(key)}>{layoutLabel[key]}</button>)}</div></div>
      <div className="studio-field"><label>VISUAL THEME</label><div className="theme-options">{(["lime","violet","blue","sunset","mono"] as Theme[]).map((key) => <button key={key} aria-label={key + " theme"} title={key} className={`${key} ${theme === key ? "selected" : ""}`} onClick={() => setTheme(key)} />)}</div></div>
      <div className="studio-field"><label>DOWNLOAD</label><div className="studio-actions"><button className="studio-primary" onClick={downloadRecap}>Download full recap ↓</button><button onClick={() => downloadCard(index)}>Download this story card ↓</button></div><button className="studio-bulk" onClick={downloadAll}>Download all story slides ↓</button></div>
      <div className="studio-field"><label>STORY NAVIGATION</label><div className="studio-options"><button onClick={() => setIndex(0)}>Start from beginning</button><button onClick={() => setIndex(slides.length - 1)}>Jump to finale</button></div></div>
      <div className="studio-note">Use ← and → on your keyboard, swipe on touch screens, or use the navigation controls. Exports are vector SVG files and remain sharp at any size.</div>
    </aside>
  </div>;
}
