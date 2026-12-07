import { Briefcase, Leaf, Play, Target, Trophy, TrendingUp } from "lucide-react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

function FloatTile({
  className,
  delay,
  children,
}: {
  className: string;
  delay: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`animate-float absolute grid size-12 place-items-center rounded-2xl bg-white/85 shadow-lg shadow-indigo-900/10 ring-1 ring-white/60 backdrop-blur dark:bg-white/10 dark:ring-white/10 ${className}`}
      style={{ animationDelay: delay }}
    >
      {children}
    </div>
  );
}

// A drawn scene (laptop plus floating tool icons) — pure SVG/CSS so it scales
// crisply, follows the theme, and needs no image files.
function HeroIllustration() {
  return (
    <div className="relative hidden h-full min-h-[200px] w-[44%] shrink-0 md:block" aria-hidden>
      <div className="absolute right-6 top-4 size-40 rounded-full bg-sky-300/30 blur-2xl dark:bg-sky-400/15" />
      <div className="absolute bottom-0 left-10 size-48 rounded-full bg-violet-300/40 blur-2xl dark:bg-violet-400/15" />

      <svg viewBox="0 0 280 190" className="absolute bottom-0 right-8 h-[88%] w-auto drop-shadow-xl">
        <defs>
          <linearGradient id="hero-screen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6d5df6" />
            <stop offset="100%" stopColor="#3b2fc9" />
          </linearGradient>
        </defs>
        {/* screen */}
        <rect x="44" y="12" width="192" height="122" rx="14" fill="#2a2370" />
        <rect x="52" y="20" width="176" height="106" rx="8" fill="url(#hero-screen)" />
        {/* UI on the screen */}
        <rect x="62" y="32" width="64" height="8" rx="4" fill="#fff" opacity="0.9" />
        <rect x="62" y="46" width="96" height="6" rx="3" fill="#fff" opacity="0.45" />
        <rect x="62" y="58" width="80" height="6" rx="3" fill="#fff" opacity="0.3" />
        <rect x="62" y="82" width="46" height="30" rx="8" fill="#fff" opacity="0.18" />
        <rect x="114" y="82" width="46" height="30" rx="8" fill="#fff" opacity="0.18" />
        <circle cx="198" cy="64" r="20" fill="#fff" opacity="0.16" />
        <path d="M189 64l6 6 12-13" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="170" y="94" width="48" height="18" rx="9" fill="#fff" opacity="0.9" />
        <rect x="178" y="100" width="32" height="6" rx="3" fill="#6d5df6" />
        {/* base */}
        <path d="M18 142h244l-12 16a10 10 0 0 1-8 4H38a10 10 0 0 1-8-4z" fill="#cfd0f7" />
        <rect x="112" y="142" width="56" height="7" rx="3.5" fill="#a9abea" />
      </svg>

      <FloatTile className="left-[6%] top-[10%]" delay="0s">
        <Briefcase className="size-6 text-blue-600 dark:text-blue-300" />
      </FloatTile>
      <FloatTile className="right-[30%] top-[2%]" delay="0.8s">
        <TrendingUp className="size-6 text-indigo-600 dark:text-indigo-300" />
      </FloatTile>
      <FloatTile className="right-[2%] top-[10%]" delay="1.6s">
        <Target className="size-6 text-rose-500 dark:text-rose-300" />
      </FloatTile>
      <FloatTile className="left-[0%] top-[52%]" delay="1.2s">
        <Trophy className="size-6 text-amber-500 dark:text-amber-300" />
      </FloatTile>
      <FloatTile className="right-[0%] top-[56%]" delay="0.4s">
        <Leaf className="size-6 text-emerald-500 dark:text-emerald-300" />
      </FloatTile>
    </div>
  );
}

export function HeroBanner({ name }: { name?: string | null }) {
  return (
    <section className="relative flex min-h-[220px] items-stretch overflow-hidden rounded-3xl border bg-gradient-to-br from-indigo-100 via-violet-50 to-sky-100 p-8 shadow-sm dark:from-indigo-950/70 dark:via-violet-950/40 dark:to-sky-950/50">
      <div className="relative z-10 flex flex-1 flex-col justify-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {name ? `Welcome back, ${name}!` : "Welcome back!"}
          </h1>
          <p className="mt-2 max-w-md text-base text-muted-foreground">
            Pick up where you left off and take the next step in your career journey.
          </p>
        </div>
        <div>
          <Button size="lg" className="h-11 gap-2 rounded-xl px-5 text-sm shadow-md shadow-primary/30" render={<a href="#tools" />}>
            <Play className="size-4 fill-current" /> Explore Tools <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
      <HeroIllustration />
    </section>
  );
}
