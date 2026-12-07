"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TemplateEngine } from "@/components/toolkit/template-engine";
import { StarKit } from "@/components/toolkit/star-kit";
import { CgpaCalculator } from "@/components/toolkit/cgpa-calculator";
import type { StarCategory, StarQuestion, Template } from "@/lib/toolkit/templates";

type Props = {
  isPro: boolean;
  templates: Template[];
  lockedTemplateCount: number;
  starQuestions: StarQuestion[];
  lockedStarCount: number;
  scaffolds: Record<StarCategory, string>;
};

export function UpgradeNote({ children }: { children: React.ReactNode }) {
  return (
    <Card className="border-warning/50">
      <CardContent className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-sm">
          <Lock className="size-4 shrink-0" /> {children}
        </p>
        <Button size="sm" render={<Link href="/dashboard/billing" />}>
          Unlock with Pro
        </Button>
      </CardContent>
    </Card>
  );
}

export function ToolkitTabs(props: Props) {
  return (
    <Tabs defaultValue="templates">
      <TabsList>
        <TabsTrigger value="templates">Email & referral</TabsTrigger>
        <TabsTrigger value="star">HR / STAR answers</TabsTrigger>
        <TabsTrigger value="cgpa">CGPA calculator</TabsTrigger>
      </TabsList>

      <TabsContent value="templates" className="space-y-4 pt-4">
        <TemplateEngine templates={props.templates} />
        {props.lockedTemplateCount > 0 && (
          <UpgradeNote>
            {props.lockedTemplateCount} company-specific referral templates (Amazon, Microsoft,
            Google, service-based, product startups) are on Pro.
          </UpgradeNote>
        )}
      </TabsContent>

      <TabsContent value="star" className="space-y-4 pt-4">
        <StarKit questions={props.starQuestions} scaffolds={props.scaffolds} />
        {props.lockedStarCount > 0 && (
          <UpgradeNote>
            Unlock the remaining {props.lockedStarCount} of the top 50 HR & behavioural questions
            with STAR scaffolds on Pro.
          </UpgradeNote>
        )}
      </TabsContent>

      <TabsContent value="cgpa" className="pt-4">
        <CgpaCalculator />
      </TabsContent>
    </Tabs>
  );
}
