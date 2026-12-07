import { LegalPage } from "@/components/marketing/legal-page";
import { SITE } from "@/lib/site";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <section>
        <p>
          This policy explains what {SITE.legalName} (&quot;we&quot;) collects when you use{" "}
          {SITE.name}, and how it is used.
        </p>
      </section>
      <section>
        <h2>Information we collect</h2>
        <ul>
          <li>
            <strong>Account:</strong> your name and email address, and your profile picture if you
            sign in with Google. Passwords are stored only as a one-way cryptographic hash — we
            cannot read them.
          </li>
          <li>
            <strong>Content you provide:</strong> resume text extracted from PDFs you upload or
            paste, job descriptions, resume-builder entries, notes, quiz answers and DSA progress.
          </li>
          <li>
            <strong>Payments:</strong> payments are processed by Razorpay. We store order and
            payment identifiers and amounts, never your card, UPI PIN or bank details.
          </li>
          <li>
            <strong>Usage and diagnostics:</strong> basic logs and error reports needed to run and
            secure the Service.
          </li>
        </ul>
      </section>
      <section>
        <h2>How we use it</h2>
        <ul>
          <li>To provide the features you use, including generating your ATS report.</li>
          <li>To process payments, grant passes and prevent abuse of free scans.</li>
          <li>To maintain, secure and improve the Service.</li>
        </ul>
      </section>
      <section>
        <h2>AI processing</h2>
        <p>
          When you request an AI deep report, the resume text and job description are sent to our
          AI provider (OpenRouter and the model it routes to) to generate the report. We do not
          use your resume to advertise to you or sell it. The free local pre-check runs on our
          servers without any AI provider.
        </p>
      </section>
      <section>
        <h2>Sharing</h2>
        <p>
          We share data only with service providers needed to run the Service (hosting, database,
          Google sign-in, Razorpay, OpenRouter, email) and where required by law. If you enable your
          public portfolio, the details you choose to show are visible to anyone with the link. Your
          resume is only offered for download if you separately switch that on.
        </p>
      </section>
      <section>
        <h2>Retention and your choices</h2>
        <p>
          We keep your data while your account is active. You can ask us to delete your account and
          associated data by emailing us; some payment records may be kept as required for tax and
          accounting. You may also ask to access or correct your information.
        </p>
      </section>
      <section>
        <h2>Security</h2>
        <p>
          We use encrypted connections and access controls, but no system is perfectly secure.
          Please use a strong, unique password and keep your account secure.
        </p>
      </section>
      <section>
        <h2>Children</h2>
        <p>The Service is intended for users aged 18 and above, or minors using it with a guardian&apos;s consent.</p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>
          Privacy questions or requests:{" "}
          <a className="underline" href={`mailto:${SITE.supportEmail}`}>
            {SITE.supportEmail}
          </a>{" "}
          · {SITE.legalName}, {SITE.address}
        </p>
      </section>
    </LegalPage>
  );
}
