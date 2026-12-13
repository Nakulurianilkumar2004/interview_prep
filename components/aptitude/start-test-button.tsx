"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";


export function StartTestButton({ kind, label = "Start test", className }: { kind: string; label?: string; className?: string }) {
  const router = useRouter();
  const [starting, setStarting] = useState(false);

  async function start() {
    setStarting(true);
    try {
      const res = await fetch("/api/v1/aptitude", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind }),
      });
      const data = await res.json();
      if (res.status === 402) {
        toast.info(data.error);
        router.push("/dashboard/billing");
        return;
      }
      if (!res.ok) throw new Error(data.error);
      router.push(`/dashboard/aptitude/${data.id}`);
    } catch (err) {
      toast.error(err instanceof Error && err.message ? err.message : "Couldn't start the test");
      setStarting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={start}
      disabled={starting}
      className={
        className ??
        "inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground outline-none transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
      }
    >
      {starting ? "Preparing…" : label}
    </button>
  );
}
