import InfoPage from "@/app/components/info-page";

export const metadata = {
  title: "Terms of Use | Vercel Wrapped",
  description: "Terms governing the use of Vercel Wrapped.",
};

export default function TermsPage() {
  return (
    <InfoPage title="Terms of Use" description="Last updated: December 4, 2026. By using Vercel Wrapped, you agree to these terms.">
      <h2>1. The service</h2>
      <p>Vercel Wrapped is an independent, read-only developer recap that presents selected information from a user's authorised Vercel account. It is provided by AD3N1X and is not affiliated with or endorsed by Vercel, Inc.</p>
      <h2>2. Account authorisation</h2>
      <p>You must sign in with your own Vercel account and separately install Vercel Wrapped where required. You are responsible for reviewing the permissions shown by Vercel. The integration is designed to request read-only project and deployment access.</p>
      <h2>3. Acceptable use</h2>
      <p>You may use the service for lawful personal or professional purposes. You must not attempt to interfere with the service, access another person's account or data, bypass access controls, or misuse information returned by Vercel.</p>
      <h2>4. Data accuracy and availability</h2>
      <p>Statistics depend on the information and API access made available by Vercel. Results may be incomplete, delayed, or unavailable. The service is provided for informational and entertainment purposes and is not an official Vercel report.</p>
      <h2>5. Third-party services</h2>
      <p>Your use of Vercel is also governed by Vercel's applicable terms and policies. Vercel Wrapped does not control Vercel's platform, API availability, or account decisions.</p>
      <h2>6. No warranty</h2>
      <p>The service is provided on an “as is” and “as available” basis, to the extent permitted by applicable law. We do not guarantee uninterrupted operation, error-free results, or continuous compatibility with Vercel APIs.</p>
      <h2>7. Limitation</h2>
      <p>To the extent permitted by applicable law, AD3N1X is not liable for indirect or consequential loss arising from use of, or inability to use, this independent recap service.</p>
      <h2>8. Changes and termination</h2>
      <p>Features or these terms may change as the service develops. You can stop using the service and revoke its access through Vercel at any time.</p>
      <h2>9. Contact</h2>
      <p>Questions about these terms can be sent to <a href="mailto:adenix271@gmail.com" style={{ color: "#c5f467" }}>adenix271@gmail.com</a>.</p>
    </InfoPage>
  );
}
