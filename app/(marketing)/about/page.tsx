import { LegalPage } from "@/components/marketing/legal-page";
import { SITE } from "@/lib/site";

export const metadata = { title: "About us" };

export default function AboutPage() {
  return (
    <LegalPage title="About us">
      <section>
        <p>
          {SITE.name} helps students and freshers in India get shortlisted. We combine an
          ATS-focused resume analyzer, a live fresher job feed, a job-application tracker, timed
          practice quizzes, a curated 150-problem DSA sheet, and outreach templates — all in one
          place, at student-friendly prepaid prices.
        </p>
      </section>
      <section>
        <h2>What we offer</h2>
        <ul>
          <li>An AI-assisted resume review that scores your resume against a specific job description.</li>
          <li>A job feed refreshed every 12 hours from public job APIs.</li>
          <li>Practice quizzes, DSA tracking and spaced revision.</li>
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
