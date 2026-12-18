"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { speak, stopSpeaking, useSpeechRecognition } from "@/components/interview/use-speech";
import { ANSWER_MODE_KEY, MAX_ANSWER_CHARS } from "@/lib/interview/config";
import type { Turn } from "@/lib/interview/flow";

const main =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground outline-none transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-40";

async function post(url: string, body?: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

export function InterviewRoom({ id, turns: initialTurns, answered: initialAnswered }: { id: string; turns: Turn[]; answered: number }) {
  const router = useRouter();
  const [turns, setTurns] = useState(initialTurns);
  const [index, setIndex] = useState(initialAnswered);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [readAloud, setReadAloud] = useState(true);

  const append = useCallback((text: string) => {
    if (text) setAnswer((a) => `${a}${a && !a.endsWith(" ") ? " " : ""}${text}`.slice(0, MAX_ANSWER_CHARS));
  }, []);
  const mic = useSpeechRecognition(append);
  const question = turns[index]?.question;

  // Each question is read out, then the mic opens on its own. It waits for the
  // reading to end so the question isn't transcribed as part of the answer.
  const { start: startMic, stop: stopMic } = mic;
  useEffect(() => {
    if (!question) return;
    stopMic();
    const openMic = () => {
      if (localStorage.getItem(ANSWER_MODE_KEY) !== "type") startMic();
    };
    if (!readAloud) {
      openMic();
      return;
    }
    return speak(question, openMic);
  }, [index, question, readAloud, startMic, stopMic]);

  function toggleMic() {
    if (mic.listening) {
      append(mic.interim.trim());
      return mic.stop();
    }
    stopSpeaking(); // pressing Speak skips the rest of the question
    mic.start();
  }

  async function submit(text: string) {
    mic.stop();
    stopSpeaking();
    setBusy(true);
    try {
      const data = await post(`/api/v1/interview/${id}/answer`, { index, answer: text });
      setTurns(data.turns);
      setIndex(data.answered);
      setAnswer("");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function finish() {
    mic.stop();
    stopSpeaking();
    setBusy(true);
    try {
      await post(`/api/v1/interview/${id}/finish`);
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message);
      setBusy(false);
    }
  }

  const spoken = `${answer} ${mic.interim}`.trim().slice(0, MAX_ANSWER_CHARS);
  const hasAnswer = turns.slice(0, index).some((t) => t.answer);

  if (!question) {
    return (
      <div className="rounded-2xl border bg-card p-8 text-center">
        <p className="font-heading text-lg font-semibold">That was the last question.</p>
        <button type="button" className={`${main} mt-4`} onClick={finish} disabled={busy || !hasAnswer}>
          {busy ? "Writing your report…" : "Get my report"}
        </button>
        {!hasAnswer && <p className="mt-3 text-sm text-muted-foreground">You skipped every question, so there is nothing to score.</p>}
      </div>
    );
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
      <div className="space-y-5 rounded-2xl border bg-card p-4 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
            Question {index + 1} of {turns.length}
            {turns[index].followUp && " · follow-up"}
          </p>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            aria-pressed={readAloud}
            onClick={() => {
              stopSpeaking();
              setReadAloud((v) => !v);
            }}
          >
            {readAloud ? <Volume2 /> : <VolumeX />} Read aloud {readAloud ? "on" : "off"}
          </Button>
        </div>

        <h2 className="font-heading text-xl leading-snug font-semibold break-words sm:text-2xl">{question}</h2>

        <div className="space-y-1.5">
          <label htmlFor="answer" className="sr-only">
            Your answer
          </label>
          <Textarea
            id="answer"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            maxLength={MAX_ANSWER_CHARS}
            disabled={busy}
            placeholder={mic.supported ? "Start talking after the question, or type here" : "Type your answer"}
            className={`min-h-48 rounded-2xl p-4 text-base md:text-sm ${mic.listening ? "border-rose-400 ring-3 ring-rose-400/20" : ""}`}
          />
          <div className="flex justify-between gap-2 text-xs text-muted-foreground">
            <span aria-live="polite" className={mic.listening ? "font-medium text-rose-600 dark:text-rose-300" : undefined}>
              {mic.listening ? mic.interim || "Listening…" : mic.error}
            </span>
            <span className="shrink-0 tabular-nums">
              {answer.length}/{MAX_ANSWER_CHARS}
            </span>
          </div>
          {!mic.supported && (
            <p className="text-xs text-muted-foreground">Voice input isn&apos;t available in this browser. Try Chrome or Edge.</p>
          )}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <button type="button" className={main} onClick={() => submit(spoken)} disabled={busy || !spoken}>
            {busy ? "Saving…" : "Submit answer"} <ArrowRight className="size-4" aria-hidden />
          </button>
          {mic.supported && (
            <Button type="button" variant={mic.listening ? "destructive" : "outline"} className="h-11 rounded-xl px-4" onClick={toggleMic} disabled={busy}>
              {mic.listening ? <MicOff /> : <Mic />} {mic.listening ? "Stop" : "Speak"}
            </Button>
          )}
          <Button variant="ghost" className="h-11 rounded-xl sm:ml-auto" onClick={() => submit("")} disabled={busy}>
            Skip question
          </Button>
        </div>
      </div>

      <aside className="space-y-4">
        <section className="rounded-2xl bg-linear-to-br from-[#2b1d72] via-[#4a2fb8] to-[#3b2699] p-5 text-white dark:ring-1 dark:ring-white/10" aria-label="Progress">
          <p className="text-xs font-semibold tracking-wider text-violet-200 uppercase">Progress</p>
          <p className="mt-2 font-heading text-2xl font-bold tabular-nums">
            {index} of {turns.length}
          </p>
          <div className="mt-3 flex gap-1" aria-hidden>
            {turns.map((t, i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full ${i < index ? "bg-white" : i === index ? "bg-violet-300" : "bg-violet-400/25"}`} />
            ))}
          </div>
          {hasAnswer && (
            <button
              type="button"
              className="mt-5 w-full rounded-xl border border-violet-400/60 py-2.5 text-sm font-semibold text-violet-100 outline-none hover:bg-white/10 focus-visible:ring-3 focus-visible:ring-violet-300 disabled:opacity-50"
              onClick={finish}
              disabled={busy}
            >
              End and get report
            </button>
          )}
        </section>
        <section className="rounded-2xl border bg-card p-5">
          <h3 className="font-heading text-sm font-semibold">A good answer</h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
            <li>Starts with the direct point</li>
            <li>Uses one real example</li>
            <li>Says what changed because of you</li>
            <li>Takes about two minutes</li>
          </ul>
        </section>
      </aside>
    </div>
  );
}
