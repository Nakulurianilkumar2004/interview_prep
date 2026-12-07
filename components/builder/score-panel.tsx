"use client";

import { Check, CircleAlert, MinusCircle, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScoreRing, TONE_SOFT_BG, TONE_TEXT } from "@/components/ats/score-ring";
import { scoreBand } from "@/lib/ats/score";
import type { BuilderCheck, BuilderScore } from "@/lib/builder/score";
import { cn } from "@/lib/utils";

export const ATS_TARGET = 70;

type Props = {
  result: BuilderScore;
  jd: string;
  onJd: (v: string) => void;
  onFix: (section: NonNullable<BuilderCheck["section"]>) => void;
};

export function ScorePanel({ result, jd, onJd, onFix }: Props) {
  const band = scoreBand(result.score);
  const reached = result.score >= ATS_TARGET;
  const failing = result.checks.filter((c) => !c.passed && !c.skipped).sort((a, b) => b.max - b.earned - (a.max - a.earned));
  const passing = result.checks.filter((c) => c.passed);
  const skipped = result.checks.filter((c) => c.skipped);

  return (
    <div className="space-y-5">
      <div className={cn("flex items-center gap-4 rounded-2xl p-4", TONE_SOFT_BG[band.tone])}>
        <ScoreRing value={result.score} size={96} stroke={9} unit="" />
        <div className="min-w-0 space-y-1">
          <p className={cn("text-lg font-semibold", TONE_TEXT[band.tone])}>{band.label}</p>
          <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
            <Target className="mt-0.5 size-4 shrink-0" />
            {reached ? `Above the ${ATS_TARGET}+ target — ready to apply.` : `${ATS_TARGET - result.score} more points to reach ${ATS_TARGET}+.`}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="builder-jd" className="text-sm font-semibold">
          Tailor to a job <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="builder-jd"
          value={jd}
          onChange={(e) => onJd(e.target.value)}
          placeholder="Paste the job description to see which of its skills your resume is missing."
          className="max-h-48 min-h-24 text-base md:text-xs"
        />
        {result.missingKeywords.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-destructive">Missing from your resume</p>
            <div className="flex flex-wrap gap-1.5">
              {result.missingKeywords.slice(0, 14).map((k) => (
                <span key={k} className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs text-destructive">
                  {k}
                </span>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">Only add skills you genuinely have — interviewers will ask.</p>
          </div>
        )}
        {result.matchedKeywords.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {result.matchedKeywords.map((k) => (
              <span key={k} className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs text-success">
                <Check className="size-3" /> {k}
              </span>
            ))}
          </div>
        )}
      </div>

      {failing.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">
            What to improve <span className="font-normal text-muted-foreground">({failing.length})</span>
          </h3>
          <ul className="space-y-2">
            {failing.map((c) => (
              <li key={c.id} className="rounded-xl border p-3">
                <div className="flex items-start gap-2">
                  <CircleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="text-sm font-medium">
                      {c.label} <span className="font-normal text-muted-foreground">· +{c.max - c.earned} pts</span>
                    </p>
                    <p className="text-xs text-muted-foreground">{c.detail}</p>
                    {c.fix && <p className="text-xs">{c.fix}</p>}
                  </div>
                </div>
                {c.section && c.section !== "job" && (
                  <Button size="sm" variant="outline" className="mt-2 ml-6" onClick={() => onFix(c.section!)}>
                    Fix this
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-2">
        <h3 className="text-sm font-semibold">
          Looking good <span className="font-normal text-muted-foreground">({passing.length})</span>
        </h3>
        <ul className="space-y-1.5">
          {passing.map((c) => (
            <li key={c.id} className="flex items-start gap-2 text-sm">
              <Check className="mt-0.5 size-4 shrink-0 text-success" />
              <span>
                <span className="font-medium">{c.label}</span>
                <span className="block text-xs text-muted-foreground">{c.detail}</span>
              </span>
            </li>
          ))}
          {skipped.map((c) => (
            <li key={c.id} className="flex items-start gap-2 text-sm text-muted-foreground">
              <MinusCircle className="mt-0.5 size-4 shrink-0" />
              <span>
                <span className="font-medium">{c.label}</span>
                <span className="block text-xs">{c.detail}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs text-muted-foreground">
        This is a free instant estimate from the text your PDF will contain. For an AI review of a finished resume, use the ATS Scanner.
      </p>
    </div>
  );
}
