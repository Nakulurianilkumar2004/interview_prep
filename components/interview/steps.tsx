const STEPS = ["Set up", "Interview", "Feedback"];

/** Where the student is in the flow. */
export function InterviewSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol className="flex shrink-0 items-center gap-2 sm:gap-3" aria-label="Progress">
      {STEPS.map((label, i) => {
        const active = i + 1 === current;
        return (
          <li key={label} className="flex items-center gap-2 sm:gap-3" aria-current={active ? "step" : undefined}>
            {i > 0 && <span aria-hidden className="h-0.5 w-4 rounded-full bg-border sm:w-6" />}
            <span
              className={`grid size-7 place-items-center rounded-full text-xs font-semibold ${
                active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}
            >
              {i + 1}
            </span>
            <span className={`text-sm font-semibold whitespace-nowrap ${active ? "" : "text-muted-foreground max-sm:sr-only"}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
