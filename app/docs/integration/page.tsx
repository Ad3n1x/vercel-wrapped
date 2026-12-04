import InfoPage from "@/app/components/info-page";

export const metadata = {
  title: "Integration Documentation | Vercel Wrapped",
  description: "Installation, permissions, and connection details for Vercel Wrapped.",
};

export default function IntegrationDocsPage() {
  return (
    <InfoPage title="Integration documentation" description="How Vercel Wrapped connects to Vercel and which permissions it uses.">
      <h2>What the integration does</h2>
      <p>Vercel Wrapped reads project and deployment information to create a year-in-review dashboard. It is designed to be read-only.</p>
      <h2>Install and connect</h2>
      <ol>
        <li>Sign in to Vercel Wrapped using the existing Sign in with Vercel button.</li>
        <li>Install Vercel Wrapped from the Vercel Integrations directory for your personal account or the intended team.</li>
        <li>Approve the read-only permissions requested by the integration.</li>
        <li>Return to Vercel Wrapped and reload your dashboard.</li>
      </ol>
      <h2>Required integration settings</h2>
      <ul>
        <li><strong>Integration Configuration:</strong> None required for the current flow</li>
        <li><strong>Projects:</strong> Read</li>
        <li><strong>Deployments:</strong> Read</li>
        <li><strong>Current User:</strong> None required for the current dashboard; identity comes from Sign in with Vercel.</li>
        <li><strong>Write permissions:</strong> Not required.</li>
      </ul>
      <h2>Redirect URL</h2>
      <p>Set the Integration Redirect URL to:</p>
      <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", background: "#11131a", border: "1px solid #252833", padding: 16, borderRadius: 8, color: "#c5f467" }}>https://vercel-wrapped-github.vercel.app/api/integrations/vercel/callback</pre>
      <h2>Server environment variables</h2>
      <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", background: "#11131a", border: "1px solid #252833", padding: 16, borderRadius: 8 }}>VERCEL_INTEGRATION_CLIENT_ID=\nVERCEL_INTEGRATION_CLIENT_SECRET=\nVERCEL_INTEGRATION_REDIRECT_URI=https://vercel-wrapped-github.vercel.app/api/integrations/vercel/callback</pre>
      <p>Keep the integration secret server-side. Do not put it in a NEXT_PUBLIC variable or expose it in client-side code.</p>
      <h2>Token handling</h2>
      <p>The installation callback exchanges Vercel's one-time code and stores the installation identifier in a signed, HTTP-only cookie. When dashboard data is requested, the server obtains a short-lived access token using the client_credentials grant and the installation identifier. The access token is never sent to the browser.</p>
      <h2>Team installations</h2>
      <p>If the integration is installed on a team, the server includes that team ID when requesting team-owned projects and deployments. Install it on the account or team that owns the data you want to include.</p>
      <h2>Disconnect</h2>
      <p>Use Sign out to clear the local session. To revoke the integration itself, uninstall Vercel Wrapped from the relevant Vercel account or team.</p>
    </InfoPage>
  );
}
