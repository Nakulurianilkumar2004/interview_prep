import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

/** The account chip in the header; opens the profile page. */
export function UserMenu({ name, image }: { name: string; image?: string | null }) {
  const initials = (name || "?")
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Link
      href="/dashboard/profile"
      aria-label={`My profile: ${name}`}
      className="flex h-10 items-center gap-2 rounded-xl border bg-card p-1 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 sm:pr-3"
    >
      <Avatar className="size-8">
        <AvatarImage src={image ?? undefined} alt="" />
        <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">{initials}</AvatarFallback>
      </Avatar>
      <ChevronDown className="hidden size-4 md:block" aria-hidden />
    </Link>
  );
}
