import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { SITE } from "@/lib/site";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${light ? "bg-white text-[#261a72]" : "bg-primary text-primary-foreground"}`}>
        <GraduationCap className="size-5" aria-hidden />
      </span>
      <span className="font-heading text-sm leading-tight font-semibold sm:text-base">{SITE.name}</span>
    </Link>
  );
}

const LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Blog" },
  { href: "/#faq", label: "FAQ" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="flex shrink-0 items-center gap-1 sm:gap-2">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground md:block">
              {l.label}
            </Link>
          ))}
          <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted">
            Sign in
          </Link>
          <Link href="/register" className="hidden h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90 sm:flex">
            Start free
          </Link>
        </nav>
      </div>
    </header>
  );
}
