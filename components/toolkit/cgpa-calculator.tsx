"use client";

import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { convertCgpa, UNIVERSITIES, type UniversityId } from "@/lib/toolkit/cgpa";

export function CgpaCalculator() {
  const [university, setUniversity] = useState<UniversityId>("JNTUH");
  const [cgpaInput, setCgpaInput] = useState("");

  const cgpa = Number(cgpaInput);
  const valid = cgpaInput !== "" && Number.isFinite(cgpa) && cgpa > 0 && cgpa <= 10;
  const result = valid ? convertCgpa(university, cgpa) : null;

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle className="text-base">CGPA → percentage & eligibility</CardTitle>
        <CardDescription>
          Check your CGPA against the common 60% / 65% / 7.5 CGPA company cutoffs.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>University</Label>
            <Select value={university} onValueChange={(v) => v && setUniversity(v as UniversityId)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {UNIVERSITIES.map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cgpa">CGPA (out of 10)</Label>
            <Input
              id="cgpa"
              inputMode="decimal"
              value={cgpaInput}
              onChange={(e) => setCgpaInput(e.target.value)}
              placeholder="e.g. 8.2"
            />
          </div>
        </div>

        {cgpaInput !== "" && !valid && (
          <p className="text-sm text-destructive">Enter a CGPA between 0 and 10.</p>
        )}

        {result && (
          <div className="space-y-3 rounded-lg border p-4">
            <div>
              <p className="text-3xl font-bold tabular-nums">{result.percentage.toFixed(2)}%</p>
              <p className="text-xs text-muted-foreground">Formula used: {result.formulaText}</p>
            </div>
            <div className="space-y-1.5">
              {result.checks.map((c) => (
                <div key={c.label} className="flex items-center gap-2 text-sm">
                  {c.passed ? (
                    <CheckCircle2 className="size-4 text-success" />
                  ) : (
                    <XCircle className="size-4 text-destructive" />
                  )}
                  <span>{c.label}</span>
                  <span className="text-muted-foreground">{c.passed ? "— eligible" : "— below cutoff"}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Conversion formulas are the commonly used ones and universities can revise them. For
              applications, quote the figure on your official marks memo or confirm the formula with
              your college.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
