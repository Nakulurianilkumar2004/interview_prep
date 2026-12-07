"use client";

import { useId } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LIMITS } from "@/lib/builder/limits";
import type { ResumeData } from "@/lib/builder/types";

type Patch = (update: (d: ResumeData) => ResumeData) => void;

function Field({
  label,
  value,
  onChange,
  placeholder,
  type,
  autoComplete,
  max = LIMITS.short,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
  max?: number;
}) {
  const id = useId();
  return (
    <div className="min-w-0 space-y-1">
      <Label htmlFor={id} className="text-xs">
        {label}
      </Label>
      <Input id={id} type={type} autoComplete={autoComplete} maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

function Bullets({ label, value, onChange, placeholder }: { label: string; value: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const id = useId();
  const filled = value.filter((b) => b.trim()).length;
  return (
    <div className="space-y-1">
      <Label htmlFor={id} className="flex justify-between text-xs">
        <span>{label}</span>
        <span className={filled >= LIMITS.bullets ? "text-warning" : "text-muted-foreground"}>
          {filled}/{LIMITS.bullets}
        </span>
      </Label>
      <Textarea
        id={id}
        value={value.join("\n")}
        // Stop at the limits the save API enforces, so nothing typed is ever lost.
        onChange={(e) => onChange(e.target.value.split("\n").slice(0, LIMITS.bullets).map((l) => l.slice(0, LIMITS.bullet)))}
        className="min-h-24 text-base md:text-sm"
        placeholder={placeholder}
      />
    </div>
  );
}

const GRID = "grid grid-cols-1 gap-3 sm:grid-cols-2";

export function ContentEditor({ data, patch }: { data: ResumeData; patch: Patch }) {
  return (
    <div className="space-y-4">
      <Card id="sec-contact" className="scroll-mt-24">
        <CardHeader>
          <CardTitle className="text-base">Contact</CardTitle>
        </CardHeader>
        <CardContent className={GRID}>
          {(
            [
              ["name", "Full name", "name", "text"],
              ["email", "Email", "email", "email"],
              ["phone", "Phone", "tel", "tel"],
              ["location", "City, State", "address-level2", "text"],
              ["linkedin", "LinkedIn URL", "off", "text"],
              ["github", "GitHub URL", "off", "text"],
            ] as const
          ).map(([key, label, ac, type]) => (
            <Field
              key={key}
              label={label}
              type={type}
              autoComplete={ac}
              placeholder={key === "linkedin" ? "linkedin.com/in/yourname" : key === "github" ? "github.com/yourname" : undefined}
              max={key === "phone" ? LIMITS.phone : key === "linkedin" || key === "github" ? LIMITS.url : LIMITS.short}
              value={data.contact[key]}
              onChange={(v) => patch((d) => ({ ...d, contact: { ...d.contact, [key]: v } }))}
            />
          ))}
        </CardContent>
      </Card>

      <Card id="sec-summary" className="scroll-mt-24">
        <CardHeader>
          <CardTitle className="text-base">Summary <span className="text-xs font-normal text-muted-foreground">(optional)</span></CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <Textarea
            aria-label="Summary"
            value={data.summary}
            onChange={(e) => patch((d) => ({ ...d, summary: e.target.value }))}
            placeholder="2 lines: who you are, your strongest skills, the role you want."
            maxLength={LIMITS.summary}
            className="min-h-20 text-base md:text-sm"
          />
          <p className="text-right text-xs text-muted-foreground">{data.summary.length}/{LIMITS.summary}</p>
        </CardContent>
      </Card>

      <Card id="sec-education" className="scroll-mt-24">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Education</CardTitle>
          <Button size="sm" variant="outline" disabled={data.education.length >= LIMITS.education} onClick={() => patch((d) => ({ ...d, education: [...d.education, { school: "", degree: "", period: "", score: "" }] }))}>
            <Plus className="size-3.5" /> Add
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.education.map((e, i) => (
            <div key={i} className={`${GRID} rounded-lg border p-3`}>
              <Field label="College" value={e.school} onChange={(v) => patch((d) => { d.education[i].school = v; return d; })} />
              <Field label="Degree" value={e.degree} placeholder="B.Tech Computer Science" onChange={(v) => patch((d) => { d.education[i].degree = v; return d; })} />
              <Field label="Period" max={LIMITS.period} value={e.period} placeholder="2022 – 2026" onChange={(v) => patch((d) => { d.education[i].period = v; return d; })} />
              <Field label="CGPA / %" max={LIMITS.period} value={e.score} placeholder="CGPA: 8.4" onChange={(v) => patch((d) => { d.education[i].score = v; return d; })} />
              {data.education.length > 1 && (
                <Button size="sm" variant="ghost" className="text-destructive sm:col-span-2" onClick={() => patch((d) => ({ ...d, education: d.education.filter((_, j) => j !== i) }))}>
                  <Trash2 className="size-3.5" /> Remove
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card id="sec-skills" className="scroll-mt-24">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Skills</CardTitle>
          <Button size="sm" variant="outline" disabled={data.skills.length >= LIMITS.skillRows} onClick={() => patch((d) => ({ ...d, skills: [...d.skills, { label: "", items: "" }] }))}>
            <Plus className="size-3.5" /> Add
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.skills.map((s, i) => (
            <div key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
              <Field label="Category" max={LIMITS.skillLabel} value={s.label} placeholder="Languages" onChange={(v) => patch((d) => { d.skills[i].label = v; return d; })} />
              <div className="order-last col-span-2 sm:order-none sm:col-span-1">
                <Field label="Skills" max={LIMITS.skillItems} value={s.items} placeholder="Java, Python, SQL" onChange={(v) => patch((d) => { d.skills[i].items = v; return d; })} />
              </div>
              <Button size="icon" variant="ghost" aria-label="Remove skill row" onClick={() => patch((d) => ({ ...d, skills: d.skills.filter((_, j) => j !== i) }))}>
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card id="sec-projects" className="scroll-mt-24">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Projects</CardTitle>
          <Button size="sm" variant="outline" disabled={data.projects.length >= LIMITS.projects} onClick={() => patch((d) => ({ ...d, projects: [...d.projects, { name: "", link: "", tech: "", bullets: [""] }] }))}>
            <Plus className="size-3.5" /> Add
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.projects.map((p, i) => (
            <div key={i} className="space-y-3 rounded-lg border p-3">
              <div className={GRID}>
                <Field label="Project name" value={p.name} onChange={(v) => patch((d) => { d.projects[i].name = v; return d; })} />
                <Field label="Tech stack" max={LIMITS.tech} value={p.tech} placeholder="React, Node.js" onChange={(v) => patch((d) => { d.projects[i].tech = v; return d; })} />
                <div className="sm:col-span-2">
                  <Field label="Link" max={LIMITS.url} value={p.link} placeholder="github.com/you/project" onChange={(v) => patch((d) => { d.projects[i].link = v; return d; })} />
                </div>
              </div>
              <Bullets label="Bullets (one per line)" value={p.bullets} placeholder="Built X using Y, which achieved Z" onChange={(v) => patch((d) => { d.projects[i].bullets = v; return d; })} />
              <Button size="sm" variant="ghost" className="text-destructive" onClick={() => patch((d) => ({ ...d, projects: d.projects.filter((_, j) => j !== i) }))}>
                <Trash2 className="size-3.5" /> Remove
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card id="sec-experience" className="scroll-mt-24">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Experience / Internships</CardTitle>
          <Button size="sm" variant="outline" disabled={data.experience.length >= LIMITS.experience} onClick={() => patch((d) => ({ ...d, experience: [...d.experience, { company: "", role: "", period: "", bullets: [""] }] }))}>
            <Plus className="size-3.5" /> Add
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.experience.length === 0 && <p className="text-xs text-muted-foreground">No experience yet? Skip this — projects carry a fresher resume.</p>}
          {data.experience.map((x, i) => (
            <div key={i} className="space-y-3 rounded-lg border p-3">
              <div className={GRID}>
                <Field label="Company" value={x.company} onChange={(v) => patch((d) => { d.experience[i].company = v; return d; })} />
                <Field label="Role" value={x.role} onChange={(v) => patch((d) => { d.experience[i].role = v; return d; })} />
                <div className="sm:col-span-2">
                  <Field label="Period" max={LIMITS.period} value={x.period} placeholder="May 2025 – Jul 2025" onChange={(v) => patch((d) => { d.experience[i].period = v; return d; })} />
                </div>
              </div>
              <Bullets label="Bullets (one per line)" value={x.bullets} placeholder="Start with a verb, end with a result" onChange={(v) => patch((d) => { d.experience[i].bullets = v; return d; })} />
              <Button size="sm" variant="ghost" className="text-destructive" onClick={() => patch((d) => ({ ...d, experience: d.experience.filter((_, j) => j !== i) }))}>
                <Trash2 className="size-3.5" /> Remove
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card id="sec-certifications" className="scroll-mt-24">
        <CardHeader>
          <CardTitle className="text-base">Certifications <span className="text-xs font-normal text-muted-foreground">(optional)</span></CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            aria-label="Certifications"
            value={data.certifications.join("\n")}
            onChange={(e) => patch((d) => ({ ...d, certifications: e.target.value.split("\n").slice(0, LIMITS.certifications).map((l) => l.slice(0, LIMITS.certification)) }))}
            placeholder="One per line"
            className="min-h-16 text-base md:text-sm"
          />
        </CardContent>
      </Card>
    </div>
  );
}
