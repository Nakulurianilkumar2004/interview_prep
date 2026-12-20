import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { Logo } from "@/components/marketing/site-header";

const BENEFITS = [
  "Check your resume against a real job description",
  "Practise interviews on your own projects",
  "Solve DSA problems and revise them on time",
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="brand grid min-h-dvh flex-1 lg:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden overflow-hidden bg-linear-to-br from-[#2b1d72] via-[#4a2fb8] to-[#3b2699] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <svg aria-hidden viewBox="0 0 400 400" className="pointer-events-none absolute -right-28 -bottom-28 size-[32rem] text-violet-400/25">
          {[90, 140, 190].map((r) => (
            <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="currentColor" />
          ))}
        </svg>
        <Logo light />
        <div className="relative max-w-md">
          <p className="font-heading text-4xl font-bold tracking-tight">Get past the ATS. Get the interview.</p>
          <ul className="mt-6 space-y-3 text-violet-100/90">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-start gap-3">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white/15">
                  <Check className="size-3" aria-hidden />
                </span>
                {b}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-violet-200">Built for Indian students and freshers.</p>
      </aside>

      <div className="flex min-w-0 flex-col">
        <div className="border-b bg-card px-4 py-3 lg:hidden">
          <Logo />
        </div>
        <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-12">{children}</main>
      </div>
    </div>
  );
}
