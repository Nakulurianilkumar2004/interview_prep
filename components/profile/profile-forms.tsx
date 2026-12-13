"use client";

import { useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { PasswordInput } from "@/components/auth/password-input";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const primary =
  "inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground outline-none transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50";

const NO_YEAR = "none";

async function send(url: string, body: unknown) {
  const res = await fetch(url, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error);
}

const message = (err: unknown) => (err instanceof Error && err.message) || "Something went wrong. Please try again.";

function Field({ label, id, children }: { label: string; id: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}

type Details = { name: string; phone: string; college: string; degree: string; graduationYear: number | null };

export function DetailsForm({ initial, years }: { initial: Details; years: number[] }) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [saving, setSaving] = useState(false);
  const yearItems = [{ value: NO_YEAR, label: "Not set" }, ...years.map((y) => ({ value: String(y), label: String(y) }))];

  const text = (key: "name" | "phone" | "college" | "degree", label: string, extra?: ComponentProps<typeof Input>) => (
    <Field label={label} id={key}>
      <Input id={key} className="h-11 text-base md:text-sm" value={values[key]} onChange={(e) => setValues({ ...values, [key]: e.target.value })} {...extra} />
    </Field>
  );

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await send("/api/v1/account", values);
      toast.success("Details saved");
      router.refresh();
    } catch (err) {
      toast.error(message(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {text("name", "Name", { required: true, autoComplete: "name" })}
        {text("phone", "Phone", { type: "tel", autoComplete: "tel" })}
        {text("college", "College")}
        {text("degree", "Degree and branch", { placeholder: "B.Tech, Computer Science" })}
        <Field label="Graduation year" id="graduationYear">
          <Select
            value={values.graduationYear === null ? NO_YEAR : String(values.graduationYear)}
            items={yearItems}
            onValueChange={(v) => v && setValues({ ...values, graduationYear: v === NO_YEAR ? null : Number(v) })}
          >
            <SelectTrigger id="graduationYear" className="h-11! w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {yearItems.map((y) => (
                <SelectItem key={y.value} value={y.value}>
                  {y.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <button type="submit" disabled={saving} className={primary}>
        {saving ? "Saving…" : "Save details"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [saving, setSaving] = useState(false);
  const mismatch = again.length > 0 && next !== again;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (next !== again) return;
    setSaving(true);
    try {
      await send("/api/v1/account/password", { currentPassword: current, newPassword: next });
      toast.success("Password updated");
      setCurrent("");
      setNext("");
      setAgain("");
    } catch (err) {
      toast.error(message(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-md space-y-4">
      <Field label="Current password" id="currentPassword">
        <PasswordInput id="currentPassword" required autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
      </Field>
      <Field label="New password" id="newPassword">
        <PasswordInput id="newPassword" required minLength={8} maxLength={72} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
        <p className="text-xs text-muted-foreground">At least 8 characters.</p>
      </Field>
      <Field label="Type the new password again" id="againPassword">
        <PasswordInput id="againPassword" required autoComplete="new-password" aria-invalid={mismatch} value={again} onChange={(e) => setAgain(e.target.value)} />
        {mismatch && <p className="text-xs text-destructive">The two passwords don&apos;t match.</p>}
      </Field>
      <button type="submit" disabled={saving || mismatch} className={primary}>
        {saving ? "Updating…" : "Update password"}
      </button>
    </form>
  );
}

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border bg-card text-sm font-semibold outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <LogOut className="size-4" aria-hidden /> Sign out
    </button>
  );
}
