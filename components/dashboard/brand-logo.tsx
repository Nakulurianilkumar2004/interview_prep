import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { SITE } from "@/lib/site";

export function BrandLogo({ href = "/dashboard" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 px-2">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/30">
        <GraduationCap className="size-6" aria-hidden />
      </span>
      <span className="text-[0.95rem] font-semibold leading-tight tracking-tight">{SITE.name}</span>
    </Link>
  );
}
