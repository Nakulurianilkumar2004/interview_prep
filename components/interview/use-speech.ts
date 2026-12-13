"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

// Voice in and out using only what the browser provides — no AI speech models.

type RecognitionResult = { isFinal: boolean; 0: { transcript: string } };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<RecognitionResult> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function recognitionClass(): (new () => Recognition) | undefined {
  const w = window as unknown as {
    SpeechRecognition?: new () => Recognition;
    webkitSpeechRecognition?: new () => Recognition;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

const ERRORS: Record<string, string> = {
  "not-allowed": "Microphone access is blocked. Allow it in your browser, or type your answer.",
  "service-not-allowed": "Voice input is turned off in this browser. Please type your answer.",
  "audio-capture": "No microphone found. Please type your answer.",
  network: "Voice recognition needs an internet connection. You can type instead.",
};

const never = () => () => {};

export function useSpeechRecognition(onFinalText: (text: string) => void) {
  // false on the server, so the first client render matches it.
  const supported = useSyncExternalStore(never, () => !!recognitionClass(), () => false);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const current = useRef<Recognition | null>(null);
  const callback = useRef(onFinalText);

  useEffect(() => {
    callback.current = onFinalText;
  }, [onFinalText]);

  /** Drops the session at once, ignoring anything still being recognised. */
  const stop = useCallback(() => {
    const r = current.current;
    current.current = null;
    if (r) {
      r.onresult = r.onerror = r.onend = null;
      r.abort();
    }
    setListening(false);
    setInterim("");
  }, []);

  const start = useCallback(() => {
    const Ctor = recognitionClass();
    if (!Ctor || current.current) return;
    const r = new Ctor();
    r.lang = "en-IN";
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      let pending = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i];
        if (result.isFinal) callback.current(result[0].transcript.trim());
        else pending += result[0].transcript;
      }
      setInterim(pending);
    };
    r.onerror = (e) => {
      if (ERRORS[e.error]) {
        setError(ERRORS[e.error]);
        stop();
      }
    };
    // Browsers end the session after a pause; carry on until the student stops.
    r.onend = () => {
      if (current.current !== r) return;
      try {
        r.start();
      } catch {
        stop();
      }
    };
    setError(null);
    try {
      r.start();
      current.current = r;
      setListening(true);
    } catch {
      setError("Couldn't start the microphone. Please type your answer.");
    }
  }, [stop]);

  useEffect(() => stop, [stop]);

  return { supported, listening, interim, error, start, stop };
}

/**
 * Reads the text out and calls onDone once it has finished, or straight away if
 * the browser can't or won't speak. Returns a cancel function; after cancelling,
 * onDone is never called.
 */
export function speak(text: string, onDone: () => void): () => void {
  const synth = typeof window === "undefined" ? undefined : window.speechSynthesis;
  let settled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const done = () => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    onDone();
  };
  const cancel = () => {
    settled = true;
    clearTimeout(timer);
    synth?.cancel();
  };

  if (!synth) {
    done();
    return cancel;
  }
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-IN";
  utterance.onend = done;
  utterance.onerror = done; // e.g. autoplay blocked after a page reload
  synth.speak(utterance);

  // Some browsers never fire onend, so check back once it should have finished.
  const watch = () => {
    if (synth.speaking) timer = setTimeout(watch, 500);
    else done();
  };
  timer = setTimeout(watch, 1500);
  return cancel;
}

export function stopSpeaking() {
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
}
