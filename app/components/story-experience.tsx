"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Summary = {
  year: number;
  user: { name: string; username: string; avatar: string };
  totals: { projects: number; deployments: number; production: number; ready: number; failed: number };
  projects: Array<{ name: string; framework: string; url?: string; deployments: number }>;
  topProject?: string;
  monthlyActivity: Array<{ month: string; deployments: number }>;
  rhythm: { activeDays: number; activeMonths: number; busiestMonth: string; busiestDay?: string; longestStreak?: number };
};
type Props = { data: Summary; onClose: () => void };
type Layout = "story" | "square" | "landscape" | "portrait" | "classic" | "print" | "custom";
type ExportFormat = "png" | "jpg" | "svg";
type CardStyle = "og" | "bento" | "headline" | "poster";
type Theme = "lime" | "violet" | "blue" | "sunset" | "mono";
type Slide = { kicker: string; eyebrow: string; title: string; metric: string; description: string; footer: string };

const fmt = (n: number) => new Intl.NumberFormat().format(n);
const escapeXml = (value: string) => value.replace(/[<>&'"]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[char] || char));

export default function StoryExperience({ data, onClose }: Props) {
  const [index, setIndex] = useState(0);
  const [layout, setLayout] = useState<Layout>("story");
  const [customWidth, setCustomWidth] = useState(1080);
  const [customHeight, setCustomHeight] = useState(1920);
  const [exportFormat, setExportFormat] = useState<ExportFormat>("png");
  const [cardStyle, setCardStyle] = useState<CardStyle>("og");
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
    const completed = data.totals.ready + data.totals.failed;
    const success = completed ? Math.round(data.totals.ready / completed * 100) : 0;
    return [
      { kicker: "VERCEL WRAPPED", eyebrow: "YOUR YEAR IN REVIEW", title: "You made things <em>ship.</em>", metric: String(data.year), description: "A year of ideas becoming projects, projects becoming deployments, and work making its way into the world.", footer: "THE YEAR, DEPLOYED" },
      { kicker: "01 / THE BIG NUMBER", eyebrow: "TOTAL DEPLOYMENTS", title: "You kept <em>shipping.</em>", metric: fmt(data.totals.deployments), description: "Every deployment recorded by Vercel in your connected account this year.", footer: "EVERY SHIP COUNTS" },
      { kicker: "02 / THE BUILDER", eyebrow: "YOUR PROJECTS", title: "Ideas turned into <em>products.</em>", metric: fmt(data.totals.projects), description: "Projects in your Vercel workspace. Each one is another thing brought to life.", footer: "YOUR BUILDING GROUND" },
      { kicker: "03 / THE LAUNCHPAD", eyebrow: "PRODUCTION RELEASES", title: "Out of preview. <em>Into the world.</em>", metric: fmt(data.totals.production), description: "Production-targeted deployments from the activity Vercel returned for your account.", footer: "LIVE ON THE INTERNET" },
      { kicker: "04 / THE GREEN LIGHT", eyebrow: "BUILD RELIABILITY", title: "A lot went <em>right.</em>", metric: success + "%", description: fmt(data.totals.ready) + " successful deployments and " + fmt(data.totals.failed) + " failed deployments in the returned activity.", footer: "SUCCESSFUL DEPLOYMENTS" },
      { kicker: "05 / THE SPOTLIGHT", eyebrow: "MOST ACTIVE PROJECT", title: top?.name || "Your next project", metric: fmt(top?.deployments || 0), description: top ? "Your most active project by deployment count. " + (top.framework || "Framework not specified") + " · " + fmt(top.deployments) + " deployments." : "Your project spotlight will appear when Vercel has project activity to show.", footer: "PROJECT SPOTLIGHT" },
      { kicker: "06 / YOUR TOOLKIT", eyebrow: "MOST COMMON FRAMEWORK", title: stack?.[0] || "Your stack, your way", metric: stack ? fmt(stack[1]) : fmt(data.projects.length), description: stack ? "The most common framework across your " + fmt(data.projects.length) + " projects." : "Framework information was not available for this account.", footer: "FRAMEWORKS DETECTED" },
      { kicker: "07 / THE STREAK", eyebrow: "YOUR LONGEST SHIPPING STREAK", title: data.rhythm.longestStreak ? "Momentum, day after <em>day.</em>" : "Every launch starts <em>somewhere.</em>", metric: fmt(data.rhythm.longestStreak || 0) + " days", description: "Your longest run of consecutive calendar days with at least one deployment this year.", footer: "CONSISTENCY IN MOTION" },
      { kicker: "08 / YOUR RHYTHM", eyebrow: "BUSIEST MONTH", title: busiest.deployments ? busiest.month + " was your <em>momentum month.</em>" : "Your rhythm is <em>taking shape.</em>", metric: fmt(busiest.deployments), description: fmt(data.rhythm.activeDays) + " active days across " + fmt(data.rhythm.activeMonths) + " active months. Your busiest weekday was " + (data.rhythm.busiestDay || "not available") + ".", footer: "DEPLOYMENT ACTIVITY" },
      { kicker: "09 / THE FINALE", eyebrow: "THAT'S A WRAP", title: "Keep building. <em>Keep shipping.</em>", metric: fmt(data.totals.deployments), description: "Your " + data.year + " on Vercel, in one recap. Here's to whatever you make next.", footer: "MADE FOR THE PEOPLE WHO SHIP" },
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

  const dimensions: Record<Exclude<Layout, "custom">, [number, number]> = {
    story: [1080, 1920], square: [1080, 1080], landscape: [1920, 1080],
    portrait: [1080, 1350], classic: [1500, 1000], print: [2480, 3508],
  };
  const [exportWidth, exportHeight] = layout === "custom" ? [customWidth, customHeight] : dimensions[layout];
  const chooseLayout = (value: Layout) => {
    setLayout(value);
    if (value !== "custom") {
      const [w, h] = dimensions[value];
      setCustomWidth(w); setCustomHeight(h);
    }
  };
  const saveArtwork = (svg: string, filename: string) => {
    const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    if (exportFormat === "svg") {
      const url = URL.createObjectURL(svgBlob);
      const link = document.createElement("a");
      link.href = url; link.download = filename + ".svg";
      document.body.appendChild(link); link.click(); link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      return;
    }
    const imageUrl = URL.createObjectURL(svgBlob);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = exportWidth; canvas.height = exportHeight;
      const context = canvas.getContext("2d");
      if (!context) { URL.revokeObjectURL(imageUrl); return; }
      if (exportFormat === "jpg") { context.fillStyle = "#10150f"; context.fillRect(0, 0, canvas.width, canvas.height); }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(imageUrl);
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url; link.download = filename + "." + exportFormat;
        document.body.appendChild(link); link.click(); link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      }, exportFormat === "jpg" ? "image/jpeg" : "image/png", .95);
    };
    image.onerror = () => URL.revokeObjectURL(imageUrl);
    image.src = imageUrl;
  };

  const downloadCard = (targetIndex: number) => {
    const item = slides[targetIndex];
    const width = exportWidth, height = exportHeight;
    const unit = Math.min(width, height);
    const margin = Math.min(width * .085, unit * .085);
    const colors: Record<Theme, { bg: string; panel: string; accent: string; muted: string }> = {
      lime: { bg: "#10150f", panel: "#1b2418", accent: "#c5f467", muted: "#aab49e" },
      violet: { bg: "#171321", panel: "#252035", accent: "#b8a2ff", muted: "#b9b0cc" },
      blue: { bg: "#101923", panel: "#1c2a37", accent: "#8ecbff", muted: "#a9bdcc" },
      sunset: { bg: "#211611", panel: "#302019", accent: "#ffad83", muted: "#cbb2a6" },
      mono: { bg: "#111318", panel: "#22252c", accent: "#f1f2f4", muted: "#a6aab2" },
    };
    const c = colors[theme];
    const title = item.title.replace(/<\/?em>/g, "");
    const maxChars = Math.max(12, Math.floor((width * .82) / (unit * .052)));
    const wrap = (value: string, limit: number) => {
      const words = value.split(/\s+/);
      const lines: string[] = [];
      let line = "";
      for (const word of words) {
        if ((line + " " + word).trim().length > limit && line) { lines.push(line); line = word; }
        else line = (line + " " + word).trim();
      }
      if (line) lines.push(line);
      return lines.slice(0, 3);
    };
    const titleLines = wrap(title, maxChars);
    const descriptionLines = wrap(item.description, cardStyle === "bento" ? 30 : Math.max(24, Math.floor((width * .82) / (unit * .018))));
    const text = (value: string, x: number, y: number, size: number, fill: string, weight = 500, anchor = "start") =>
      `<text x="${x}" y="${y}" fill="${fill}" font-family="Arial,sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${escapeXml(value)}</text>`;
    const titleMarkup = (x: number, y: number, size: number, fill = "#ffffff", lineGap = size * 1.08) =>
      titleLines.map((line, i) => text(line, x, y + i * lineGap, size, fill, 700)).join("");
    const descMarkup = (x: number, y: number, size: number) =>
      descriptionLines.map((line, i) => text(line, x, y + i * size * 1.5, size, c.muted)).join("");
    const top = text(item.kicker, margin, height * .09, unit * .018, c.accent, 700);
    const bottom = `${text("VERCEL WRAPPED · " + data.year, margin, height * .94, unit * .014, c.muted, 600)}${text(String(targetIndex + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0"), width - margin, height * .94, unit * .014, c.accent, 600, "end")}`;
    let body = "";
    if (cardStyle === "og") {
      body = `<rect x="${margin*.7}" y="${height*.2}" width="${width-margin*1.4}" height="${height*.64}" rx="${unit*.035}" fill="${c.panel}" stroke="#ffffff" stroke-opacity=".09"/>` +
        text(item.eyebrow, margin*1.25, height*.31, unit*.018, c.muted, 700) +
        titleMarkup(margin*1.25, height*.40, unit*.052, "#ffffff", unit*.061) +
        text(item.metric, margin*1.25, height*.68, unit*.13, c.accent, 800) +
        descMarkup(margin*1.25, height*.76, unit*.016);
    } else if (cardStyle === "bento") {
      body = `<rect x="${margin*.7}" y="${height*.19}" width="${width-margin*1.4}" height="${height*.65}" rx="${unit*.03}" fill="${c.panel}"/>` +
        `<rect x="${margin*.7}" y="${height*.19}" width="${(width-margin*1.4)*.58}" height="${height*.65}" rx="${unit*.03}" fill="${c.accent}" fill-opacity=".09"/>` +
        text(item.eyebrow, margin*1.2, height*.29, unit*.016, c.muted, 700) +
        titleMarkup(margin*1.2, height*.39, unit*.045, "#ffffff", unit*.052) +
        text(item.metric, margin*1.2, height*.67, unit*.12, c.accent, 800) +
        `<line x1="${width*.69}" y1="${height*.27}" x2="${width*.69}" y2="${height*.75}" stroke="#ffffff" stroke-opacity=".12"/>` +
        descMarkup(width*.73, height*.39, unit*.016);
    } else if (cardStyle === "headline") {
      body = `<circle cx="${width*.84}" cy="${height*.34}" r="${unit*.25}" fill="${c.accent}" opacity=".08"/>` +
        text(item.eyebrow, margin, height*.28, unit*.018, c.muted, 700) +
        titleMarkup(margin, height*.40, unit*.065, "#ffffff", unit*.073) +
        text(item.metric, margin, height*.70, unit*.16, c.accent, 800) +
        descMarkup(margin, height*.79, unit*.016);
    } else {
      body = `<rect x="0" y="${height*.61}" width="${width}" height="${height*.39}" fill="${c.accent}"/>` +
        `<circle cx="${width*.83}" cy="${height*.22}" r="${unit*.34}" fill="${c.accent}" opacity=".11"/>` +
        text(item.eyebrow, margin, height*.25, unit*.018, c.accent, 700) +
        titleMarkup(margin, height*.38, unit*.061, "#ffffff", unit*.068) +
        text(item.metric, margin, height*.75, unit*.15, c.bg, 800) +
        descriptionLines.map((line, i) => text(line, margin, height*.83 + i*unit*.021, unit*.016, c.bg, 600)).join("");
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${c.bg}"/><circle cx="${width*.86}" cy="${height*.13}" r="${unit*.34}" fill="${c.accent}" opacity=".055"/>${top}${body}${bottom}</svg>`;
    saveArtwork(svg, "vercel-wrapped-" + data.year + "-" + cardStyle + "-" + layout + "-" + String(targetIndex + 1).padStart(2, "0"));
  };

  const downloadRecap = () => {
    const width = exportWidth, height = exportHeight;
    const palettes: Record<Theme, { bg: string; panel: string; accent: string; muted: string }> = {
      lime: { bg: "#10150f", panel: "#1b2418", accent: "#c5f467", muted: "#aab49e" },
      violet: { bg: "#171321", panel: "#252035", accent: "#b8a2ff", muted: "#b9b0cc" },
      blue: { bg: "#101923", panel: "#1c2a37", accent: "#8ecbff", muted: "#a9bdcc" },
      sunset: { bg: "#211611", panel: "#302019", accent: "#ffad83", muted: "#cbb2a6" },
      mono: { bg: "#111318", panel: "#22252c", accent: "#f1f2f4", muted: "#a6aab2" }
    };
    const c = palettes[theme];
    const fs = (n: number) => Math.round(n * Math.min(width, height) / 1080);
    const topProjects = data.projects.slice(0, layout === "landscape" || (width / height) > 1.5 ? 3 : 4).map((project, i) => {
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
    const success = data.totals.deployments ? Math.round(data.totals.ready / Math.max(1, data.totals.ready + data.totals.failed) * 100) : 0;
    const title = escapeXml(data.user.name || data.user.username || "Your year in deployments");
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '"><rect width="100%" height="100%" fill="' + c.bg + '"/><circle cx="' + (width*.84) + '" cy="' + (height*.14) + '" r="' + (Math.min(width,height)*.28) + '" fill="' + c.accent + '" opacity=".07"/><text x="' + (width*.09) + '" y="' + (height*.075) + '" fill="' + c.accent + '" font-family="Arial" font-size="' + fs(19) + '" letter-spacing="4">VERCEL WRAPPED · ' + data.year + '</text><text x="' + (width*.09) + '" y="' + (height*.145) + '" fill="#ffffff" font-family="Arial" font-size="' + fs(46) + '" font-weight="700">' + title + '</text><text x="' + (width*.09) + '" y="' + (height*.18) + '" fill="' + c.muted + '" font-family="Arial" font-size="' + fs(18) + '">@' + escapeXml(data.user.username) + ' · YOUR YEAR, DEPLOYED</text><rect x="' + (width*.07) + '" y="' + (height*.22) + '" width="' + (width*.86) + '" height="' + (height*.205) + '" rx="' + fs(18) + '" fill="' + c.panel + '"/><text x="' + (width*.11) + '" y="' + (height*.27) + '" fill="' + c.muted + '" font-family="Arial" font-size="' + fs(17) + '">TOTAL DEPLOYMENTS</text><text x="' + (width*.11) + '" y="' + (height*.36) + '" fill="' + c.accent + '" font-family="Arial" font-size="' + fs(58) + '" font-weight="700">' + fmt(data.totals.deployments) + '</text><text x="' + (width*.52) + '" y="' + (height*.27) + '" fill="' + c.muted + '" font-family="Arial" font-size="' + fs(17) + '">PROJECTS BUILT</text><text x="' + (width*.52) + '" y="' + (height*.36) + '" fill="#ffffff" font-family="Arial" font-size="' + fs(58) + '" font-weight="700">' + fmt(data.totals.projects) + '</text><text x="' + (width*.11) + '" y="' + (height*.405) + '" fill="' + c.muted + '" font-family="Arial" font-size="' + fs(15) + '">PRODUCTION ' + fmt(data.totals.production) + ' · SUCCESSFUL ' + fmt(data.totals.ready) + ' · FAILED ' + fmt(data.totals.failed) + ' · SUCCESS RATE ' + success + '%</text><text x="' + (width*.09) + '" y="' + (height*.49) + '" fill="' + c.accent + '" font-family="Arial" font-size="' + fs(17) + '" letter-spacing="3">PROJECT SPOTLIGHT</text>' + topProjects + '<text x="' + (width*.09) + '" y="' + (height*.74) + '" fill="' + c.accent + '" font-family="Arial" font-size="' + fs(17) + '" letter-spacing="3">YOUR DEPLOYMENT RHYTHM</text>' + bars + '<text x="' + (width*.09) + '" y="' + (height*.89) + '" fill="' + c.muted + '" font-family="Arial" font-size="' + fs(17) + '">BUSIEST MONTH: ' + escapeXml(data.rhythm.busiestMonth || "—") + ' · ACTIVE DAYS: ' + fmt(data.rhythm.activeDays) + ' · ACTIVE MONTHS: ' + fmt(data.rhythm.activeMonths) + '</text><text x="' + (width*.09) + '" y="' + (height*.95) + '" fill="' + c.accent + '" font-family="Arial" font-size="' + fs(16) + '" letter-spacing="3">MADE FOR THE PEOPLE WHO SHIP</text></svg>';
    saveArtwork(svg, "vercel-wrapped-" + data.year + "-full-recap-" + layout);
  };

  const downloadAll = () => slides.forEach((_, slideIndex) => window.setTimeout(() => downloadCard(slideIndex), slideIndex * 180));
  const layoutLabel: Record<Layout, string> = { story: "Story · 9:16", portrait: "Portrait · 4:5", square: "Square · 1:1", landscape: "Landscape · 16:9", classic: "Classic · 3:2", print: "A4 · Print", custom: "Custom size" };

  return <div className="story-overlay" role="dialog" aria-modal="true" aria-label="Vercel Wrapped story and layout studio">
    <div className="story-main">
      <div className="story-topbar"><span>VERCEL WRAPPED / {data.year}</span><button className="story-close" onClick={onClose}>Open dashboard ↗</button></div>
      <div className="story-stage" data-layout={layout} data-design={cardStyle} style={{ aspectRatio: `${exportWidth} / ${exportHeight}`, width: `min(100%, calc(var(--stage-max-height) * ${exportWidth} / ${exportHeight}))` }} onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => { if (touchStart.current === null) return; const delta = event.changedTouches[0].clientX - touchStart.current; if (Math.abs(delta) > 45) delta < 0 ? next() : previous(); touchStart.current = null; }}>
        <div className={`story-art theme-${theme} card-${cardStyle}`}>
          <div className="story-kicker">{slide.kicker}</div>
          <div className="story-copy"><small>{slide.eyebrow}</small><h2>{slide.title.split(/(<em>.*?<\/em>)/g).map((part, partIndex) => part.startsWith("<em>") ? <em key={partIndex}>{part.slice(4, -5)}</em> : part)}</h2><div className="story-metric">{slide.metric}</div><p>{slide.description}</p></div>
          <div className="story-footer"><span>VERCEL WRAPPED · {data.year}</span><span>{String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span></div>
        </div>
      </div>
      <div className="story-nav"><button onClick={previous} disabled={index === 0}>← Back</button><div className="story-progress" aria-label={`Story ${index + 1} of ${slides.length}`}>{slides.map((_, i) => <span key={i} className={i === index ? "active" : i < index ? "done" : ""} />)}</div><button onClick={next} disabled={index === slides.length - 1}>Next →</button></div>
    </div>
    <aside className="story-studio">
      <div className="studio-heading"><span className="studio-overline">YOUR EXPORT WORKSPACE</span><h3>Make it yours.</h3><p>Preview every design live, then export at the exact size you choose.</p></div>
      <div className="studio-field"><label>1. CANVAS SIZE</label><div className="studio-options studio-presets">{(Object.keys(layoutLabel) as Layout[]).map((key) => <button key={key} className={layout === key ? "selected" : ""} onClick={() => chooseLayout(key)}>{layoutLabel[key]}</button>)}</div>
      {layout === "custom" && <div className="custom-size"><label>WIDTH <input type="number" min="100" max="6000" value={customWidth} onChange={(event) => setCustomWidth(Math.max(100, Math.min(6000, Number(event.target.value) || 100)))} /></label><span>×</span><label>HEIGHT <input type="number" min="100" max="6000" value={customHeight} onChange={(event) => setCustomHeight(Math.max(100, Math.min(6000, Number(event.target.value) || 100)))} /></label></div>}
      <div className="studio-dimensions">{exportWidth} × {exportHeight} px <span>· { (exportWidth / exportHeight).toFixed(2) }:1 ratio</span></div></div>
      <div className="studio-field"><label>2. CARD DESIGN</label><div className="studio-options studio-presets">{([{key:"og",label:"OG · Glass"},{key:"bento",label:"Bento"},{key:"headline",label:"Headline"},{key:"poster",label:"Poster"}] as {key:CardStyle;label:string}[]).map((item) => <button key={item.key} className={cardStyle === item.key ? "selected" : ""} onClick={() => setCardStyle(item.key)}>{item.label}</button>)}</div><p className="studio-hint">Four distinct share-card compositions, inspired by the original Wrapped formats.</p></div>
      <div className="studio-field"><label>3. LOOK & FEEL</label><div className="theme-picker">{(["lime","violet","blue","sunset","mono"] as Theme[]).map((key) => <button key={key} aria-label={key + " theme"} title={key} className={`${key} ${theme === key ? "selected" : ""}`} onClick={() => setTheme(key)}><span /></button>)}</div></div>
      <div className="studio-field"><label>4. FILE TYPE</label><div className="format-picker">{(["png","jpg","svg"] as ExportFormat[]).map((format) => <button key={format} className={exportFormat === format ? "selected" : ""} onClick={() => setExportFormat(format)}>{format.toUpperCase()}</button>)}</div><p className="studio-hint">PNG for crisp graphics · JPG for smaller files · SVG for scalable vector artwork</p></div>
      <div className="studio-downloads"><button className="studio-primary" onClick={downloadRecap}><span>Download full recap</span><small>All your stats, projects and activity</small><b>↓</b></button><button className="studio-secondary" onClick={() => downloadCard(index)}>Download this slide <span>↓</span></button><button className="studio-secondary" onClick={downloadAll}>Download all {slides.length} slides <span>↓</span></button></div>
      <div className="studio-navigation"><label>STORY CONTROLS</label><div><button onClick={() => setIndex(0)}>First slide</button><button onClick={() => setIndex(slides.length - 1)}>Final slide</button></div></div>
      <p className="studio-note">Tip: use the arrow keys, swipe, or the buttons under the preview to move through your recap.</p>
    </aside>
  </div>;
}
