"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import { toast } from "sonner";

type PublicQuestion = { section: string; topic: string; text: string; options: string[] };

const button =
  "inline-flex h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40";

export function TestRunner({ id, questions, secondsLeft }: { id: string; questions: PublicQuestion[]; secondsLeft: number }) {
  const router = useRouter();
  const storageKey = `aptitude:${id}`;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [left, setLeft] = useState(secondsLeft);
  const [submitting, setSubmitting] = useState(false);
  const latest = useRef(answers);
  const submitted = useRef(false);

  // Answers survive a refresh; they are only sent when the test is submitted.
  // Read after mount so the server and browser render the same first frame.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      if (Array.isArray(saved) && saved.length === questions.length) {
        latest.current = saved;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setAnswers(saved);
      }
    } catch {
      /* storage unavailable */
    }
  }, [storageKey, questions.length]);

  function choose(option: number) {
    const next = answers.map((a, i) => (i === index ? option : a));
    latest.current = next;
    setAnswers(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
  }

  async function submit() {
    if (submitted.current) return;
    submitted.current = true;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/v1/aptitude/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: latest.current }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error);
      try {
        localStorage.removeItem(storageKey);
      } catch {
        /* storage unavailable */
      }
      router.refresh();
    } catch (err) {
      submitted.current = false;
      setSubmitting(false);
      toast.error(err instanceof Error && err.message ? err.message : "Couldn't submit. Check your connection and try again.");
    }
  }

  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  });

  useEffect(() => {
    const end = Date.now() + secondsLeft * 1000;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const remaining = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) void submitRef.current();
      else timer = setTimeout(tick, 1000);
    };
    // The first tick is delayed so saved answers are loaded before any auto-submit.
    timer = setTimeout(tick, 500);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const q = questions[index];
  const answered = answers.filter((a) => a !== null).length;
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <section className="rounded-2xl border bg-card p-4 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="font-medium text-muted-foreground">
            Question {index + 1} of {questions.length} · {q.topic}
          </p>
          <p className={`flex items-center gap-1.5 font-semibold tabular-nums ${left < 60 ? "text-destructive" : ""}`}>
            <Clock className="size-4" aria-hidden /> {clock}
          </p>
        </div>

        <fieldset className="mt-4">
          <legend className="font-heading text-lg leading-snug font-semibold wrap-break-word whitespace-pre-wrap">{q.text}</legend>
          <div className="mt-4 space-y-2">
            {q.options.map((option, i) => (
              <label
                key={`${index}-${i}`}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50 ${
                  answers[index] === i ? "border-primary bg-accent font-semibold" : "hover:border-primary/40"
                }`}
              >
                <input type="radio" name={`q${index}`} checked={answers[index] === i} onChange={() => choose(i)} className="size-4 accent-primary" />
                {option}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 flex justify-between gap-2">
          <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)} className={`${button} border hover:bg-muted`}>
            Previous
          </button>
          {index < questions.length - 1 ? (
            <button type="button" onClick={() => setIndex(index + 1)} className={`${button} bg-primary text-primary-foreground`}>
              Next
            </button>
          ) : (
            <button type="button" disabled={submitting} onClick={submit} className={`${button} bg-primary text-primary-foreground`}>
              {submitting ? "Submitting…" : "Submit test"}
            </button>
          )}
        </div>
      </section>

      <aside className="rounded-2xl border bg-card p-4">
        <p className="text-sm font-semibold">
          {answered} of {questions.length} answered
        </p>
        <ol className="mt-3 grid grid-cols-5 gap-2">
          {questions.map((_, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Question ${i + 1}${answers[i] !== null ? ", answered" : ""}`}
                aria-current={i === index ? "step" : undefined}
                className={`h-10 w-full rounded-lg border text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                  answers[i] !== null ? "border-primary bg-accent" : ""
                } ${i === index ? "ring-2 ring-primary" : ""}`}
              >
                {i + 1}
              </button>
            </li>
          ))}
        </ol>
        <button type="button" disabled={submitting} onClick={submit} className={`${button} mt-4 w-full border hover:bg-muted`}>
          {submitting ? "Submitting…" : "Submit test"}
        </button>
        <p className="mt-2 text-xs text-muted-foreground">No negative marking. The test submits itself when time runs out.</p>
      </aside>
    </div>
  );
}
