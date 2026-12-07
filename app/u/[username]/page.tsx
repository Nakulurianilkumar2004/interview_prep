import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Award, Code2, ExternalLink, Flame, ListChecks } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getPublicPortfolio } from "@/services/portfolio.service";
import { formatBadgeLabel, type DsaBadgeType } from "@/components/dsa/badge-info";
import { ResumeDownloadButton } from "@/components/portfolio/resume-download-button";
import { SITE } from "@/lib/site";

type Params = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { username } = await params;
  const portfolio = await getPublicPortfolio(username.toLowerCase());
  if (!portfolio) return { title: "Portfolio not found" };

  const name = portfolio.user?.name ?? username;
  const description = `${name} has solved ${portfolio.dsa.solvedCount} DSA problems${
    portfolio.quiz.accuracyPercent !== null ? ` with ${portfolio.quiz.accuracyPercent}% quiz accuracy` : ""
  } on ${SITE.name}.`;
  return {
    title: `${name} — Proof of Prep`,
    description,
    openGraph: { title: `${name} — Proof of Prep`, description, type: "profile" },
  };
}

export default async function PublicPortfolioPage({ params }: Params) {
  const { username } = await params;
  const portfolio = await getPublicPortfolio(username.toLowerCase());
  if (!portfolio) notFound();

  const { profile, user, dsa, badges, quiz, resume } = portfolio;
  const name = user?.name ?? username;

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-12">
      <header className="space-y-1 text-center">
        <h1 className="text-3xl font-bold tracking-tight">{name}</h1>
        {profile.headline && <p className="text-muted-foreground">{profile.headline}</p>}
        {profile.college && <p className="text-sm text-muted-foreground">{profile.college}</p>}
      </header>

      <div className="grid grid-cols-3 gap-3">
        <Stat icon={Code2} value={`${dsa.solvedCount}`} label="DSA solved" />
        <Stat icon={Flame} value={`${dsa.longestStreak}d`} label="best streak" />
        <Stat
          icon={ListChecks}
          value={quiz.accuracyPercent !== null ? `${quiz.accuracyPercent}%` : "—"}
          label={`quiz accuracy${quiz.attempts ? ` · ${quiz.attempts} quizzes` : ""}`}
        />
      </div>

      <Card>
        <CardContent className="grid grid-cols-3 gap-3 py-4 text-center">
          <Difficulty label="Easy" value={dsa.byDifficulty.EASY} />
          <Difficulty label="Medium" value={dsa.byDifficulty.MEDIUM} />
          <Difficulty label="Hard" value={dsa.byDifficulty.HARD} />
        </CardContent>
      </Card>

      {badges.length > 0 && (
        <Card>
          <CardContent className="space-y-2 py-4">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Award className="size-4" /> Badges
            </p>
            <div className="flex flex-wrap gap-2">
              {badges.map((b) => (
                <Badge key={`${b.badgeType}-${b.topic}`} variant="secondary">
                  {formatBadgeLabel(b.badgeType as DsaBadgeType, b.topic)}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap justify-center gap-2">
        {profile.githubUsername && (
          <ExternalButton href={`https://github.com/${profile.githubUsername}`} label="GitHub" />
        )}
        {profile.leetcodeUsername && (
          <ExternalButton href={`https://leetcode.com/u/${profile.leetcodeUsername}/`} label="LeetCode" />
        )}
        {profile.linkedinUrl && <ExternalButton href={profile.linkedinUrl} label="LinkedIn" />}
        {resume && <ResumeDownloadButton data={resume.data} templateId={resume.templateId} design={resume.design} />}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Progress tracked on {SITE.name}. Stats reflect problems the student marked solved.
      </p>
    </main>
  );
}

function Stat({
  icon: Icon,
  value,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  value: string;
  label: string;
}) {
  return (
    <Card>
      <CardContent className="space-y-1 py-4 text-center">
        <Icon className="mx-auto size-4 text-muted-foreground" />
        <p className="text-2xl font-bold tabular-nums">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );
}

function Difficulty({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function ExternalButton({ href, label }: { href: string; label: string }) {
  return (
    <Button
      variant="outline"
      render={<a href={href} target="_blank" rel="noopener noreferrer nofollow" />}
    >
      {label} <ExternalLink className="size-3.5" />
    </Button>
  );
}
