import type { ReactNode } from "react";
import Link from "next/link";

export default function InfoPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main style={{ minHeight: "100vh", background: "#08090d", color: "#f4f5f7", fontFamily: "Arial, sans-serif", padding: "32px 20px" }}>
      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #252833", paddingBottom: 22, gap: 16 }}>
          <Link href="/" style={{ color: "#fff", fontWeight: 800, textDecoration: "none", letterSpacing: "-.5px" }}>vercel<span style={{ color: "#c5f467" }}>wrapped</span></Link>
          <Link href="/" style={{ color: "#c5f467", textDecoration: "none", fontSize: 13 }}>Back to app ↗</Link>
        </header>
        <section style={{ padding: "64px 0 32px" }}>
          <p style={{ color: "#c5f467", fontSize: 11, letterSpacing: 2, textTransform: "uppercase" }}>AD3N1X · VERCEL WRAPPED</p>
          <h1 style={{ fontSize: "clamp(38px, 7vw, 64px)", letterSpacing: "-3px", lineHeight: 1.05, margin: "16px 0" }}>{title}</h1>
          <p style={{ color: "#a6a9b4", lineHeight: 1.8, maxWidth: 680 }}>{description}</p>
        </section>
        <article style={{ color: "#c7cad2", lineHeight: 1.85, fontSize: 15 }}>
          {children}
        </article>
        <footer style={{ borderTop: "1px solid #252833", marginTop: 64, paddingTop: 22, color: "#777e8c", fontSize: 12, display: "flex", flexWrap: "wrap", gap: 18 }}>
          <Link href="/privacy" style={{ color: "inherit" }}>Privacy</Link>
          <Link href="/terms" style={{ color: "inherit" }}>Terms</Link>
          <Link href="/support" style={{ color: "inherit" }}>Support</Link>
          <Link href="/docs/integration" style={{ color: "inherit" }}>Integration docs</Link>
        </footer>
      </div>
    </main>
  );
}
