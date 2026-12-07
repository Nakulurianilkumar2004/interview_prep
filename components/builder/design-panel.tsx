"use client";

import { ArrowDown, ArrowUp, Check, Eye, EyeOff, Lock, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ResumeHtml } from "@/components/builder/resume-html";
import {
  ACCENT_SWATCHES,
  RESUME_TEMPLATES,
  ROLE_PRESETS,
  defaultDesign,
  matchRolePreset,
  rolePreset,
  type RolePresetId,
} from "@/lib/builder/templates";
import {
  SECTION_LABELS,
  type ResumeData,
  type FontId,
  type ResumeDesign,
  type SectionKey,
  type SizeId,
  type SpacingId,
} from "@/lib/builder/types";
import { cn } from "@/lib/utils";

type Props = {
  /** Content to preview templates with (the sample resume until the student has written their own). */
  data: ResumeData;
  /** True when `data` is the built-in sample, not the student's resume. */
  sample: boolean;
  onOpenPreview: () => void;
  templateId: string;
  design: ResumeDesign;
  isPro: boolean;
  onTemplate: (id: string) => void;
  onDesign: (next: ResumeDesign) => void;
  onReset: () => void;
};

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      <div role="radiogroup" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-muted p-[3px]">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={value === o.id}
            onClick={() => onChange(o.id)}
            className={cn(
              "rounded-md px-2 py-1.5 text-sm font-medium transition-colors",
              value === o.id ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const FREE_COUNT = RESUME_TEMPLATES.filter((t) => t.free).length;
const ROLE_ITEMS = [{ value: "custom", label: "Custom order" }, ...ROLE_PRESETS.map((r) => ({ value: r.id, label: r.label }))];

export function DesignPanel({ data, sample, onOpenPreview, templateId, design, isPro, onTemplate, onDesign, onReset }: Props) {
  const role = matchRolePreset(design.order);
  const set = (patch: Partial<ResumeDesign>) => onDesign({ ...design, ...patch });

  function move(key: SectionKey, dir: -1 | 1) {
    const order = [...design.order];
    const i = order.indexOf(key);
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    set({ order });
  }
  function toggle(key: SectionKey) {
    set({ hidden: design.hidden.includes(key) ? design.hidden.filter((k) => k !== key) : [...design.hidden, key] });
  }

  return (
    <div className="space-y-6">
      {/* Phone: keep the live result in view while you try templates and styles. */}
      <div className="sticky top-[3.6rem] z-10 -mx-1 rounded-xl border bg-muted/90 p-2 shadow-md backdrop-blur lg:hidden">
        <div className="relative h-[30vh] overflow-hidden rounded-md bg-white">
          <ResumeHtml data={data} templateId={templateId} design={design} />
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>{sample ? "Sample content — yours appears once you fill in Content" : "Your resume, live"}</span>
          <Button size="sm" variant="outline" onClick={onOpenPreview}>
            <Eye className="size-3.5" /> Full page
          </Button>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold">Template</h3>
            <p className="text-xs text-muted-foreground">{sample ? "Shown with sample content — " : "Shown with your content — "}every one is single-column and ATS-safe.</p>
          </div>
          {!isPro && <Badge variant="outline">{FREE_COUNT} free · {RESUME_TEMPLATES.length - FREE_COUNT} Pro</Badge>}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
          {RESUME_TEMPLATES.map((t) => {
            const active = t.id === templateId;
            const locked = !t.free && !isPro;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => onTemplate(t.id)}
                className={cn(
                  "group relative rounded-xl border bg-card p-2 text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active && "border-primary ring-2 ring-primary/40",
                )}
              >
                <div className="relative">
                  <div className="aspect-[3/4] w-full overflow-hidden rounded-[3px] border bg-white shadow-sm">
                    <ResumeHtml
                      data={data}
                      templateId={t.id}
                      design={active ? design : { ...defaultDesign(t.id), order: design.order, hidden: design.hidden }}
                    />
                  </div>
                  {locked && (
                    <span className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-foreground/80 text-background">
                      <Lock className="size-3" />
                    </span>
                  )}
                  {active && (
                    <span className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3" />
                    </span>
                  )}
                </div>
                <p className="mt-2 truncate text-sm font-medium">{t.name}</p>
                <p className="truncate text-xs text-muted-foreground">{t.tag}</p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Style</h3>
          <Button size="sm" variant="ghost" onClick={onReset}>
            <RotateCcw className="size-3.5" /> Reset to template
          </Button>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Accent colour</Label>
          <div className="flex flex-wrap gap-2">
            {ACCENT_SWATCHES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-label={c.label}
                aria-pressed={design.accent.toLowerCase() === c.id}
                onClick={() => set({ accent: c.id })}
                className={cn(
                  "grid size-8 place-items-center rounded-full border-2 border-transparent ring-1 ring-border transition-transform hover:scale-110",
                  design.accent.toLowerCase() === c.id && "border-background ring-2 ring-foreground",
                )}
                style={{ background: c.id }}
              >
                {design.accent.toLowerCase() === c.id && <Check className="size-3.5 text-white" />}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <Segmented<FontId>
            label="Font"
            value={design.font}
            options={[
              { id: "sans", label: "Sans" },
              { id: "serif", label: "Serif" },
              { id: "mono", label: "Mono" },
            ]}
            onChange={(font) => set({ font })}
          />
          <Segmented<SizeId>
            label="Text size"
            value={design.size}
            options={[
              { id: "small", label: "Small" },
              { id: "medium", label: "Medium" },
              { id: "large", label: "Large" },
            ]}
            onChange={(size) => set({ size })}
          />
          <Segmented<SpacingId>
            label="Spacing"
            value={design.spacing}
            options={[
              { id: "tight", label: "Tight" },
              { id: "normal", label: "Normal" },
              { id: "relaxed", label: "Airy" },
            ]}
            onChange={(spacing) => set({ spacing })}
          />
        </div>
        <p className="text-xs text-muted-foreground">Too long for one page? Try Small text with Tight spacing.</p>
      </section>

      <section className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold">Tailor for the role</h3>
          <p className="text-xs text-muted-foreground">Pick what an interviewer for this role reads first — then fine-tune below.</p>
        </div>
        <Select
          value={role ?? "custom"}
          items={ROLE_ITEMS}
          onValueChange={(v) => {
            if (v && v !== "custom") set({ order: [...rolePreset(v as RolePresetId).order] });
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLE_ITEMS.map((r) => (
              <SelectItem key={r.value} value={r.value} disabled={r.value === "custom"}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {role && <p className="text-xs text-muted-foreground">{rolePreset(role).hint}</p>}

        <ol className="divide-y rounded-xl border">
          {design.order.map((key, i) => {
            const hidden = design.hidden.includes(key);
            return (
              <li key={key} className="flex items-center gap-1 px-2 py-1.5">
                <span className={cn("flex-1 truncate pl-1 text-sm", hidden && "text-muted-foreground line-through")}>{SECTION_LABELS[key]}</span>
                <Button size="icon" variant="ghost" aria-label={`Move ${SECTION_LABELS[key]} up`} disabled={i === 0} onClick={() => move(key, -1)}>
                  <ArrowUp className="size-4" />
                </Button>
                <Button size="icon" variant="ghost" aria-label={`Move ${SECTION_LABELS[key]} down`} disabled={i === design.order.length - 1} onClick={() => move(key, 1)}>
                  <ArrowDown className="size-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={hidden ? `Show ${SECTION_LABELS[key]}` : `Hide ${SECTION_LABELS[key]}`}
                  aria-pressed={hidden}
                  onClick={() => toggle(key)}
                >
                  {hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </Button>
              </li>
            );
          })}
        </ol>
        <p className="text-xs text-muted-foreground">Hidden sections keep their content — they just stay out of the PDF.</p>
      </section>
    </div>
  );
}
