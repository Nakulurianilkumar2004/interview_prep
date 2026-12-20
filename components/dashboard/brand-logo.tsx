import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { SITE } from "@/lib/site";

export function BrandLogo({ href = "/dashboard" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-xl px-2 outline-none focus-visible:ring-3 focus-visible:ring-sidebar-ring">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
        <GraduationCap className="size-6" aria-hidden />
      </span>
      <span className="leading-tight">
        <span className="block text-[0.95rem] font-bold tracking-tight">{SITE.name.replace(/ Platform$/, "")}</span>
        <span className="block text-[10px] font-semibold tracking-wider uppercase opacity-70">Learning workspace</span>
      </span>
    </Link>
  );
}
