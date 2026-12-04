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
type Slide = { kicker: string; eyebrow: string; title: string; metric: string; description: string; footer: string; summary?: Array<{ label: string; value: string }> };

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
      { kicker: "10 / THE FINALE", eyebrow: "THAT'S A WRAP", title: "Keep building. <em>Keep shipping.</em>", metric: fmt(data.totals.deployments), description: "Your " + data.year + " on Vercel, in one recap. Here's to whatever you make next.", footer: "MADE FOR THE PEOPLE WHO SHIP" },
      {
        kicker: "11 / THE YEAR, SUMMED UP",
        eyebrow: "YOUR YEAR AT A GLANCE",
        title: "A year of ideas, <em>shipped.</em>",
        metric: fmt(data.totals.deployments) + " deployments",
        description: "@" + data.user.username + " · Top project: " + (top?.name || "—") + " · Busiest month: " + (busiest.month || "—") + (stack?.[0] ? " · Go-to framework: " + stack[0] : ""),
        footer: "TEN MOMENTS. ONE FINAL CARD.",
        summary: [
          { label: "PROJECTS", value: fmt(data.totals.projects) },
          { label: "PRODUCTION SHIPS", value: fmt(data.totals.production) },
          { label: "BUILD SUCCESS", value: success + "%" },
          { label: "ACTIVE DAYS", value: fmt(data.rhythm.activeDays) },
          { label: "LONGEST STREAK", value: fmt(data.rhythm.longestStreak || 0) + " days" },
          { label: "PEAK MONTH", value: busiest.month || "—" },
        ],
      },
    ];
  }, [data]);
  const summaryIndex = slides.length - 1;
  const styleSlide = (item: Slide, targetIndex: number): Slide => {
    if (cardStyle === "og") return item;
    const bentoTitles = [
      "The year, <em>measured.</em>", "A year of <em>deployments.</em>", "A growing <em>project lineup.</em>",
      "Production, <em>delivered.</em>", "Builds that kept <em>moving.</em>", "One project in the <em>spotlight.</em>",
      "A toolkit with a <em>signature.</em>", "Momentum, <em>maintained.</em>", "Your own shipping <em>rhythm.</em>",
      "A year of steady <em>progress.</em>", "Everything you shipped, <em>together.</em>",
    ];
    const headlineTitles = [
      "This was your <em>year.</em>", "You kept <em>shipping.</em>", "You built your <em>lineup.</em>",
      "Your work went <em>live.</em>", "You kept the builds <em>moving.</em>", "One project took the <em>spotlight.</em>",
      "Your stack found its <em>shape.</em>", "You built a streak of <em>momentum.</em>", "You found your <em>rhythm.</em>",
      "Keep building. <em>Keep shipping.</em>", "You made the year <em>count.</em>",
    ];
    const posterTitles = [
      "BUILT TO <em>SHIP.</em>", "MORE SHIPS. <em>MORE MOMENTUM.</em>", "IDEAS INTO <em>PROJECTS.</em>",
      "MADE IT <em>LIVE.</em>", "BUILDS THAT <em>DELIVER.</em>", "THE PROJECT THAT <em>LED.</em>",
      "YOUR STACK. <em>YOUR SIGNATURE.</em>", "CONSISTENCY IN <em>MOTION.</em>", "A RHYTHM OF <em>RELEASES.</em>",
      "THAT'S A <em>WRAP.</em>", "ONE YEAR. <em>ALL SHIPPED.</em>",
    ];
    const bentoEyebrows = [
      "THE YEAR IN REVIEW", "DEPLOYMENT COUNT", "PROJECT COUNT", "PRODUCTION OUTPUT", "BUILD RELIABILITY",
      "PROJECT SPOTLIGHT", "FRAMEWORK MIX", "SHIPPING STREAK", "DEPLOYMENT RHYTHM", "YEAR COMPLETE", "THE COMPLETE RECAP",
    ];
    const headlineEyebrows = [
      "A YEAR OF MAKING", "THE WORK YOU SHIPPED", "WHAT YOU BUILT", "FROM PREVIEW TO LIVE", "THE GREEN LIGHTS",
      "YOUR BIGGEST BUILD", "TOOLS OF THE TRADE", "SHOWING UP", "WHEN YOU SHIPPED", "THE LAST WORD", "THE WHOLE PICTURE",
    ];
    const posterEyebrows = [
      "VERCEL WRAPPED / THE BUILDER", "DEPLOYMENTS / YEARLY TOTAL", "PROJECTS / BUILT HERE", "PRODUCTION / RELEASED",
      "BUILDS / RELIABILITY", "PROJECT / MOST ACTIVE", "FRAMEWORK / MOST COMMON", "STREAK / PERSONAL BEST",
      "RHYTHM / PEAK MONTH", "VERCEL WRAPPED / THE FINALE", "VERCEL WRAPPED / YEARLY EDITION",
    ];
    const topProject = data.projects[0];
    const completed = data.totals.ready + data.totals.failed;
    const successRate = completed ? Math.round(data.totals.ready / completed * 100) : 0;
    const productionShare = data.totals.deployments ? Math.round(data.totals.production / data.totals.deployments * 100) : 0;
    const frameworkCounts = new Map<string, number>();
    data.projects.forEach((project) => { const name = project.framework || "Other"; frameworkCounts.set(name, (frameworkCounts.get(name) || 0) + 1); });
    const commonFramework = [...frameworkCounts.entries()].sort((a, b) => b[1] - a[1])[0];
    const descriptions = [
      "@" + data.user.username + " · " + fmt(data.totals.projects) + " projects in your workspace.",
      fmt(data.totals.ready) + " successful builds · " + fmt(data.totals.failed) + " failed.",
      fmt(data.totals.production) + " production releases · " + productionShare + "% of deployment activity.",
      successRate + "% successful across completed deployments.",
      topProject ? topProject.name + " led with " + fmt(topProject.deployments) + " deployments." : "Your project lineup is just getting started.",
      "Most common framework: " + (commonFramework?.[0] || "not available") + ".",
      fmt(data.rhythm.longestStreak || 0) + " consecutive days with a deployment.",
      fmt(data.rhythm.activeDays) + " active days across " + fmt(data.rhythm.activeMonths) + " months · peak: " + (data.rhythm.busiestMonth || "—") + ".",
      "A year told through " + fmt(data.totals.deployments) + " deployments.",
      "The next chapter starts with whatever you build next.",
      "@" + data.user.username + " · " + fmt(data.totals.deployments) + " deployments · " + fmt(data.totals.projects) + " projects · " + (data.rhythm.busiestMonth || "—") + " was your peak month.",
    ];
    const posterDescriptions = [
      "@" + data.user.username + " / " + data.year + " / MADE ON VERCEL",
      fmt(data.totals.ready) + " READY / " + fmt(data.totals.failed) + " FAILED",
      "A WORKSPACE OF " + fmt(data.totals.projects) + " PROJECTS",
      fmt(data.totals.production) + " PRODUCTION RELEASES",
      successRate + "% SUCCESS RATE / " + fmt(data.totals.ready) + " READY",
      (topProject?.name || "YOUR NEXT PROJECT").toUpperCase() + " / " + fmt(topProject?.deployments || 0) + " SHIPS",
      "YOUR TOOLS / YOUR WAY / YOUR YEAR",
      fmt(data.rhythm.longestStreak || 0) + " CONSECUTIVE DEPLOYMENT DAYS",
      (data.rhythm.busiestMonth || "YOUR PEAK MONTH").toUpperCase() + " / " + fmt(data.rhythm.activeDays) + " ACTIVE DAYS",
      "KEEP BUILDING / KEEP SHIPPING / " + data.year,
      "@" + data.user.username + " / " + data.year + " / THE YEAR, DEPLOYED",
    ];
    if (cardStyle === "bento") return { ...item, eyebrow: bentoEyebrows[targetIndex] || "THE NUMBERS", title: bentoTitles[targetIndex] || item.title, description: descriptions[targetIndex] || item.description };
    if (cardStyle === "headline") return { ...item, eyebrow: headlineEyebrows[targetIndex] || "THE BUILDER'S STORY", title: headlineTitles[targetIndex] || item.title, description: targetIndex === summaryIndex ? "The full picture: " + descriptions[targetIndex] : item.description };
    return { ...item, eyebrow: posterEyebrows[targetIndex] || "VERCEL WRAPPED", title: posterTitles[targetIndex] || item.title, description: posterDescriptions[targetIndex] || item.description };
  };
  const slide = styleSlide(slides[index], index);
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

  const shareSummary = async () => {
    const top = data.projects[0];
    const busiest = data.monthlyActivity.reduce((best, item) => item.deployments > best.deployments ? item : best, data.monthlyActivity[0] || { month: "—", deployments: 0 });
    const shareText = [
      `My ${data.year} on Vercel — Vercel Wrapped`,
      `${fmt(data.totals.deployments)} deployments · ${fmt(data.totals.projects)} projects`,
      `Top project: ${top?.name || "—"} · Peak month: ${busiest.month || "—"}`,
      `Built by @${data.user.username}`,
    ].join("\\n");
    const shareData = { title: "My Vercel Wrapped", text: shareText, url: window.location.origin };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText + "\\n" + window.location.origin);
        window.alert("Your Vercel Wrapped summary was copied. You can now paste and share it.");
      } else {
        window.prompt("Copy your Vercel Wrapped summary:", shareText + "\\n" + window.location.origin);
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        window.prompt("Copy your Vercel Wrapped summary:", shareText + "\\n" + window.location.origin);
      }
    }
  };

  const downloadCard = (targetIndex: number) => {
    const item = styleSlide(slides[targetIndex], targetIndex);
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
    const longestTitle = Math.max(1, ...titleLines.map((line) => line.length));
    const fittedTitleSize = Math.min(unit * .052, (width * .82) / (longestTitle * .64));
    const fittedDescriptionSize = Math.min(unit * .016, (width * .82) / (Math.max(1, ...descriptionLines.map((line) => line.length)) * .58));
    const text = (value: string, x: number, y: number, size: number, fill: string, weight = 500, anchor = "start") =>
      `<text x="${x}" y="${y}" fill="${fill}" font-family="Arial,sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${escapeXml(value)}</text>`;
    const titleMarkup = (x: number, y: number, size: number, fill = "#ffffff", lineGap = size * 1.08) =>
      titleLines.map((line, i) => text(line, x, y + i * lineGap, size, fill, 700)).join("");
    const descMarkup = (x: number, y: number, size: number) =>
      descriptionLines.map((line, i) => text(line, x, y + i * size * 1.5, size, c.muted)).join("");
    const top = text(item.kicker, margin, height * .09, unit * .018, cardStyle === "poster" ? "#ffffff" : c.accent, 700);
    if (item.summary) {
      const stats = item.summary;
      const cols = width / height > 1.25 ? 3 : 2;
      const rows = Math.ceil(stats.length / cols);
      const gridX = margin;
      const posterTitleSize = Math.min(unit * .047, (width * .78) / (Math.max(1, ...titleLines.map((line) => line.length)) * .64));
      const posterTitleGap = posterTitleSize * 1.12;
      const posterTitleY = height * .285;
      const posterMetaSize = Math.min(unit * .011, (width * .78) / (Math.max(1, ...descriptionLines.map((line) => line.length)) * .58));
      const posterMetaY = posterTitleY + titleLines.length * posterTitleGap + unit * .025;
      const gridY = cardStyle === "poster" ? Math.max(height * .55, posterMetaY + descriptionLines.length * posterMetaSize * 1.5 + unit * .035) : height * .47;
      const gridW = width - margin * 2;
      const gridH = cardStyle === "poster" ? Math.max(height * .18, height * .89 - gridY) : height * .36;
      const gap = unit * .018;
      const cellW = (gridW - gap * (cols - 1)) / cols;
      const cellH = (gridH - gap * (rows - 1)) / rows;
      const grid = stats.map((stat, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = gridX + col * (cellW + gap);
        const y = gridY + row * (cellH + gap);
        const isPoster = cardStyle === "poster";
        const fill = c.panel;
        const labelFill = c.muted;
        const valueFill = c.accent;
        const tile = cardStyle === "headline"
          ? `<line x1="${x}" y1="${y + cellH}" x2="${x + cellW}" y2="${y + cellH}" stroke="${c.accent}" stroke-opacity=".42" stroke-width="${unit*.002}"/>`
          : `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="${unit*.014}" fill="${fill}" fill-opacity=".88" stroke="${isPoster ? c.accent : "#ffffff"}" stroke-opacity="${isPoster ? ".28" : ".08"}"/>`;
        const labelSize = isPoster ? Math.min(unit * .013, (cellW * .82) / (Math.max(1, stat.label.length) * .58)) : unit * .013;
        const valueSize = isPoster ? Math.min(unit * (stat.value.length > 11 ? .027 : .039), (cellW * .82) / (Math.max(1, stat.value.length) * .62)) : unit * (stat.value.length > 11 ? .027 : .039);
        return tile + text(stat.label, x + unit*.018, y + cellH*.37, labelSize, labelFill, 700) +
          text(stat.value, x + unit*.018, y + cellH*.72, valueSize, valueFill, 800);
      }).join("");
      let summaryBackdrop = "";
      if (cardStyle === "og") summaryBackdrop = `<rect x="${margin*.65}" y="${height*.17}" width="${width-margin*1.3}" height="${height*.69}" rx="${unit*.035}" fill="${c.panel}" stroke="#ffffff" stroke-opacity=".1"/>`;
      if (cardStyle === "bento") summaryBackdrop = `<rect x="${margin*.65}" y="${height*.17}" width="${width-margin*1.3}" height="${height*.69}" rx="${unit*.035}" fill="${c.panel}"/><rect x="${margin*.65}" y="${height*.17}" width="${(width-margin*1.3)*.42}" height="${height*.69}" rx="${unit*.035}" fill="${c.accent}" fill-opacity=".07"/>`;
      if (cardStyle === "poster") summaryBackdrop = `<defs><linearGradient id="posterPanel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c.accent}" stop-opacity=".24"/><stop offset="48%" stop-color="${c.panel}" stop-opacity=".98"/><stop offset="100%" stop-color="${c.bg}" stop-opacity="1"/></linearGradient></defs><rect x="0" y="${height*.43}" width="${width}" height="${height*.46}" fill="url(#posterPanel)"/><rect x="${margin}" y="${height*.425}" width="${unit*.006}" height="${height*.43}" rx="${unit*.003}" fill="${c.accent}"/>`;
      const summaryHeading = text(item.eyebrow, margin, height*.245, unit*.016, cardStyle === "poster" ? c.accent : c.muted, 700);
      const summaryTitle = cardStyle === "poster" ? titleMarkup(margin, posterTitleY, posterTitleSize, "#ffffff", posterTitleGap) : titleMarkup(margin, height*.325, unit*(cardStyle === "headline" ? .061 : .047), "#ffffff", unit*.054);
      const summaryMeta = cardStyle === "poster" ? descriptionLines.map((line, i) => text(line, margin, posterMetaY + i*posterMetaSize*1.5, posterMetaSize, c.muted, 600)).join("") : descMarkup(margin, height*.425, unit*.010);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="posterBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c.panel}"/><stop offset="55%" stop-color="${c.bg}"/><stop offset="100%" stop-color="${c.bg}"/></linearGradient></defs><rect width="100%" height="100%" fill="${cardStyle === "poster" ? "url(#posterBg)" : c.bg}"/><circle cx="${width*.86}" cy="${height*.13}" r="${unit*.34}" fill="${c.accent}" opacity=".10"/>${top}${summaryBackdrop}${summaryHeading}${summaryTitle}${summaryMeta}${grid}${text(item.footer, margin, height*.94, unit*.013, cardStyle === "poster" ? c.muted : c.muted, 600)}</svg>`;
      saveArtwork(svg, "vercel-wrapped-" + data.year + "-final-summary-" + cardStyle + "-" + layout);
      return;
    }
    const bottom = `${text("VERCEL WRAPPED · " + data.year, margin, height * .94, unit * .014, c.muted, 600)}${text(String(targetIndex + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0"), width - margin, height * .94, unit * .014, c.accent, 600, "end")}`;
    let body = "";
    if (cardStyle === "og") {
      body = `<rect x="${margin*.7}" y="${height*.2}" width="${width-margin*1.4}" height="${height*.64}" rx="${unit*.035}" fill="${c.panel}" stroke="#ffffff" stroke-opacity=".09"/>` +
        text(item.eyebrow, margin*1.25, height*.31, unit*.018, c.muted, 700) +
        titleMarkup(margin*1.25, height*.40, fittedTitleSize, "#ffffff", fittedTitleSize*1.12) +
        text(item.metric, margin*1.25, height*.68, unit*.13, c.accent, 800) +
        descMarkup(margin*1.25, height*.76, fittedDescriptionSize);
    } else if (cardStyle === "bento") {
      body = `<rect x="${margin*.7}" y="${height*.19}" width="${width-margin*1.4}" height="${height*.65}" rx="${unit*.03}" fill="${c.panel}"/>` +
        `<rect x="${margin*.7}" y="${height*.19}" width="${(width-margin*1.4)*.58}" height="${height*.65}" rx="${unit*.03}" fill="${c.accent}" fill-opacity=".09"/>` +
        text(item.eyebrow, margin*1.2, height*.29, unit*.016, c.muted, 700) +
        titleMarkup(margin*1.2, height*.39, Math.min(unit*.045, fittedTitleSize), "#ffffff", Math.min(unit*.045, fittedTitleSize)*1.12) +
        text(item.metric, margin*1.2, height*.67, unit*.12, c.accent, 800) +
        `<line x1="${width*.69}" y1="${height*.27}" x2="${width*.69}" y2="${height*.75}" stroke="#ffffff" stroke-opacity=".12"/>` +
        descMarkup(width*.73, height*.39, fittedDescriptionSize);
    } else if (cardStyle === "headline") {
      body = `<circle cx="${width*.84}" cy="${height*.34}" r="${unit*.25}" fill="${c.accent}" opacity=".08"/>` +
        text(item.eyebrow, margin, height*.28, unit*.018, c.muted, 700) +
        titleMarkup(margin, height*.40, Math.min(unit*.065, fittedTitleSize*1.18), "#ffffff", Math.min(unit*.065, fittedTitleSize*1.18)*1.1) +
        text(item.metric, margin, height*.70, unit*.16, c.accent, 800) +
        descMarkup(margin, height*.79, fittedDescriptionSize);
    } else {
      const posterTitleSize = Math.min(unit*.061, (width*.82)/(Math.max(1,...titleLines.map((line)=>line.length))*.64));
      const posterTitleY = height*.35;
      const posterMetricSize = Math.min(unit*.145, (width*.82)/(Math.max(1,item.metric.length)*.62));
      const posterMetricY = posterTitleY + titleLines.length*posterTitleSize*1.1 + unit*.13;
      const posterDescriptionSize = Math.min(unit*.014, (width*.82)/(Math.max(1,...descriptionLines.map((line)=>line.length))*.58));
      const posterDescriptionY = posterMetricY + posterMetricSize*.42 + unit*.07;
      body = `<defs><linearGradient id="posterBand" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c.accent}" stop-opacity=".25"/><stop offset="58%" stop-color="${c.panel}"/><stop offset="100%" stop-color="${c.bg}"/></linearGradient></defs>` +
        `<rect x="0" y="${height*.58}" width="${width}" height="${height*.42}" fill="url(#posterBand)"/>` +
        `<rect x="${margin}" y="${height*.22}" width="${unit*.006}" height="${height*.57}" rx="${unit*.003}" fill="${c.accent}"/>` +
        `<circle cx="${width*.83}" cy="${height*.22}" r="${unit*.34}" fill="${c.accent}" opacity=".12"/>` +
        text(item.eyebrow, margin, height*.25, unit*.018, c.accent, 700) +
        titleMarkup(margin, posterTitleY, posterTitleSize, "#ffffff", posterTitleSize*1.1) +
        text(item.metric, margin, posterMetricY, posterMetricSize, c.accent, 800) +
        descriptionLines.map((line, i) => text(line, margin, posterDescriptionY + i*posterDescriptionSize*1.5, posterDescriptionSize, "#ffffff", 600)).join("");
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${c.bg}"/><circle cx="${width*.86}" cy="${height*.13}" r="${unit*.34}" fill="${c.accent}" opacity=".055"/>${top}${body}${bottom}</svg>`;
    saveArtwork(svg, "vercel-wrapped-" + data.year + "-" + cardStyle + "-" + layout + "-" + String(targetIndex + 1).padStart(2, "0"));
  };

  const layoutLabel: Record<Layout, string> = { story: "Story · 9:16", portrait: "Portrait · 4:5", square: "Square · 1:1", landscape: "Landscape · 16:9", classic: "Classic · 3:2", print: "A4 · Print", custom: "Custom size" };

  return <div className="story-overlay" role="dialog" aria-modal="true" aria-label="Vercel Wrapped story and layout studio">
    <div className="story-main">
      <div className="story-topbar"><span>VERCEL WRAPPED / {data.year}</span><button className="story-close" onClick={onClose}>Open dashboard ↗</button></div>
      <div className="story-stage" data-layout={layout} data-design={cardStyle} style={{ aspectRatio: `${exportWidth} / ${exportHeight}`, width: `min(100%, calc(var(--stage-max-height) * ${exportWidth} / ${exportHeight}))` }} onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => { if (touchStart.current === null) return; const delta = event.changedTouches[0].clientX - touchStart.current; if (Math.abs(delta) > 45) delta < 0 ? next() : previous(); touchStart.current = null; }}>
        <div className={`story-art theme-${theme} card-${cardStyle} ${slide.summary ? "has-summary" : ""}`}>
          <div className="story-kicker">{slide.kicker}</div>
          <div className={`story-copy ${slide.summary ? "has-summary-copy" : ""}`}><small>{slide.eyebrow}</small><h2>{slide.title.split(/(<em>.*?<\/em>)/g).map((part, partIndex) => part.startsWith("<em>") ? <em key={partIndex}>{part.slice(4, -5)}</em> : part)}</h2><div className="story-metric">{slide.metric}</div>{!slide.summary && <p>{slide.description}</p>}</div>
          {slide.summary && <><div className="summary-metrics">{slide.summary.map((stat) => <div className="summary-metric" key={stat.label}><small>{stat.label}</small><strong>{stat.value}</strong></div>)}</div><p className="summary-note">{slide.description}</p></>}
          <div className="story-footer"><span>VERCEL WRAPPED · {data.year}</span><span>{String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span></div>
        </div>
      </div>
      <div className="story-nav"><button onClick={previous} disabled={index === 0}>← Back</button><div className="story-progress" aria-label={`Story ${index + 1} of ${slides.length}`}>{slides.map((_, i) => <span key={i} className={i === index ? "active" : i < index ? "done" : ""} />)}</div><button onClick={next} disabled={index === slides.length - 1}>Next →</button></div>
    </div>
    <aside className="story-studio">
      <div className="studio-heading"><span className="studio-overline">YOUR EXPORT WORKSPACE</span><h3>Make it yours.</h3><p>The final card brings your whole year together. Choose its wording, design and export size.</p></div>
      <div className="studio-field"><label>1. CANVAS SIZE</label><div className="studio-options studio-presets">{(Object.keys(layoutLabel) as Layout[]).map((key) => <button key={key} className={layout === key ? "selected" : ""} onClick={() => chooseLayout(key)}>{layoutLabel[key]}</button>)}</div>
      {layout === "custom" && <div className="custom-size"><label>WIDTH <input type="number" min="100" max="6000" value={customWidth} onChange={(event) => setCustomWidth(Math.max(100, Math.min(6000, Number(event.target.value) || 100)))} /></label><span>×</span><label>HEIGHT <input type="number" min="100" max="6000" value={customHeight} onChange={(event) => setCustomHeight(Math.max(100, Math.min(6000, Number(event.target.value) || 100)))} /></label></div>}
      <div className="studio-dimensions">{exportWidth} × {exportHeight} px <span>· { (exportWidth / exportHeight).toFixed(2) }:1 ratio</span></div></div>
      <div className="studio-field"><label>2. CARD DESIGN</label><div className="studio-options studio-presets">{([{key:"og",label:"OG · Glass"},{key:"bento",label:"Bento"},{key:"headline",label:"Headline"},{key:"poster",label:"Poster"}] as {key:CardStyle;label:string}[]).map((item) => <button key={item.key} className={cardStyle === item.key ? "selected" : ""} onClick={() => setCardStyle(item.key)}>{item.label}</button>)}</div><p className="studio-hint">Each design changes the card layout, headline and supporting copy.</p></div>
      <div className="studio-field"><label>3. LOOK & FEEL</label><div className="theme-picker">{(["lime","violet","blue","sunset","mono"] as Theme[]).map((key) => <button key={key} aria-label={key + " theme"} title={key} className={`${key} ${theme === key ? "selected" : ""}`} onClick={() => setTheme(key)}><span /></button>)}</div></div>
      <div className="studio-field"><label>4. FILE TYPE</label><div className="format-picker">{(["png","jpg","svg"] as ExportFormat[]).map((format) => <button key={format} className={exportFormat === format ? "selected" : ""} onClick={() => setExportFormat(format)}>{format.toUpperCase()}</button>)}</div><p className="studio-hint">PNG for crisp graphics · JPG for smaller files · SVG for scalable vector artwork</p></div>
      <div className="studio-downloads"><button className="studio-primary" onClick={() => downloadCard(summaryIndex)}><span>Download final summary card</span><small>All 10 story moments · one shareable image</small><b>↓</b></button><button className="studio-secondary" onClick={() => setIndex(summaryIndex)}>Preview final card <span>↗</span></button><button className="studio-share" onClick={shareSummary} aria-label="Share your Vercel Wrapped summary"><span aria-hidden="true">↗</span> Share your Wrapped</button></div>
      <div className="studio-navigation"><label>STORY CONTROLS</label><div><button onClick={() => setIndex(0)}>First slide</button><button onClick={() => setIndex(slides.length - 1)}>Final slide</button></div></div>
      <p className="studio-note">Tip: use the arrow keys, swipe, or the buttons under the preview to move through your recap.</p>
    </aside>
  </div>;
}
