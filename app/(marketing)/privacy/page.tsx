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
            paste, job descriptions, resume-builder entries, notes, interview answers, aptitude test results, DSA progress and the profile details you add (such as phone and college).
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
          AI provider (Google, through the Gemini API) to generate the report. Under Google’s
          terms for its free service, Google may use this content to improve its products, and
          human reviewers may read it. We do not use your resume to advertise to you or sell it. The free local pre-check runs on our
          servers without any AI provider.
        </p>
      </section>
      <section>
        <h2>Mock interview</h2>
        <p>
          If you upload a resume for an interview, we remove email addresses, links, phone numbers and
          your account name, send the rest to Google to write the questions, and do not store the file.
          We save your interview questions, the text of your answers and your report. Your answers are
          sent to Google in the same way as described above. If you speak your answers, your browser
          turns speech into text and may send the audio to the browser maker to do so. We never receive
          or store your audio.
        </p>
      </section>
      <section>
        <h2>Sharing</h2>
        <p>
          We share data only with service providers needed to run the Service (hosting, database,
          Google sign-in, Razorpay, Google Gemini, email) and where required by law.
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
