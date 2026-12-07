"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { StarCategory, StarQuestion } from "@/lib/toolkit/templates";

export function StarKit({
  questions,
  scaffolds,
}: {
  questions: StarQuestion[];
  scaffolds: Record<StarCategory, string>;
}) {
  const [category, setCategory] = useState("all");
  const [openId, setOpenId] = useState<number | null>(null);

  const categories = [...new Set(questions.map((q) => q.category))];
  const visible = category === "all" ? questions : questions.filter((q) => q.category === category);

  return (
    <div className="space-y-3">
      <Select value={category} onValueChange={(v) => v && setCategory(v)}>
        <SelectTrigger className="w-full sm:w-64">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All categories</SelectItem>
          {categories.map((c) => (
            <SelectItem key={c} value={c}>
              {c}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {visible.map((q) => {
        const open = openId === q.id;
        return (
          <Card key={q.id}>
            <CardContent className="py-3">
              <button
                type="button"
                className="flex w-full items-start justify-between gap-3 text-left"
                onClick={() => setOpenId(open ? null : q.id)}
              >
                <span className="text-sm font-medium">
                  {q.id}. {q.question}
                </span>
                <Badge variant="outline" className="shrink-0 text-[10px]">
                  {q.category}
                </Badge>
              </button>
              {open && (
                <div className="mt-3 space-y-2 border-t pt-3 text-sm">
                  <p>
                    <span className="font-medium">What they&apos;re testing: </span>
                    <span className="text-muted-foreground">{q.tip}</span>
                  </p>
                  <p>
                    <span className="font-medium">Answer structure: </span>
                    <span className="text-muted-foreground">{scaffolds[q.category]}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Use your own real experience — interviewers can tell a memorized story.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
