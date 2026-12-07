"use client";

import { useRef, useState, type RefObject } from "react";
import { FileText, Loader2, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const MAX_BYTES = 4 * 1024 * 1024;

export function ResumePanel({
  value,
  onChange,
  onFile,
  parsing,
  fileName,
  onClear,
  textareaRef,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  onFile: (file: File) => void;
  parsing: boolean;
  fileName: string | null;
  onClear: () => void;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;

  function pick(file: File | undefined) {
    if (!file) return;
    // Checked here too so a wrong or huge file never leaves the device.
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setFileError("Only PDF files are supported.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setFileError("That PDF is over 4 MB. Export a smaller one or paste the text.");
      return;
    }
    setFileError(null);
    onFile(file);
  }

  return (
    <Card className={className}>
      <CardContent className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold">Your resume</h2>
          <p className="text-xs text-muted-foreground">Upload a text-based PDF, or paste the text.</p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          aria-label="Upload resume PDF"
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        <button
          type="button"
          disabled={parsing}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            pick(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            "flex w-full flex-col items-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors",
            "hover:border-primary/50 hover:bg-primary/5 focus-visible:border-primary focus-visible:outline-none",
            dragging ? "border-primary bg-primary/5" : "border-border",
            parsing && "cursor-wait opacity-70",
          )}
        >
          {parsing ? <Loader2 className="size-5 animate-spin text-primary" /> : <Upload className="size-5 text-primary" />}
          <span className="text-sm font-medium">{parsing ? "Reading your PDF…" : "Tap to upload your resume PDF"}</span>
          <span className="text-xs text-muted-foreground">
            {parsing ? "This takes a couple of seconds" : "or drag & drop here · max 4 MB"}
          </span>
        </button>

        {fileError && (
          <p role="alert" className="text-xs text-destructive">
            {fileError}
          </p>
        )}

        {fileName && (
          <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-xs">
            <FileText className="size-4 shrink-0 text-primary" />
            <span className="min-w-0 flex-1 truncate font-medium">{fileName}</span>
            <span className="shrink-0 text-muted-foreground">text extracted</span>
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="resume-text" className="text-xs font-medium text-muted-foreground">
              Resume text {fileName && "(edit if anything looks wrong)"}
            </label>
            {value && (
              <Button type="button" size="xs" variant="ghost" onClick={onClear}>
                <Trash2 /> Clear
              </Button>
            )}
          </div>
          <Textarea
            id="resume-text"
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="…or paste your resume text here"
            className="max-h-72 min-h-36 overflow-y-auto font-mono text-base leading-relaxed sm:min-h-44 md:text-xs"
          />
          <p className="text-right text-[11px] tabular-nums text-muted-foreground">
            {words} word{words === 1 ? "" : "s"}
            {words > 0 && words < 350 && " · most fresher resumes run 350–650"}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
