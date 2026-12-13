import { LegalPage } from "@/components/marketing/legal-page";
import { SITE } from "@/lib/site";

export const metadata = { title: "About us" };

export default function AboutPage() {
  return (
    <LegalPage title="About us">
      <section>
        <p>
          {SITE.name} helps students and freshers in India get shortlisted. We combine an
          ATS-focused resume analyzer, mock interviews, a resume builder and a curated sheet of 200+ DSA problems — all
          in one place, at student-friendly prepaid prices.
        </p>
      </section>
      <section>
        <h2>What we offer</h2>
        <ul>
          <li>An AI-assisted resume review that scores your resume against a specific job description.</li>
          <li>Mock interviews based on your resume, with scored feedback.</li>
          <li>DSA tracking and spaced revision.</li>
          <li>A resume builder that produces ATS-friendly PDFs in your browser.</li>
        </ul>
      </section>
      <section>
        <h2>Who runs this</h2>
        <p>
          {SITE.name} is operated by {SITE.legalName}, {SITE.address}.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>
          Questions or feedback? Email us at{" "}
          <a className="underline" href={`mailto:${SITE.supportEmail}`}>
            {SITE.supportEmail}
          </a>
          .
        </p>
      </section>
    </LegalPage>
  );
}
