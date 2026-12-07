import Link from "next/link";
import {
  Briefcase,
  Code2,
  FileText,
  KanbanSquare,
  ListChecks,
  ScanSearch,
  UserRound,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SITE } from "@/lib/site";

const FEATURES = [
  {
    icon: ScanSearch,
    title: "AI ATS Resume Analyzer",
    body: "Instant free pre-check, then an AI deep report: ATS score, missing keywords, and 3 JD-tailored STAR bullets that never invent your numbers.",
  },
  {
    icon: Briefcase,
    title: "Live fresher job feed",
    body: "Intern and fresher roles synced every 12 hours from Adzuna, Jooble, Arbeitnow and Remotive. Save or check your ATS match in one click.",
  },
  {
    icon: KanbanSquare,
    title: "Application kanban",
    body: "Drag jobs from Saved to Applied, OA, Interview and Offer — with the JD and your notes on every card.",
  },
  {
    icon: ListChecks,
    title: "Timed OA quiz arena",
    body: "20-minute quizzes across DSA, Core CS, Java/Spring, JavaScript/React and SQL & Aptitude, with topic-wise accuracy.",
  },
  {
    icon: Code2,
    title: "DSA 150 sheet",
    body: "150 company-tagged problems grouped by pattern, with notes and a 3 / 7 / 15-day spaced revision queue.",
  },
  {
    icon: FileText,
    title: "ATS resume builder",
    body: "Single-column, selectable-text PDFs generated in your browser. Recruiter-friendly by construction.",
  },
  {
    icon: Wrench,
    title: "Outreach toolkit",
    body: "Cold-email and referral templates, 50 HR/STAR answer scripts, and a CGPA-to-percentage eligibility checker.",
  },
  {
    icon: UserRound,
    title: "Proof-of-prep portfolio",
    body: "A public page with your solved count, badges and quiz accuracy — made to be shared on LinkedIn.",
  },
];

export default function MarketingHomePage() {
  return (
    <main>
      <section className="mx-auto max-w-3xl space-y-6 px-4 py-20 text-center sm:py-28">
        <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          For Indian students & freshers
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Get past the ATS. Get the interview.
        </h1>
        <p className="text-lg text-muted-foreground">{SITE.tagline}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button size="lg" render={<Link href="/register" />}>
            Start free
          </Button>
          <Button size="lg" variant="outline" render={<Link href="/pricing" />}>
            See pricing
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Your first AI resume scan is free. Passes start at ₹79 — no subscription.
        </p>
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-4 pb-20 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <Card key={f.title}>
            <CardHeader>
              <f.icon className="size-5 text-muted-foreground" aria-hidden />
              <CardTitle className="text-base">{f.title}</CardTitle>
              <CardDescription>{f.body}</CardDescription>
            </CardHeader>
            <CardContent />
          </Card>
        ))}
      </section>
    </main>
  );
}
