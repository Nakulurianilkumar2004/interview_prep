"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, Search } from "lucide-react";
import { NAV_ITEMS } from "@/lib/nav";
import { MODULE_TONES, TONES } from "@/lib/dashboard/tones";

type Result = {
  key: string;
  title: string;
  detail: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  tile: string;
  iconColor: string;
};

const TOOLS = NAV_ITEMS.filter((i) => i.href !== "/dashboard");

export function GlobalSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  // The server always renders "Ctrl K"; Mac browsers swap it on the client
  // (the kbd below opts out of the hydration check for exactly this).
  const shortcut =
    typeof navigator !== "undefined" && /Mac|iPhone|iPad/i.test(navigator.platform) ? "⌘ K" : "Ctrl K";
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        setOpen(true);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

  const results = useMemo<Result[]>(() => {
    const q = query.trim().toLowerCase();
    const matches = TOOLS.filter(
      (t) => !q || t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q),
    ).map((t) => {
      const tone = TONES[MODULE_TONES[t.href] ?? "indigo"];
      return {
        key: t.href,
        title: t.title,
        detail: t.description,
        href: t.href,
        icon: t.icon,
        tile: tone.tile,
        iconColor: tone.icon,
      };
    });
    // Anything typed can also be searched for in the job feed.
    if (q) {
      const tone = TONES.green;
      matches.push({
        key: "jobs-search",
        title: `Search jobs for “${query.trim()}”`,
        detail: "Look through the synced fresher and intern roles",
        href: `/dashboard/jobs?q=${encodeURIComponent(query.trim())}`,
        icon: Briefcase,
        tile: tone.tile,
        iconColor: tone.icon,
      });
    }
    return matches.slice(0, 7);
  }, [query]);

  function go(result: Result | undefined) {
    if (!result) return;
    setOpen(false);
    setQuery("");
    inputRef.current?.blur();
    router.push(result.href);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  }

  return (
    <div ref={boxRef} className="relative w-full max-w-xl">
      <div className="flex h-11 items-center gap-3 rounded-2xl border bg-card px-4 shadow-sm transition-shadow focus-within:ring-3 focus-within:ring-ring/30">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search tools, jobs, or resources..."
          aria-label="Search tools and jobs"
          role="combobox"
          aria-expanded={open}
          aria-controls="global-search-results"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <kbd suppressHydrationWarning className="hidden shrink-0 rounded-md border bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground sm:block">
          {shortcut}
        </kbd>
      </div>

      {open && results.length > 0 && (
        <ul
          id="global-search-results"
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border bg-popover p-1.5 text-popover-foreground shadow-xl"
        >
          {results.map((r, i) => (
            <li key={r.key} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(r)}
                className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
                  i === active ? "bg-muted" : ""
                }`}
              >
                <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${r.tile}`}>
                  <r.icon className={`size-4.5 ${r.iconColor}`} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{r.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">{r.detail}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
