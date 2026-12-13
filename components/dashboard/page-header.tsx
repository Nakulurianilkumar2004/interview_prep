import type { ReactNode } from "react";

/** The title block every dashboard page starts with. */
export function PageHeader({ title, children, aside }: { title: string; children?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
      <div className="min-w-0">
        <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {children && <div className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{children}</div>}
      </div>
      {aside}
    </div>
  );
}
