import InfoPage from "@/app/components/info-page";

export const metadata = {
  title: "Support | Vercel Wrapped",
  description: "Get help with Vercel Wrapped.",
};

export default function SupportPage() {
  return (
    <InfoPage title="How can we help?" description="Support for connecting your Vercel account and viewing your developer recap.">
      <h2>Contact</h2>
      <p>For help, bug reports, or questions about Vercel Wrapped, email <a href="mailto:adenix271@gmail.com?subject=Vercel%20Wrapped%20Support" style={{ color: "#c5f467" }}>adenix271@gmail.com</a>.</p>
      <h2>Common issues</h2>
      <h3>Identity connected, but project access is missing</h3>
      <p>Sign-in and Integration installation are separate. Install Vercel Wrapped from Vercel's Integrations area and approve the requested read-only Projects and Deployments permissions.</p>
      <h3>Projects or deployments are not appearing</h3>
      <p>Confirm that you installed the integration on the correct personal account or team and that the relevant projects are included in its access. Team installations are scoped to the selected team.</p>
      <h3>Access was revoked or the installation expired</h3>
      <p>Reconnect your Vercel identity and reinstall or reauthorise the integration if necessary.</p>
      <h2>Useful links</h2>
      <ul>
        <li><a href="/docs/integration" style={{ color: "#c5f467" }}>Vercel Integration setup guide</a></li>
        <li><a href="/privacy" style={{ color: "#c5f467" }}>Privacy Policy</a></li>
        <li><a href="/terms" style={{ color: "#c5f467" }}>Terms of Use</a></li>
      </ul>
    </InfoPage>
  );
}
