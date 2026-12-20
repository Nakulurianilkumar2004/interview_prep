// Decorative artwork for the overview page, drawn here so there are no image files to load.

/** A laptop on a stack of books, beside a small plant. */
export function LaptopArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 140" className={className} aria-hidden>
      <path d="M64 14h88a6 6 0 016 6l-12 66H52l6-66a6 6 0 016-6z" fill="#4c35b8" stroke="#a78bfa" strokeWidth="2" />
      <path d="M93 40l-13 12 13 12M119 40l13 12-13 12M110 36l-9 32" fill="none" stroke="#c4b5fd" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M52 86h94l22 20a3 3 0 01-2 6H74z" fill="#7c5cf0" />
      <path d="M74 112h92v4a3 3 0 01-3 3H80z" fill="#4c35b8" />
      <rect x="12" y="108" width="68" height="13" rx="3" fill="#8b6cf6" />
      <rect x="18" y="95" width="62" height="13" rx="3" fill="#5b3fd1" />
      <path d="M24 99h50M18 112h54" stroke="#ddd6fe" strokeWidth="2" />
      <path d="M32 70c-2-14-10-18-18-18 0 10 7 17 18 18zm2-2c0-16 6-24 16-26 2 12-4 22-16 26z" fill="#34d399" />
      <path d="M22 74h24l-4 21H26z" fill="#ede9fe" />
    </svg>
  );
}

/** A friendly study-helper robot. */
export function RobotArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 170" className={className} aria-hidden>
      <path d="M60 30V14" stroke="#c4b5fd" strokeWidth="4" />
      <circle cx="60" cy="11" r="7" fill="#a78bfa" />
      <rect x="4" y="54" width="16" height="30" rx="8" fill="#7c5cf0" />
      <rect x="100" y="54" width="16" height="30" rx="8" fill="#7c5cf0" />
      <rect x="12" y="28" width="96" height="76" rx="36" fill="#f5f3ff" />
      <rect x="24" y="44" width="72" height="46" rx="22" fill="#1e1360" />
      <path d="M38 64q7-9 14 0M68 64q7-9 14 0M52 76q8 7 16 0" fill="none" stroke="#5eead4" strokeWidth="4" strokeLinecap="round" />
      <path d="M30 110h60l-6 40a14 14 0 01-14 12H50a14 14 0 01-14-12z" fill="#ede9fe" />
      <rect x="44" y="122" width="32" height="20" rx="6" fill="#7c5cf0" />
      <text x="60" y="137" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">AI</text>
      <path d="M32 114c-14 6-20 18-16 30M88 114c14 6 20 18 16 30" fill="none" stroke="#c4b5fd" strokeWidth="9" strokeLinecap="round" />
    </svg>
  );
}

/** Running total of daily counts over the chosen window. */
export function Sparkline({ days, className }: { days: number[]; className?: string }) {
  const totals = days.map((_, i) => days.slice(0, i + 1).reduce((a, b) => a + b, 0));
  const max = Math.max(1, totals[totals.length - 1]);
  const points = totals.map((t, i) => `${2 + (i * 60) / Math.max(1, totals.length - 1)},${30 - (t / max) * 26}`).join(" ");
  return (
    <svg viewBox="0 0 64 34" className={className} aria-hidden>
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
