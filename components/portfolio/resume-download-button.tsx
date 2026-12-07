"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ResumeData, ResumeDesign } from "@/lib/builder/types";

// Renders the PDF in the visitor's browser on click, so the heavy PDF
// library is only loaded when someone actually asks for the resume.
export function ResumeDownloadButton({
  data,
  templateId,
  design,
}: {
  data: ResumeData;
  templateId: string;
  design: ResumeDesign;
}) {
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    try {
      const [{ pdf }, { ResumePdf }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/components/builder/resume-pdf"),
      ]);
      const blob = await pdf(<ResumePdf data={data} templateId={templateId} design={design} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(data.contact.name || "resume").trim().replace(/\s+/g, "_")}_Resume.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button onClick={download} disabled={busy}>
      {busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
      Download resume
    </Button>
  );
}
