"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePDF } from "@react-pdf/renderer";
import { Download, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResumePdf } from "@/components/builder/resume-pdf";
import type { ResumeData, ResumeDesign } from "@/lib/builder/types";

// Loaded with next/dynamic (ssr: false) — @react-pdf/renderer only runs in
// the browser. The preview is the real generated PDF, so what you see is
// exactly the selectable-text file you download.
export default function PdfPreview({
  data,
  templateId,
  design,
  exact,
  onExact,
  pages,
  sample,
  locked,
  allowDownload,
  children,
}: {
  /** A free student is previewing a template they cannot download. */
  locked: boolean;
  allowDownload: () => Promise<boolean>;
  onExact: (v: boolean) => void;
  /** Pages the content currently runs to (from the quick view). */
  pages: number;
  /** The quick view is showing sample content, not the student's resume. */
  sample: boolean;
  /** Show the real generated PDF instead of the quick on-screen view. */
  exact: boolean;
  /** The quick on-screen view, shown when `exact` is false. */
  children: React.ReactNode;
  data: ResumeData;
  templateId: string;
  design: ResumeDesign;
}) {
  const [instance, update] = usePDF({ document: <ResumePdf data={data} templateId={templateId} design={design} /> });

  useEffect(() => {
    const t = setTimeout(() => update(<ResumePdf data={data} templateId={templateId} design={design} />), 500);
    return () => clearTimeout(t);
  }, [data, templateId, design, update]);

  const [checking, setChecking] = useState(false);
  // The real PDF can be saved straight from the browser's viewer, so a locked
  // template only gets the quick view.
  const showExact = exact && !locked;

  async function download() {
    setChecking(true);
    const ok = await allowDownload();
    setChecking(false);
    if (!ok || !instance.url) return;
    const link = document.createElement("a");
    link.href = instance.url;
    link.download = fileName;
    link.click();
  }

  const fileName = `${(data.contact.name || "resume").trim().replace(/\s+/g, "_")}_Resume.pdf`;

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="radiogroup" aria-label="Preview type" className={`inline-flex rounded-lg bg-muted p-[3px] text-sm ${locked ? "invisible" : ""}`}>
          {([false, true] as const).map((v) => (
            <button
              key={String(v)}
              type="button"
              role="radio"
              aria-checked={exact === v}
              onClick={() => onExact(v)}
              className={`rounded-md px-3 py-1 font-medium ${exact === v ? "bg-background shadow-sm" : "text-muted-foreground"}`}
            >
              {v ? "Exact PDF" : "Quick view"}
            </button>
          ))}
        </div>
        {locked ? (
          <Button size="sm" render={<Link href="/dashboard/billing" />}>
            <Lock className="size-4" /> Upgrade to download
          </Button>
        ) : (
          // Sample content is not worth spending the one free template on.
          <Button size="sm" disabled={!instance.url || instance.loading || checking || sample} onClick={() => void download()}>
            {instance.loading || checking ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />} Download PDF
          </Button>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {instance.error
            ? "PDF failed — check your entries"
            : sample
              ? "Showing sample content until you fill in the Content tab"
              : exact
                ? "The real file you will download — if it stays blank on your phone, use Download PDF"
                : "Instant preview of your resume"}
        </span>
        <span className={pages > 1 ? "font-medium text-destructive" : ""}>
          {pages > 1 ? `${pages} pages — trim to fit one` : "Fits one page"}
        </span>
      </div>
      {!showExact ? (
        children
      ) : instance.url ? (
        <iframe
          title="Resume preview"
          src={`${instance.url}#toolbar=0&navpanes=0`}
          className="h-[72vh] min-h-[480px] w-full flex-1 lg:h-auto lg:min-h-[680px] rounded-lg border bg-white"
        />
      ) : (
        <div className="grid h-[72vh] min-h-[480px] flex-1 lg:min-h-[680px] place-items-center rounded-lg border text-sm text-muted-foreground">
          Generating preview...
        </div>
      )}
    </div>
  );
}
