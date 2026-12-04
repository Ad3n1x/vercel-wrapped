"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toJpeg, toPng, toSvg } from "html-to-image";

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
  const artworkRef = useRef<HTMLDivElement>(null);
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

  const downloadCard = async (targetIndex: number) => {
    const exportArtwork = async () => {
      const preview = artworkRef.current;
      if (!preview) return;

      // Export the complete, already-rendered card stage. This keeps the same
      // wrapper, data attributes, container-query context and child artwork
      // that the user sees in the preview.
      const exportRoot = preview.cloneNode(true) as HTMLDivElement;
      exportRoot.classList.add("story-stage-export");
      // Export styling is scoped to the cloned canvas so viewport media queries
      // for a phone/tablet cannot shrink the actual 1080px+ downloadable file.
      const exportStyle = document.createElement("style");
      const isWideExport = exportWidth / exportHeight >= 1.3;
      const wideScale = Math.max(0.78, Math.min(1.12, Math.min(exportWidth / 1920, exportHeight / 1080)));
      exportStyle.textContent = `
        .story-stage.story-stage-export{container-type:size!important;box-sizing:border-box!important}
        .story-stage.story-stage-export .story-art{width:100%!important;height:100%!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;box-sizing:border-box!important;gap:clamp(8px,1.5cqh,20px)!important;padding:8%!important}
        .story-stage.story-stage-export .story-kicker{font-size:clamp(8px,.62cqh,12px)!important;line-height:1.35!important;letter-spacing:.09em!important}
        .story-stage.story-stage-export .story-copy{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:clamp(7px,1.5cqh,16px)!important;width:100%!important;min-width:0!important;max-width:100%!important}
        .story-stage.story-stage-export .story-copy small{font-size:clamp(8px,.68cqh,12px)!important;line-height:1.4!important}
        .story-stage.story-stage-export .story-copy h2{width:100%!important;max-width:100%!important;font-size:clamp(22px,3.35cqh,66px)!important;line-height:1.04!important;letter-spacing:-.04em!important;overflow-wrap:anywhere!important;text-wrap:balance!important;margin:0!important}
        .story-stage.story-stage-export .story-metric{width:100%!important;max-width:100%!important;font-size:clamp(30px,5.05cqh,96px)!important;line-height:1.02!important;overflow-wrap:anywhere!important;margin:0!important}
        .story-stage.story-stage-export .story-copy p{width:100%!important;max-width:48ch!important;font-size:clamp(9px,.88cqh,15px)!important;line-height:1.5!important;overflow-wrap:anywhere!important;margin:0!important}
        .story-stage.story-stage-export .story-footer{font-size:clamp(7px,.48cqh,10px)!important;line-height:1.4!important}
        .story-stage.story-stage-export .story-art.has-summary{justify-content:flex-start!important;gap:clamp(8px,1.5cqh,16px)!important}
        .story-stage.story-stage-export .story-art.has-summary .story-copy{flex:0 0 auto!important}
        .story-stage.story-stage-export .story-art.has-summary .story-copy h2{font-size:clamp(20px,2.85cqh,54px)!important}
        .story-stage.story-stage-export .story-art.has-summary .story-metric{font-size:clamp(25px,4.15cqh,68px)!important}
        .story-stage.story-stage-export .summary-metrics{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;grid-auto-rows:minmax(0,1fr)!important;flex:1 1 auto!important;min-height:0!important;align-content:stretch!important;gap:clamp(5px,.9cqw,12px)!important}
        .story-stage.story-stage-export .summary-metric{display:flex!important;flex-direction:column!important;justify-content:center!important;min-width:0!important;min-height:0!important;overflow:hidden!important;padding:clamp(6px,1.2cqw,14px)!important;gap:clamp(4px,.6cqh,8px)!important;box-sizing:border-box!important}
        .story-stage.story-stage-export .summary-metric small{font-size:clamp(7px,.62cqh,11px)!important;line-height:1.3!important;overflow-wrap:anywhere!important}
        .story-stage.story-stage-export .summary-metric strong{font-size:clamp(12px,1.55cqh,26px)!important;line-height:1.12!important;overflow-wrap:anywhere!important}
        .story-stage.story-stage-export .summary-note{flex:0 0 auto!important;max-width:60ch!important;font-size:clamp(8px,.78cqh,13px)!important;line-height:1.45!important;overflow-wrap:anywhere!important}
        .story-stage.story-stage-export .story-art.card-bento:not(.has-summary) .story-copy h2{font-size:clamp(22px,3.05cqh,58px)!important}
        .story-stage.story-stage-export .story-art.card-bento:not(.has-summary) .story-metric{font-size:clamp(30px,4.7cqh,88px)!important}
        .story-stage.story-stage-export .story-art.card-headline:not(.has-summary) .story-copy h2{font-size:clamp(24px,3.7cqh,70px)!important}
        .story-stage.story-stage-export .story-art.card-headline:not(.has-summary) .story-metric{font-size:clamp(32px,5cqh,92px)!important}
        .story-stage.story-stage-export .story-art.card-poster .story-copy h2{font-size:clamp(22px,3.25cqh,62px)!important}
        .story-stage.story-stage-export .story-art.card-poster .story-metric{font-size:clamp(28px,4.85cqh,90px)!important}
        .story-stage.story-stage-export .story-art.card-poster.has-summary .story-copy h2{font-size:clamp(20px,2.75cqh,52px)!important}
        .story-stage.story-stage-export .story-art.card-poster.has-summary .story-metric{font-size:clamp(24px,3.9cqh,64px)!important}
        .story-stage.story-stage-export .story-art.card-poster.has-summary .summary-metric small{font-size:clamp(6px,.58cqh,10px)!important}
        .story-stage.story-stage-export .story-art.card-poster.has-summary .summary-metric strong{font-size:clamp(11px,1.45cqh,24px)!important}
      `;
      if (isWideExport) {
        const px = (value: number) => `${Math.round(value * wideScale)}px`;
        exportStyle.textContent += `
          .story-stage.story-stage-export .story-art{padding:5.5%!important;gap:${px(22)}!important;justify-content:space-between!important}
          .story-stage.story-stage-export .story-kicker{font-size:${px(17)}!important;line-height:1.25!important;letter-spacing:.12em!important}
          .story-stage.story-stage-export .story-copy{gap:${px(20)}!important;width:100%!important;max-width:100%!important}
          .story-stage.story-stage-export .story-copy small{font-size:${px(19)}!important;line-height:1.3!important;letter-spacing:.1em!important}
          .story-stage.story-stage-export .story-copy h2{font-size:${px(82)}!important;line-height:1.02!important;max-width:100%!important;letter-spacing:-.045em!important}
          .story-stage.story-stage-export .story-metric{font-size:${px(142)}!important;line-height:.98!important;letter-spacing:-.055em!important}
          .story-stage.story-stage-export .story-copy p{font-size:${px(24)}!important;line-height:1.45!important;max-width:62ch!important}
          .story-stage.story-stage-export .story-footer{font-size:${px(15)}!important;line-height:1.3!important;letter-spacing:.08em!important}
          .story-stage.story-stage-export .story-art.has-summary{padding:5%!important;gap:${px(17)}!important;justify-content:flex-start!important}
          .story-stage.story-stage-export .story-art.has-summary .story-kicker{margin:0!important}
          .story-stage.story-stage-export .story-art.has-summary .story-copy{padding:0!important;gap:${px(10)}!important;flex:0 0 auto!important}
          .story-stage.story-stage-export .story-art.has-summary .story-copy small{font-size:${px(17)}!important}
          .story-stage.story-stage-export .story-art.has-summary .story-copy h2{font-size:${px(66)}!important;line-height:1.02!important}
          .story-stage.story-stage-export .story-art.has-summary .story-metric{font-size:${px(88)}!important;line-height:1!important}
          .story-stage.story-stage-export .summary-metrics{grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-template-rows:repeat(2,minmax(0,1fr))!important;grid-auto-rows:minmax(0,1fr)!important;gap:${px(12)}!important;margin:0!important}
          .story-stage.story-stage-export .summary-metric{padding:${px(16)}!important;gap:${px(8)}!important;border-radius:${px(14)}!important}
          .story-stage.story-stage-export .summary-metric small{font-size:${px(16)}!important;line-height:1.25!important;letter-spacing:.08em!important}
          .story-stage.story-stage-export .summary-metric strong{font-size:${px(35)}!important;line-height:1.08!important}
          .story-stage.story-stage-export .summary-note{font-size:${px(18)}!important;line-height:1.35!important;max-width:100%!important;margin:0!important}
          .story-stage.story-stage-export .story-art.has-summary .story-footer{margin:0!important}
          .story-stage.story-stage-export .story-art.card-poster.has-summary .story-copy{padding:0!important}
          .story-stage.story-stage-export .story-art.card-poster.has-summary .summary-metrics{margin:0!important}
          .story-stage.story-stage-export .story-art.card-poster.has-summary .story-footer{margin:0!important}
          .story-stage.story-stage-export .story-art.card-poster.has-summary .summary-note{margin:0!important}
        `;
      }
      document.head.appendChild(exportStyle);
      Object.assign(exportRoot.style, {
        position: "fixed",
        left: "0",
        top: "0",
        zIndex: "2147483647",
        display: "block",
        width: `${exportWidth}px`,
        height: `${exportHeight}px`,
        minWidth: `${exportWidth}px`,
        minHeight: `${exportHeight}px`,
        maxWidth: "none",
        maxHeight: "none",
        aspectRatio: `${exportWidth} / ${exportHeight}`,
        containerType: "size",
        overflow: "hidden",
        border: "0",
        borderRadius: "0",
        boxShadow: "none",
        transform: "none",
        animation: "none",
        transition: "none",
        backgroundColor: theme === "mono" ? "#111318" : theme === "violet" ? "#171321" : theme === "blue" ? "#101923" : theme === "sunset" ? "#211611" : "#10150f",
        pointerEvents: "none",
      });
      const artwork = exportRoot.querySelector<HTMLElement>(".story-art");
      if (artwork) {
        Object.assign(artwork.style, {
          width: "100%",
          height: "100%",
          minWidth: "0",
          minHeight: "0",
          maxWidth: "none",
          maxHeight: "none",
          margin: "0",
          transform: "none",
          animation: "none",
          transition: "none",
        });
      }
      document.body.appendChild(exportRoot);
      try {
        if (document.fonts?.ready) await document.fonts.ready;
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const options = {
          width: exportWidth,
          height: exportHeight,
          canvasWidth: exportWidth,
          canvasHeight: exportHeight,
          pixelRatio: 1,
          style: {
            width: `${exportWidth}px`,
            height: `${exportHeight}px`,
            minWidth: `${exportWidth}px`,
            minHeight: `${exportHeight}px`,
            maxWidth: "none",
            maxHeight: "none",
            border: "0",
            borderRadius: "0",
            boxShadow: "none",
            overflow: "hidden",
            containerType: "size",
            transform: "none",
            animation: "none",
          },
          backgroundColor: theme === "mono" ? "#111318" : theme === "violet" ? "#171321" : theme === "blue" ? "#101923" : theme === "sunset" ? "#211611" : "#10150f",
          cacheBust: true,
        };
        const filename = "vercel-wrapped-" + data.year + "-" + cardStyle + "-" + layout + "-" + String(targetIndex + 1).padStart(2, "0");
        let dataUrl: string;
        if (exportFormat === "svg") {
          dataUrl = await toSvg(exportRoot, options);
        } else if (exportFormat === "jpg") {
          dataUrl = await toJpeg(exportRoot, { ...options, quality: .96 });
        } else {
          dataUrl = await toPng(exportRoot, options);
        }
        if (!dataUrl || dataUrl.length < 1000) {
          throw new Error("The card renderer returned an empty image. Please try again.");
        }
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = filename + "." + exportFormat;
        document.body.appendChild(link);
        link.click();
        link.remove();
      } catch (error) {
        console.error("Unable to export the complete story canvas", error);
        window.alert("The card could not be exported. Please try again after the preview finishes loading.");
      } finally {
        exportRoot.remove();
        exportStyle.remove();
      }
    };
    if (index !== targetIndex) {
      setIndex(targetIndex);
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => { void exportArtwork(); }));
      return;
    }
    await exportArtwork();
  };

  const layoutLabel: Record<Layout, string> = { story: "Story · 9:16", portrait: "Portrait · 4:5", square: "Square · 1:1", landscape: "Landscape · 16:9", classic: "Classic · 3:2", print: "A4 · Image", custom: "Custom size" };

  return <div className="story-overlay" role="dialog" aria-modal="true" aria-label="Vercel Wrapped story and layout studio">
    <div className="story-main">
      <div className="story-topbar"><span>VERCEL WRAPPED / {data.year}</span><button className="story-close" onClick={onClose}>Open dashboard ↗</button></div>
      <div ref={artworkRef} className="story-stage" data-layout={layout} data-design={cardStyle} style={{ aspectRatio: `${exportWidth} / ${exportHeight}`, width: `min(100%, calc(var(--stage-max-height) * ${exportWidth} / ${exportHeight}))` }} onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => { if (touchStart.current === null) return; const delta = event.changedTouches[0].clientX - touchStart.current; if (Math.abs(delta) > 45) delta < 0 ? next() : previous(); touchStart.current = null; }}>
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
      <div className="studio-field"><label>4. FILE TYPE</label><div className="format-picker">{(["png","jpg","svg"] as ExportFormat[]).map((format) => <button key={format} className={exportFormat === format ? "selected" : ""} onClick={() => setExportFormat(format)}>{format.toUpperCase()}</button>)}</div><p className="studio-hint">PNG for crisp graphics · JPG for smaller files · SVG for scalable vector artwork. A4 downloads as a full-resolution image at the exact A4 ratio.</p></div>
      <div className="studio-downloads"><button className="studio-primary" onClick={() => downloadCard(summaryIndex)}><span>Download final summary card</span><small>All 10 story moments · one shareable image</small><b>↓</b></button><button className="studio-secondary" onClick={() => setIndex(summaryIndex)}>Preview final card <span>↗</span></button><button className="studio-share" onClick={shareSummary} aria-label="Share your Vercel Wrapped summary"><span aria-hidden="true">↗</span> Share your Wrapped</button></div>
      <div className="studio-navigation"><label>STORY CONTROLS</label><div><button onClick={() => setIndex(0)}>First slide</button><button onClick={() => setIndex(slides.length - 1)}>Final slide</button></div></div>
      <p className="studio-note">Tip: use the arrow keys, swipe, or the buttons under the preview to move through your recap.</p>
    </aside>
  </div>;
}
