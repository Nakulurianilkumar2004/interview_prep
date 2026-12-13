import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { speak } from "../components/interview/use-speech";

type Utterance = { onend?: () => void; onerror?: () => void };

function fakeBrowser() {
  const spoken: Utterance[] = [];
  const synth = { speaking: true, cancel() {}, speak: (u: Utterance) => void spoken.push(u) };
  Object.assign(globalThis, {
    window: { speechSynthesis: synth },
    SpeechSynthesisUtterance: class {},
  });
  return { synth, spoken };
}

test("the mic callback waits for the question to finish, and runs once", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const { synth, spoken } = fakeBrowser();
  let calls = 0;
  speak("Question?", () => calls++);
  mock.timers.tick(10_000);
  assert.equal(calls, 0);
  spoken[0].onend!();
  synth.speaking = false;
  mock.timers.tick(10_000);
  assert.equal(calls, 1);
  mock.timers.reset();
});

test("it still runs if the browser never reports the end", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const { synth } = fakeBrowser();
  synth.speaking = false;
  let calls = 0;
  speak("Question?", () => calls++);
  mock.timers.tick(1500);
  assert.equal(calls, 1);
  mock.timers.reset();
});

test("a cancelled question never opens the mic", () => {
  const { spoken } = fakeBrowser();
  let calls = 0;
  speak("Question?", () => calls++)();
  spoken[0].onerror!();
  assert.equal(calls, 0);
});
