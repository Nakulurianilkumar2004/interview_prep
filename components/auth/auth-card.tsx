import type { ReactNode } from "react";
import { GoogleButton } from "@/components/auth/google-button";

export function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  const googleEnabled = Boolean(process.env.AUTH_GOOGLE_ID);
  return (
    <div className="w-full max-w-md rounded-2xl border bg-card p-5 sm:p-8">
      <h1 className="font-heading text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
      <div className="mt-6 space-y-4">
        {googleEnabled && (
          <>
            <GoogleButton />
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              or use email
              <span className="h-px flex-1 bg-border" />
            </div>
          </>
        )}
        {children}
      </div>
      <div className="mt-6 space-y-3 text-center text-sm text-muted-foreground">{footer}</div>
    </div>
  );
}
