import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Vercel Wrapped — Your year, deployed.", description: "A personal recap of your Vercel projects, deployments, and build activity." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
