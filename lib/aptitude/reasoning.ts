// Logical reasoning topics: generated where the answer can be computed, written
// by hand for puzzles.
import { fromLines, int, near, pick, shuffle, type Raw, type Rng, type Topic } from "./core";

const comesNext = (series: (number | string)[]) => `What comes next: ${series.join(", ")}, ?`;

const numberSeries: ((r: Rng) => Raw)[] = [
  (r) => {
    const start = int(r, 2, 30);
    const step = int(r, 3, 15);
    const next = start + step * 5;
    return { text: comesNext([0, 1, 2, 3, 4].map((i) => start + step * i)), ...near(r, next), explanation: `Add ${step} each time.` };
  },
  (r) => {
    const start = int(r, 2, 9);
    const ratio = pick(r, [2, 3, 4]);
    return { text: comesNext([0, 1, 2, 3].map((i) => start * ratio ** i)), ...near(r, start * ratio ** 4), explanation: `Multiply by ${ratio} each time.` };
  },
  (r) => {
    const series = [int(r, 1, 15)];
    const first = int(r, 2, 7);
    for (let i = 0; i < 4; i++) series.push(series[i] + first + i * 2);
    const next = series[4] + first + 8;
    return { text: comesNext(series), ...near(r, next), explanation: `The gaps grow by 2: ${first}, ${first + 2}, ${first + 4}, …` };
  },
  (r) => {
    const n = int(r, 2, 9);
    const add = pick(r, [-1, 1, 2]);
    const next = (n + 4) ** 2 + add;
    return {
      text: comesNext([0, 1, 2, 3].map((i) => (n + i) ** 2 + add)),
      ...near(r, next),
      explanation: `Each term is a square ${add < 0 ? "minus 1" : `plus ${add}`}; the next is ${n + 4}².`,
    };
  },
  (r) => {
    const series = [int(r, 1, 9), int(r, 3, 12)];
    for (let i = 2; i < 6; i++) series.push(series[i - 1] + series[i - 2]);
    const next = series[5] + series[4];
    return { text: comesNext(series), ...near(r, next), explanation: "Each term is the sum of the two before it." };
  },
  (r) => {
    const a = int(r, 2, 20);
    const b = int(r, 40, 80);
    const series = [a, b, a + 3, b - 5, a + 6, b - 10, a + 9];
    return { text: comesNext(series), ...near(r, b - 15), explanation: "Two series alternate: one rises by 3, the other falls by 5." };
  },
  (r) => {
    const start = int(r, 2, 6);
    const series = [start];
    for (let i = 0; i < 4; i++) series.push(series[i] * 2 + 1);
    return { text: comesNext(series), ...near(r, series[4] * 2 + 1), explanation: "Double the previous term and add 1." };
  },
];

const letter = (i: number) => String.fromCharCode(65 + ((i % 26) + 26) % 26);

const letterSeries: ((r: Rng) => Raw)[] = [
  (r) => {
    const start = int(r, 0, 25);
    const step = int(r, 2, 5);
    const at = (i: number) => letter(start + step * i);
    return {
      text: comesNext([0, 1, 2, 3].map(at)),
      correct: at(4),
      wrong: [letter(start + step * 4 + 1), letter(start + step * 4 - 1), letter(start + step * 5)],
      explanation: `Move ${step} letters forward each time (after Z comes A).`,
    };
  },
  (r) => {
    const start = int(r, 0, 20);
    const pair = (i: number) => letter(start + i) + letter(25 - start - i);
    return {
      text: comesNext([0, 1, 2].map(pair)),
      correct: pair(3),
      wrong: [letter(start + 3) + letter(25 - start - 2), letter(start + 4) + letter(25 - start - 3), letter(start + 4) + letter(25 - start - 4)],
      explanation: "The first letter moves forward by one and the second moves back by one.",
    };
  },
  (r) => {
    const start = int(r, 0, 25);
    const at = (n: number) => letter(start + (n * (n + 1)) / 2);
    return {
      text: comesNext([0, 1, 2, 3].map(at)),
      correct: at(4),
      wrong: [letter(start + 9), letter(start + 11), letter(start + 12)],
      explanation: "The jumps grow by one each time: +1, +2, +3, +4.",
    };
  },
];

const WORDS = ["TRAIN", "PLANT", "CLOUD", "BRICK", "MANGO", "RIVER", "CHAIR", "LIGHT", "STONE", "WATER", "HOUSE", "PENCIL", "GARDEN", "MARKET", "SILVER", "ORANGE"];
const shiftWord = (w: string, by: number) => [...w].map((c) => letter(c.charCodeAt(0) - 65 + by)).join("");
const letterSum = (w: string) => [...w].reduce((a, c) => a + c.charCodeAt(0) - 64, 0);

const coding: ((r: Rng) => Raw)[] = [
  (r) => {
    const shift = int(r, 1, 5);
    const [first, second] = shuffle(r, WORDS);
    return {
      text: `In a code, ${first} is written as ${shiftWord(first, shift)}. How is ${second} written in that code?`,
      correct: shiftWord(second, shift),
      wrong: [shiftWord(second, shift + 1), shiftWord(second, -shift), shiftWord(second, shift + 2)],
      explanation: `Each letter moves ${shift} place${shift > 1 ? "s" : ""} forward.`,
    };
  },
  (r) => {
    const [first, second] = shuffle(r, WORDS);
    return {
      text: `If each letter is worth its place in the alphabet, so that ${first} = ${letterSum(first)}, what is ${second}?`,
      ...near(r, letterSum(second)),
      explanation: `Add the positions of the letters of ${second}: ${letterSum(second)}.`,
    };
  },
  (r) => {
    const [first, second] = shuffle(r, WORDS);
    const mirror = (w: string) => [...w].map((c) => letter(25 - (c.charCodeAt(0) - 65))).join("");
    return {
      text: `In a code, ${first} is written as ${mirror(first)}. How is ${second} written?`,
      correct: mirror(second),
      wrong: [shiftWord(mirror(second), 1), shiftWord(mirror(second), -1), [...mirror(second)].reverse().join("")],
      explanation: "Each letter is replaced by its opposite: A↔Z, B↔Y and so on.",
    };
  },
];

const DIRECTIONS = ["North", "East", "South", "West"];

const directions: ((r: Rng) => Raw)[] = [
  (r) => {
    const [a, b, c] = pick(r, [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [20, 21, 29]] as const);
    const first = pick(r, ["north", "south", "east", "west"]);
    const turn = pick(r, ["right", "left"]);
    return {
      text: `A person walks ${a} km ${first}, then turns ${turn} and walks ${b} km. How far are they from the start?`,
      ...near(r, c, " km"),
      explanation: `The two legs are at right angles: √(${a}² + ${b}²) = ${c} km.`,
    };
  },
  (r) => {
    const start = int(r, 0, 3);
    const turns = [0, 1, 2].map(() => pick(r, ["right", "left"] as const));
    const end = turns.reduce((d, t) => (d + (t === "right" ? 1 : 3)) % 4, start);
    return {
      text: `You face ${DIRECTIONS[start]}, then turn ${turns.join(", then ")}. Which way do you face now?`,
      correct: DIRECTIONS[end],
      wrong: DIRECTIONS.filter((_, i) => i !== end),
      explanation: `Turning one step at a time from ${DIRECTIONS[start]} ends at ${DIRECTIONS[end]}.`,
    };
  },
  (r) => {
    const north = int(r, 8, 20);
    const east = int(r, 3, 15);
    const south = int(r, 2, north - 1);
    return {
      text: `Ravi walks ${north} m north, ${east} m east and then ${south} m south. How far north of his starting point is he?`,
      ...near(r, north - south, " m"),
      explanation: `East does not change the northward distance: ${north} − ${south} = ${north - south} m.`,
    };
  },
];

const NAMES = ["Kiran", "Meera", "Arjun", "Sana", "Vikram", "Divya", "Rahul", "Nisha"];

const ranking: ((r: Rng) => Raw)[] = [
  (r) => {
    const name = pick(r, NAMES);
    const left = int(r, 6, 30);
    const right = int(r, 6, 30);
    return {
      text: `In a row, ${name} is ${left}th from the left and ${right}th from the right. How many people are in the row?`,
      ...near(r, left + right - 1),
      explanation: `${left} + ${right} − 1 = ${left + right - 1}, because ${name} is counted twice.`,
    };
  },
  (r) => {
    const name = pick(r, NAMES);
    const total = int(r, 30, 80);
    const top = int(r, 5, 25);
    return {
      text: `In a class of ${total}, ${name} ranks ${top}th from the top. What is the rank from the bottom?`,
      ...near(r, total - top + 1),
      explanation: `${total} − ${top} + 1 = ${total - top + 1}.`,
    };
  },
  (r) => {
    const [a, b] = shuffle(r, NAMES);
    const left = int(r, 5, 15);
    const gap = int(r, 3, 9);
    return {
      text: `${a} is ${left}th from the left in a row. ${b} is ${gap} places to the right of ${a}. What is ${b}'s position from the left?`,
      ...near(r, left + gap),
      explanation: `${left} + ${gap} = ${left + gap}.`,
    };
  },
];

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const clocks: ((r: Rng) => Raw)[] = [
  (r) => {
    const h = int(r, 1, 11);
    const m = pick(r, [0, 10, 20, 30, 40, 50]);
    const raw = Math.abs(30 * h - 5.5 * m);
    const angle = Math.min(raw, 360 - raw);
    return {
      text: `What is the smaller angle between the hands of a clock at ${h}:${String(m).padStart(2, "0")}?`,
      ...near(r, angle, "°"),
      explanation: `|30 × ${h} − 5.5 × ${m}| = ${raw}°, and the smaller angle is ${angle}°.`,
    };
  },
  (r) => {
    const today = int(r, 0, 6);
    const after = int(r, 30, 400);
    const end = (today + after) % 7;
    return {
      text: `If today is ${DAYS[today]}, what day will it be after ${after} days?`,
      correct: DAYS[end],
      wrong: shuffle(r, DAYS.filter((_, i) => i !== end)).slice(0, 3),
      explanation: `${after} leaves a remainder of ${after % 7} when divided by 7.`,
    };
  },
  (r) => {
    const today = int(r, 0, 6);
    const ago = int(r, 20, 300);
    const day = (((today - ago) % 7) + 7) % 7;
    return {
      text: `If today is ${DAYS[today]}, what day was it ${ago} days ago?`,
      correct: DAYS[day],
      wrong: shuffle(r, DAYS.filter((_, i) => i !== day)).slice(0, 3),
      explanation: `${ago} leaves a remainder of ${ago % 7}; count back that many days.`,
    };
  },
];

const oddOne: ((r: Rng) => Raw)[] = [
  (r) => {
    const squares = shuffle(r, [16, 25, 36, 49, 64, 81, 100, 121, 144, 169]).slice(0, 3);
    const odd = pick(r, [20, 27, 45, 50, 63, 90, 111, 150]);
    return { text: `Find the odd one out: ${shuffle(r, [...squares, odd]).join(", ")}`, correct: String(odd), wrong: squares.map(String), explanation: `${odd} is not a perfect square.` };
  },
  (r) => {
    const primes = shuffle(r, [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53]).slice(0, 3);
    const odd = pick(r, [21, 27, 33, 39, 49, 51, 57]);
    return { text: `Find the odd one out: ${shuffle(r, [...primes, odd]).join(", ")}`, correct: String(odd), wrong: primes.map(String), explanation: `${odd} is not a prime number.` };
  },
  (r) => {
    const k = pick(r, [6, 7, 9, 11, 13]);
    const multiples = shuffle(r, [2, 3, 4, 5, 6, 8, 9, 12]).slice(0, 3).map((m) => m * k);
    const odd = k * int(r, 3, 10) + int(r, 1, 3);
    return { text: `Find the odd one out: ${shuffle(r, [...multiples, odd]).join(", ")}`, correct: String(odd), wrong: multiples.map(String), explanation: `The others are all multiples of ${k}.` };
  },
];

const analogy: ((r: Rng) => Raw)[] = [
  (r) => {
    const a = int(r, 3, 12);
    const b = a + int(r, 1, 6);
    const power = pick(r, [2, 3]);
    return { text: `${a} : ${a ** power} :: ${b} : ?`, ...near(r, b ** power), explanation: `The second number is the first ${power === 2 ? "squared" : "cubed"}.` };
  },
  (r) => {
    const a = int(r, 3, 15);
    const b = a + int(r, 2, 8);
    return { text: `${a} : ${a * (a + 1)} :: ${b} : ?`, ...near(r, b * (b + 1)), explanation: `n becomes n × (n + 1).` };
  },
  (r) => {
    const a = int(r, 0, 10);
    const b = a + int(r, 3, 10);
    const pair = (i: number) => letter(i) + letter(i + 2);
    return { text: `${pair(a)} is to ${pair(a + 1)} as ${pair(b)} is to ?`, correct: pair(b + 1), wrong: [pair(b + 2), letter(b + 1) + letter(b + 2), letter(b) + letter(b + 3)], explanation: "Both letters move one step forward." };
  },
];

const BLOOD = fromLines([
  "Pointing to a boy, Meena says, “He is the son of my mother's only son.” How is the boy related to Meena?~Nephew~Brother~Son~Cousin~Her mother's only son is her brother, so the boy is his son.",
  "Pointing to a woman, Ravi says, “She is the daughter of my father's only son.” How is the woman related to Ravi?~Daughter~Sister~Niece~Wife~His father's only son is Ravi himself.",
  "A is the brother of B. B is the daughter of C. D is the father of A. How is C related to D?~Wife~Sister~Daughter~Mother~D is the father of A and B, so C, their other parent, is D's wife.",
  "P is the sister of Q. Q is the son of R. R is the daughter of S. How is S related to P?~Grandparent~Parent~Sibling~Cousin~R is P's mother and S is R's parent.",
  "Introducing a man, Asha says, “His mother is the only daughter of my father.” How is Asha related to the man?~Mother~Sister~Aunt~Grandmother~The only daughter of her father is Asha herself.",
  "X's father is Y's brother. Y is a man. How is Y related to X?~Uncle~Cousin~Grandfather~Brother~A father's brother is an uncle.",
  "Anil says, “This girl is the wife of the grandson of my mother.” Anil has no brothers or sisters. How is the girl related to Anil?~Daughter-in-law~Daughter~Niece~Wife~His mother's grandson is Anil's son, and the girl is that son's wife.",
  "M is the father of N, but N is not M's son. How is N related to M?~Daughter~Sister~Niece~Mother~If N is M's child but not a son, N is a daughter.",
  "A woman says, “That man's wife is my mother's daughter-in-law.” She has one brother. Who is the man?~Her brother~Her father~Her husband~Her uncle~Her mother's daughter-in-law is her brother's wife.",
  "K is L's mother's sister. M is K's son. How is M related to L?~Cousin~Brother~Nephew~Uncle~Children of two sisters are cousins.",
  "If “A + B” means A is the father of B and “A − B” means A is the wife of B, what does “P − Q + R” mean?~P is the mother of R~P is the sister of R~P is the daughter of R~P is the grandmother of R~P is Q's wife and Q is R's father.",
  "Looking at a photo, Sunil says, “His father is my father's son. I have no brothers or sisters.” Whose photo is it?~His son's~His own~His father's~His nephew's~My father's son is Sunil himself, so he is the father of the person in the photo.",
]);

const SYLLOGISMS = fromLines(
  [
    ["All roses are flowers. All flowers are plants.", "All roses are plants", "All plants are roses", "No rose is a plant", "All flowers are roses", "The sets nest: roses inside flowers inside plants."],
    ["All cats are animals. Some animals are wild.", "No definite conclusion about cats being wild", "Some cats are wild", "All cats are wild", "No cat is wild", "The wild animals need not include any cat."],
    ["No pen is a book. All books are papers.", "Some papers are not pens", "No paper is a pen", "All papers are pens", "Some pens are books", "The papers that are books cannot be pens."],
    ["Some doctors are writers. All writers are readers.", "Some doctors are readers", "All doctors are readers", "All readers are writers", "No doctor is a reader", "The doctors who write are also readers."],
    ["All squares are rectangles. No rectangle is a circle.", "No square is a circle", "Some squares are circles", "All circles are squares", "Some circles are rectangles", "Squares lie inside rectangles, which exclude circles."],
    ["Some apples are red. All red things are bright.", "Some apples are bright", "All apples are bright", "All bright things are red", "No apple is bright", "The red apples are bright."],
    ["All engineers are graduates. Ravi is a graduate.", "Ravi may or may not be an engineer", "Ravi is an engineer", "Ravi is not an engineer", "All graduates are engineers", "Being a graduate does not make someone an engineer."],
    ["No metal is wood. Iron is a metal.", "Iron is not wood", "Iron is wood", "Some wood is iron", "No conclusion follows", "Iron is inside metals, which exclude wood."],
    ["All phones are devices. Some devices are expensive.", "No definite conclusion about phones being expensive", "All phones are expensive", "Some phones are expensive", "No phone is expensive", "The expensive devices may not be phones."],
    ["Some birds are swimmers. No swimmer is a tree.", "Some birds are not trees", "No bird is a tree", "Some trees are birds", "All birds swim", "The birds that swim cannot be trees."],
    ["All A are B. All C are B.", "No definite relation between A and C", "All A are C", "All C are A", "No A is C", "Two sets inside B may or may not overlap."],
    ["If it rains, the match is cancelled. The match was not cancelled.", "It did not rain", "It rained", "It may have rained", "The match was postponed", "If rain had fallen, the match would have been cancelled."],
  ].map(([premise, correct, a, b, c, why]) => `${premise} Which conclusion follows?~${correct}~${a}~${b}~${c}~${why}`),
);

const SEATING = fromLines([
  "Five people P, Q, R, S, T sit in a row facing north. R is in the middle. P is at the left end. Q is immediately right of R. T is at the right end. Who sits immediately left of R?~S~P~Q~T~The order is P, S, R, Q, T.",
  "A, B, C, D sit in a row. B is to the immediate right of A. C is to the immediate right of B. D is at the far left. Who is at the far right?~C~A~B~D~The order is D, A, B, C.",
  "Six people sit around a round table facing the centre. A is opposite D. B is immediately right of A. C is opposite B. E is between D and B going on from B. Where is F?~Between C and A~Between B and E~Between D and C~Opposite A~Seats going right from A are B, E, D, C, F.",
  "In a row of five chairs, M sits second from the left. N sits two places to the right of M. O sits at one end next to M. Who can be in the middle if P and Q fill the rest?~P or Q~M~N~O~Seats are O, M, _, N, _.",
  "Four friends sit at a square table, one on each side, facing inwards. Ana is facing north. Ben is on her right. Cy is opposite Ana. Which way does Ben face?~West~East~North~South~Ana sits on the south side; her right is east, so Ben sits east and faces west.",
  "Seven books are stacked. The red one is fourth from the top. The blue one is two places below the red one. What is the blue book's position from the bottom?~Second~Third~First~Fourth~Blue is sixth from the top, which is second from the bottom.",
  "X, Y and Z stand in a queue. X is not first. Z is not last. Y is behind X. What is the order?~Z, X, Y~X, Y, Z~Y, X, Z~X, Z, Y~Y is behind X and X is not first, so Z leads.",
  "Eight people sit in two rows of four facing each other. If J sits at the left end of the north-facing row, who is J looking at?~The person at the matching seat of the other row~The person at the diagonal end~The second person of the same row~Nobody~In facing rows, people in the same column look at each other.",
  "Five people E, F, G, H, I sit in a row. E is at the right end. F is second to the left of E. G is immediately left of F. H is at the left end. Where is I?~Between F and E~Between H and G~Between G and F~At the left end~The order is H, G, F, I, E.",
  "A, B, C sit in a row. A is left of B. C is left of A. Who is in the middle?~A~B~C~Cannot be determined~The order is C, A, B.",
]);

const gen = (id: string, name: string, make: ((r: Rng) => Raw)[], notes: string[]): Topic => ({ id, name, section: "reasoning", make, notes });
const written = (id: string, name: string, items: Raw[], notes: string[]): Topic => ({ id, name, section: "reasoning", items, notes });

export const REASONING_TOPICS: Topic[] = [
  gen("series", "Number series", numberSeries, ["Check differences first, then ratios.", "Look for squares, cubes and sums of earlier terms.", "If it zig-zags, split it into two series."]),
  gen("letters", "Letter series", letterSeries, ["Write letter positions: A=1 … Z=26.", "Check whether the jump is fixed or growing."]),
  gen("coding", "Coding and decoding", coding, ["Compare the first letters to find the rule.", "Common rules: fixed shift, opposite letter, sum of positions."]),
  gen("direction", "Directions", directions, ["Draw it: north up, east right.", "Right turns go N → E → S → W.", "Use Pythagoras for the straight-line distance."]),
  gen("ranking", "Ranking and order", ranking, ["Total = rank from left + rank from right − 1."]),
  gen("clocks", "Clocks and calendar", clocks, ["Angle = |30 × hours − 5.5 × minutes|.", "Only the remainder after dividing by 7 matters for weekdays."]),
  gen("oddone", "Odd one out", oddOne, ["Test for squares, primes and common multiples."]),
  gen("analogy", "Analogies", analogy, ["State the link in the first pair, then apply it to the second."]),
  written("blood", "Blood relations", BLOOD, ["Draw a family tree, one line per generation.", "Do not assume gender from a name or letter unless the question tells you."]),
  written("syllogism", "Syllogisms", SYLLOGISMS, ["Draw circles (Venn diagrams).", "A conclusion follows only if it is true in every possible drawing."]),
  written("seating", "Seating and arrangement", SEATING, ["Fix the definite positions first.", "Around a table, decide which way people face before using left and right."]),
];
