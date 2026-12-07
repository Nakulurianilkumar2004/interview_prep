"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Bookmark, ExternalLink, ScanSearch, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type FeedPosting = {
  id: string;
  source: string;
  title: string;
  company: string | null;
  location: string | null;
  remote: boolean | null;
  salaryMin: number | null;
  salaryMax: number | null;
  url: string | null;
  datePosted: string;
  hasDescription: boolean;
};

const SOURCE_LABEL: Record<string, string> = {
  ADZUNA: "Adzuna",
  JOOBLE: "Jooble",
  ARBEITNOW: "Arbeitnow",
  REMOTIVE: "Remotive",
};

function relativeDate(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / (24 * 60 * 60 * 1000));
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  return `${days}d ago`;
}

function formatSalary(min: number | null, max: number | null): string | null {
  if (!min && !max) return null;
  const fmt = (n: number) => (n >= 100000 ? `${(n / 100000).toFixed(1)}L` : `${Math.round(n / 1000)}k`);
  if (min && max) return `₹${fmt(min)}–${fmt(max)}`;
  return `₹${fmt((min ?? max)!)}`;
}

export function JobFeed({
  postings,
  activeFilters,
}: {
  postings: FeedPosting[];
  activeFilters: { source: string | null; remoteOnly: boolean; search: string };
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(activeFilters.search);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  function applyFilters(next: { source?: string | null; remote?: boolean; q?: string }) {
    const params = new URLSearchParams(searchParams.toString());
    if (next.source !== undefined) {
      if (next.source) params.set("source", next.source);
      else params.delete("source");
    }
    if (next.remote !== undefined) {
      if (next.remote) params.set("remote", "1");
      else params.delete("remote");
    }
    if (next.q !== undefined) {
      if (next.q) params.set("q", next.q);
      else params.delete("q");
    }
    router.push(`/dashboard/jobs?${params.toString()}`);
  }

  async function saveToKanban(postingId: string) {
    setSavingId(postingId);
    try {
      const res = await fetch("/api/v1/jobs/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobPostingId: postingId, status: "SAVED" }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not save");
        return;
      }
      setSavedIds((prev) => new Set(prev).add(postingId));
      toast.success("Saved to your kanban");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <form
          className="relative flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            applyFilters({ q: search });
          }}
        >
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or company"
            className="pl-8"
          />
        </form>
        <Select
          value={activeFilters.source ?? "all"}
          onValueChange={(v) => applyFilters({ source: v === "all" ? null : v })}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="All sources" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All sources</SelectItem>
            {Object.entries(SOURCE_LABEL).map(([k, v]) => (
              <SelectItem key={k} value={k}>
                {v}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant={activeFilters.remoteOnly ? "default" : "outline"}
          onClick={() => applyFilters({ remote: !activeFilters.remoteOnly })}
        >
          Remote
        </Button>
      </div>

      {postings.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No postings match these filters yet. The feed syncs every 12 hours.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {postings.map((p) => {
            const salary = formatSalary(p.salaryMin, p.salaryMax);
            const saved = savedIds.has(p.id);
            return (
              <Card key={p.id}>
                <CardContent className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{p.title}</span>
                      {p.remote && <Badge variant="success">Remote</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {[p.company, p.location].filter(Boolean).join(" · ")}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline">{SOURCE_LABEL[p.source] ?? p.source}</Badge>
                      <span>{relativeDate(p.datePosted)}</span>
                      {salary && <span>{salary}</span>}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {p.hasDescription && (
                      <Button
                        size="sm"
                        variant="outline"
                        render={<Link href={`/dashboard/ats?jd=${p.id}`} />}
                      >
                        <ScanSearch className="size-3.5" /> ATS match
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant={saved ? "secondary" : "default"}
                      disabled={saved || savingId === p.id}
                      onClick={() => saveToKanban(p.id)}
                    >
                      <Bookmark className="size-3.5" /> {saved ? "Saved" : "Save"}
                    </Button>
                    {p.url && (
                      <Button
                        size="icon"
                        variant="ghost"
                        render={<a href={p.url} target="_blank" rel="noopener noreferrer" />}
                      >
                        <ExternalLink className="size-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
