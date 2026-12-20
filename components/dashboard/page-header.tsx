import type { ReactNode } from "react";
import { LaptopArt } from "@/components/dashboard/art";

/**
 * The title block every dashboard page starts with: the overview's purple banner,
 * or with `plain`, its heading style only, for pages that have their own banner
 * or need the height for a workspace.
 */
export function PageHeader({
  title,
  eyebrow = "Your learning workspace",
  plain = false,
  children,
  aside,
}: {
  title: string;
  eyebrow?: string;
  plain?: boolean;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div
      className={`flex flex-col gap-4 xl:flex-row xl:justify-between ${
        plain ? "xl:items-end" : "rounded-2xl bg-linear-to-br from-[#2b1d72] via-[#4a2fb8] to-[#3b2699] p-4 text-white xl:items-center sm:p-7"
      }`}
    >
      <div className="min-w-0 flex-1">
        <p className={`text-xs font-bold tracking-wider uppercase ${plain ? "text-muted-foreground" : "text-violet-200"}`}>{eyebrow}</p>
        <h1 className="mt-1 font-heading text-xl font-extrabold tracking-tight break-words sm:text-3xl">{title}</h1>
        {children && (
          <div className={`mt-2 max-w-2xl text-sm leading-relaxed ${plain ? "text-muted-foreground" : "line-clamp-2 text-violet-100 sm:line-clamp-none"}`}>{children}</div>
        )}
      </div>
      {aside && (plain ? aside : <div className="self-start rounded-xl bg-card p-2 text-card-foreground xl:self-center">{aside}</div>)}
      {!plain && <LaptopArt className="hidden w-36 shrink-0 2xl:block" />}
    </div>
  );
}
