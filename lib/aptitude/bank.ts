// The question bank: every topic, and how questions are drawn from them.
import { APTITUDE_SECTIONS, pick, shuffle, type AptitudeSection, type Question, type Raw, type Rng, type Topic } from "./core";
import { CS_TOPICS } from "./cs";
import { QUANT_TOPICS } from "./quant";
import { REASONING_TOPICS } from "./reasoning";
import { VERBAL_TOPICS } from "./verbal";

export { APTITUDE_SECTIONS, seededRng, shuffle, type AptitudeSection, type Question, type Topic } from "./core";

export const TOPICS: Topic[] = [...QUANT_TOPICS, ...REASONING_TOPICS, ...VERBAL_TOPICS, ...CS_TOPICS];
export const topicById = (id: string) => TOPICS.find((t) => t.id === id);
export const topicByName = (name: string) => TOPICS.find((t) => t.name === name);
export const sectionTopics = (section: AptitudeSection) => TOPICS.filter((t) => t.section === section);

/** Hand-written questions across all topics; generated topics come on top of these. */
export const WRITTEN_COUNT = TOPICS.reduce((n, t) => n + (t.items?.length ?? 0), 0);
export const SECTION_IDS = Object.keys(APTITUDE_SECTIONS) as AptitudeSection[];

function finish(r: Rng, topic: Topic, raw: Raw): Question {
  const options = shuffle(r, [raw.correct, ...raw.wrong.slice(0, 3)]);
  return {
    section: topic.section,
    topic: topic.name,
    text: raw.text,
    options,
    answer: options.indexOf(raw.correct),
    explanation: raw.explanation,
  };
}

/** Takes one question at a time from each topic in turn, so a test covers as many as possible. */
function draw(r: Rng, topics: Topic[], count: number): Question[] {
  const queues = new Map(topics.filter((t) => t.items).map((t) => [t.id, shuffle(r, t.items!)]));
  const seen = new Set<string>();
  const out: Question[] = [];
  let order = shuffle(r, topics);
  for (let attempt = 0; out.length < count && attempt < count * 30; attempt++) {
    const i = attempt % order.length;
    if (i === 0 && attempt > 0) order = shuffle(r, topics);
    const topic = order[i];
    const raw = topic.make ? pick(r, topic.make)(r) : queues.get(topic.id)!.shift();
    if (!raw) continue;
    const key = `${raw.text}|${raw.correct}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(finish(r, topic, raw));
  }
  return out;
}

export const sectionQuestions = (r: Rng, section: AptitudeSection, count: number) => draw(r, sectionTopics(section), count);
export const topicQuestions = (r: Rng, topic: Topic, count: number) => draw(r, [topic], count);
