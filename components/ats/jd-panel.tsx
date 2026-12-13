"use client";

import { type RefObject } from "react";
import { ClipboardPaste, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export const MIN_CHARS = 50;

export function JdPanel({
  value,
  onChange,
  textareaRef,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  className?: string;
}) {
  const chars = value.trim().length;

  async function paste() {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        toast.error("Your clipboard is empty");
        return;
      }
      onChange(text);
    } catch {
      toast.error("Couldn't read the clipboard — long-press the box and choose Paste");
    }
  }

  return (
    <Card className={className}>
      <CardContent className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold">Job description</h2>
            <p className="text-xs text-muted-foreground">
              The report is scored and tailored against this specific role.
            </p>
          </div>
          <div className="flex shrink-0 gap-1">
            <Button type="button" size="xs" variant="outline" onClick={paste}>
              <ClipboardPaste /> Paste
            </Button>
            {value && (
              <Button type="button" size="xs" variant="ghost" aria-label="Clear job description" onClick={() => onChange("")}>
                <Trash2 />
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="jd-text" className="sr-only">
            Job description
          </label>
          <Textarea
            id="jd-text"
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Paste the full job description — responsibilities, requirements and skills"
            className="max-h-72 min-h-36 overflow-y-auto text-base leading-relaxed sm:min-h-44 md:text-xs"
          />
          <p className="text-right text-[11px] tabular-nums text-muted-foreground">
            {chars < MIN_CHARS ? `${chars}/${MIN_CHARS} characters minimum` : `${chars.toLocaleString("en-IN")} characters`}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
