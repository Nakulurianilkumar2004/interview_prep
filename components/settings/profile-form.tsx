"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Profile = {
  username: string;
  isPublic: boolean;
  showResume: boolean;
  headline: string;
  college: string;
  githubUsername: string;
  leetcodeUsername: string;
  linkedinUrl: string;
};

export function ProfileForm({ initial, appUrl }: { initial: Profile; appUrl: string }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [savedUsername, setSavedUsername] = useState(initial.username);

  const set = <K extends keyof Profile>(key: K, value: Profile[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/v1/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not save");
        return;
      }
      setSavedUsername(form.username.toLowerCase());
      toast.success("Profile saved");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save}>
      <Card>
        <CardContent className="space-y-4 py-5">
          <div className="space-y-1.5">
            <Label htmlFor="username">Username</Label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{appUrl || ""}/u/</span>
              <Input
                id="username"
                value={form.username}
                onChange={(e) => set("username", e.target.value)}
                placeholder="your-name"
                required
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="headline">Headline</Label>
              <Input id="headline" value={form.headline} onChange={(e) => set("headline", e.target.value)} placeholder="Final-year CSE · aspiring SDE" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="college">College</Label>
              <Input id="college" value={form.college} onChange={(e) => set("college", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="github">GitHub username</Label>
              <Input id="github" value={form.githubUsername} onChange={(e) => set("githubUsername", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="leetcode">LeetCode username</Label>
              <Input id="leetcode" value={form.leetcodeUsername} onChange={(e) => set("leetcodeUsername", e.target.value)} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="linkedin">LinkedIn URL</Label>
              <Input id="linkedin" value={form.linkedinUrl} onChange={(e) => set("linkedinUrl", e.target.value)} placeholder="https://linkedin.com/in/you" />
            </div>
          </div>

          <label className="flex items-start gap-3 rounded-lg border p-3 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-4"
              checked={form.isPublic}
              onChange={(e) => set("isPublic", e.target.checked)}
            />
            <span>
              <span className="font-medium">Make my portfolio public</span>
              <span className="block text-xs text-muted-foreground">
                Anyone with the link can see your name, DSA stats, badges and quiz accuracy.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-3 rounded-lg border p-3 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-4"
              checked={form.showResume}
              onChange={(e) => set("showResume", e.target.checked)}
            />
            <span>
              <span className="font-medium">Offer my builder resume for download</span>
              <span className="block text-xs text-muted-foreground">
                Your resume includes the email and phone you entered — anyone who visits your public
                page will be able to download it. Leave off if you&apos;d rather not share them.
              </span>
            </span>
          </label>

          <div className="flex items-center justify-between gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
            {savedUsername && form.isPublic && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                render={<a href={`/u/${savedUsername}`} target="_blank" rel="noopener noreferrer" />}
              >
                View public page <ExternalLink className="size-3.5" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
