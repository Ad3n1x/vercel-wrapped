import InfoPage from "@/app/components/info-page";

export const metadata = {
  title: "Privacy Policy | Vercel Wrapped",
  description: "How Vercel Wrapped handles account and deployment information.",
};

export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy Policy" description="Last updated: December 4, 2026. This policy explains how Vercel Wrapped handles information when you connect a Vercel account.">
      <h2>1. About Vercel Wrapped</h2>
      <p>Vercel Wrapped is an independent year-in-review project developed by AD3N1X. It is not affiliated with, endorsed by, or operated by Vercel, Inc.</p>
      <h2>2. Information we access</h2>
      <p>When you choose to connect your account, Vercel Wrapped receives authorised identity information such as your Vercel name, username, and profile image. With a separate Vercel Integration installation, it can request read-only project and deployment information, including project names, frameworks, deployment dates, and deployment outcomes.</p>
      <h2>3. How information is used</h2>
      <p>The information is used only to authenticate your session and calculate the statistics displayed in your Wrapped dashboard. Vercel Wrapped does not need permission to change projects, deployments, environment variables, domains, or billing settings.</p>
      <h2>4. Storage and security</h2>
      <p>Authentication credentials are held in secure, HTTP-only cookies. The integration installation identifier is stored in a signed, HTTP-only cookie. Short-lived Vercel API access tokens are requested server-side when needed and are not sent to your browser. The current version does not maintain a separate database of your project or deployment history.</p>
      <p>Cookies are used to keep your authorised session active. Signing out clears the local session cookies. You can also revoke the integration from your Vercel account.</p>
      <h2>5. Third-party services</h2>
      <p>Vercel Wrapped communicates with Vercel's authentication and API services. Your use of Vercel remains subject to Vercel's own terms and privacy policy. We do not sell your personal information or use it for targeted advertising.</p>
      <h2>6. Data retention</h2>
      <p>Dashboard information is fetched from Vercel when requested and is not intentionally retained in an application database in this version. Session cookies remain until they expire or you sign out.</p>
      <h2>7. Your choices</h2>
      <p>You may stop using the service, sign out, or uninstall/revoke Vercel Wrapped from your Vercel account at any time. Revoking access prevents future authorised API requests.</p>
      <h2>8. Contact</h2>
      <p>For privacy questions, contact <a href="mailto:adenix271@gmail.com" style={{ color: "#c5f467" }}>adenix271@gmail.com</a>.</p>
    </InfoPage>
  );
}
