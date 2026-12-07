"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  FIELD_LABELS,
  renderTemplate,
  type Template,
  type TemplateFields,
} from "@/lib/toolkit/templates";

const EMPTY: TemplateFields = {
  name: "",
  college: "",
  company: "",
  role: "",
  jobId: "",
  projectLink: "",
};

export function TemplateEngine({ templates }: { templates: Template[] }) {
  const [templateId, setTemplateId] = useState(templates[0].id);
  const [fields, setFields] = useState<TemplateFields>(EMPTY);
  const [to, setTo] = useState("");

  const template = templates.find((t) => t.id === templateId) ?? templates[0];
  const subject = template.subject ? renderTemplate(template.subject, fields) : "";
  const body = renderTemplate(template.body, fields);

  async function copy() {
    const text = subject ? `Subject: ${subject}\n\n${body}` : body;
    await navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  }

  function openMail() {
    const href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Fill in your details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label>Template</Label>
            <Select value={templateId} onValueChange={(v) => v && setTemplateId(v)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {templates.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {(Object.keys(FIELD_LABELS) as (keyof TemplateFields)[]).map((key) => (
              <div key={key} className="space-y-1.5">
                <Label htmlFor={`f-${key}`}>{FIELD_LABELS[key]}</Label>
                <Input
                  id={`f-${key}`}
                  value={fields[key]}
                  onChange={(e) => setFields((f) => ({ ...f, [key]: e.target.value }))}
                />
              </div>
            ))}
          </div>
          {template.kind === "EMAIL" && (
            <div className="space-y-1.5">
              <Label htmlFor="f-to">Recipient email (optional)</Label>
              <Input
                id="f-to"
                type="email"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="recruiter@company.com"
              />
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Preview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {subject && (
            <p className="rounded-md bg-muted px-3 py-2 text-sm">
              <span className="text-muted-foreground">Subject: </span>
              {subject}
            </p>
          )}
          <Textarea readOnly value={body} className="min-h-72 text-sm" />
          <p className="text-xs text-muted-foreground">
            Text in [square brackets] or unfilled {"{{fields}}"} still need your input before sending.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={copy}>
              <Copy className="size-4" /> Copy
            </Button>
            {template.kind === "EMAIL" && (
              <Button variant="outline" onClick={openMail}>
                <Mail className="size-4" /> Open in mail app
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
