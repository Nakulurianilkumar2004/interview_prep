// Generated quantitative topics. Numbers are chosen so every answer is exact.
import { fraction, fractionChoices, gcd, int, near, pick, type Raw, type Rng, type Topic } from "./core";

const percentages: ((r: Rng) => Raw)[] = [
  (r) => {
    const base = int(r, 4, 60) * 20;
    const pct = pick(r, [5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 75]);
    const value = (base * pct) / 100;
    return { text: `What is ${pct}% of ${base}?`, ...near(r, value), explanation: `${base} × ${pct} / 100 = ${value}.` };
  },
  (r) => {
    const total = pick(r, [40, 50, 80, 120, 200, 250, 400, 500]);
    const pct = pick(r, [20, 30, 40, 60, 70, 80, 90]);
    const scored = (total * pct) / 100;
    return { text: `A student scored ${scored} out of ${total}. What is the percentage?`, ...near(r, pct, "%"), explanation: `${scored} / ${total} × 100 = ${pct}%.` };
  },
  (r) => {
    const base = int(r, 2, 40) * 1000;
    const rate = pick(r, [10, 20]);
    const after = (base * (100 + rate) * (100 + rate)) / 10000;
    return {
      text: `A town of ${base} people grows ${rate}% each year. What is its population after 2 years?`,
      ...near(r, after),
      explanation: `${base} × (1 + ${rate}/100)² = ${after}.`,
    };
  },
  (r) => {
    const p = pick(r, [10, 20, 30, 40, 50]);
    const price = int(r, 2, 40) * 100;
    const loss = (p * p) / 100;
    return {
      text: `The price of an item costing ₹${price} is raised by ${p}% and then lowered by ${p}%. What is the net percentage change?`,
      correct: `${loss}% decrease`,
      wrong: ["No change", `${loss}% increase`, `${p}% decrease`],
      explanation: `Net change = −p²/100 = −${loss}%.`,
    };
  },
];

const profitLoss: ((r: Rng) => Raw)[] = [
  (r) => {
    const cost = int(r, 4, 80) * 50;
    const pct = pick(r, [10, 20, 30, 40, 50]);
    const sell = cost + (cost * pct) / 100;
    return {
      text: `An item bought for ₹${cost} is sold for ₹${sell}. What is the profit percentage?`,
      ...near(r, pct, "%"),
      explanation: `Profit = ${sell - cost}. ${sell - cost} / ${cost} × 100 = ${pct}%.`,
    };
  },
  (r) => {
    const cost = int(r, 4, 80) * 100;
    const pct = pick(r, [5, 10, 15, 20, 25]);
    const sell = cost - (cost * pct) / 100;
    return {
      text: `A table costing ₹${cost} is sold at a loss of ${pct}%. What is the selling price?`,
      ...near(r, sell, "", "₹"),
      explanation: `SP = ${cost} × (100 − ${pct}) / 100 = ₹${sell}.`,
    };
  },
  (r) => {
    const a = pick(r, [10, 20, 30, 40, 50]);
    const b = pick(r, [10, 20, 30, 40]);
    const net = a + b - (a * b) / 100;
    return {
      text: `Successive discounts of ${a}% and ${b}% are equal to what single discount?`,
      ...near(r, net, "%"),
      explanation: `a + b − ab/100 = ${a} + ${b} − ${(a * b) / 100} = ${net}%.`,
    };
  },
  (r) => {
    const marked = int(r, 4, 60) * 100;
    const d = pick(r, [10, 15, 20, 25, 30]);
    const sell = marked - (marked * d) / 100;
    return {
      text: `After a ${d}% discount a jacket sells for ₹${sell}. What was its marked price?`,
      ...near(r, marked, "", "₹"),
      explanation: `Marked price = ${sell} × 100 / (100 − ${d}) = ₹${marked}.`,
    };
  },
];

const interest: ((r: Rng) => Raw)[] = [
  (r) => {
    const p = int(r, 2, 40) * 500;
    const rate = pick(r, [4, 5, 6, 8, 10, 12]);
    const years = int(r, 2, 6);
    const si = (p * rate * years) / 100;
    return {
      text: `Find the simple interest on ₹${p} at ${rate}% a year for ${years} years.`,
      ...near(r, si, "", "₹"),
      explanation: `SI = P × R × T / 100 = ${p} × ${rate} × ${years} / 100 = ₹${si}.`,
    };
  },
  (r) => {
    const p = int(r, 1, 30) * 1000;
    const rate = pick(r, [10, 20]);
    const ci = (p * (100 + rate) * (100 + rate)) / 10000 - p;
    return {
      text: `What is the compound interest on ₹${p} at ${rate}% a year, compounded yearly, for 2 years?`,
      ...near(r, ci, "", "₹"),
      explanation: `Amount = ${p} × (1 + ${rate}/100)² = ₹${p + ci}, so interest = ₹${ci}.`,
    };
  },
  (r) => {
    const p = int(r, 1, 30) * 1000;
    const rate = pick(r, [10, 20]);
    const diff = (p * rate * rate) / 10000;
    return {
      text: `What is the difference between compound and simple interest on ₹${p} at ${rate}% a year for 2 years?`,
      ...near(r, diff, "", "₹"),
      explanation: `For 2 years, CI − SI = P × (R/100)² = ₹${diff}.`,
    };
  },
  (r) => {
    const p = int(r, 2, 30) * 500;
    const rate = pick(r, [5, 8, 10, 12]);
    const years = int(r, 2, 5);
    const si = (p * rate * years) / 100;
    return {
      text: `A sum earns ₹${si} simple interest in ${years} years at ${rate}% a year. What is the sum?`,
      ...near(r, p, "", "₹"),
      explanation: `P = SI × 100 / (R × T) = ${si} × 100 / (${rate} × ${years}) = ₹${p}.`,
    };
  },
];

/** [A days, B days, days together] */
const WORK = [[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [12, 24, 8], [20, 30, 12], [15, 30, 10], [8, 24, 6], [18, 36, 12], [30, 45, 18], [10, 40, 8], [21, 28, 12], [40, 60, 24], [36, 45, 20]] as const;

const timeWork: ((r: Rng) => Raw)[] = [
  (r) => {
    const [a, b, t] = pick(r, WORK);
    return {
      text: `A can finish a job in ${a} days and B in ${b} days. Working together, how many days will they take?`,
      ...near(r, t, " days"),
      explanation: `Work per day = 1/${a} + 1/${b} = 1/${t}, so ${t} days.`,
    };
  },
  (r) => {
    const [a, b, t] = pick(r, WORK);
    return {
      text: `A and B together finish a job in ${t} days. A alone takes ${a} days. How long does B take alone?`,
      ...near(r, b, " days"),
      explanation: `B's work per day = 1/${t} − 1/${a} = 1/${b}.`,
    };
  },
  (r) => {
    // [hours to fill, hours for the leak to empty, hours with both]
    const [fill, leak, both] = pick(r, [[2, 3, 6], [3, 4, 12], [4, 6, 12], [6, 8, 24], [6, 10, 15], [8, 12, 24], [10, 15, 30], [12, 20, 30], [12, 18, 36], [15, 20, 60]] as const);
    return {
      text: `A pipe fills a tank in ${fill} hours and a leak can empty it in ${leak} hours. With both open, how long does it take to fill the empty tank?`,
      ...near(r, both, " hours"),
      explanation: `Net fill per hour = 1/${fill} − 1/${leak} = 1/${both}.`,
    };
  },
  (r) => {
    // [workers, days, other workers]: the division always comes out whole
    const [men, days, other] = pick(r, [[6, 12, 9], [8, 18, 12], [10, 24, 16], [12, 30, 18], [15, 36, 20], [20, 18, 24], [6, 30, 4], [10, 36, 18], [12, 12, 9], [15, 24, 30], [20, 30, 25], [8, 24, 16]] as const);
    const result = (men * days) / other;
    return {
      text: `${men} workers finish a task in ${days} days. How many days will ${other} workers take at the same rate?`,
      ...near(r, result, " days"),
      explanation: `Workers × days is constant: ${men} × ${days} / ${other} = ${result}.`,
    };
  },
];

const speed: ((r: Rng) => Raw)[] = [
  (r) => {
    const kmh = pick(r, [18, 36, 54, 72, 90, 108, 126, 144]);
    const seconds = int(r, 4, 30);
    const metres = ((kmh * 5) / 18) * seconds;
    return {
      text: `How far does a vehicle moving at ${kmh} km/h travel in ${seconds} seconds?`,
      ...near(r, metres, " m"),
      explanation: `${kmh} km/h = ${(kmh * 5) / 18} m/s; × ${seconds} s = ${metres} m.`,
    };
  },
  (r) => {
    const kmh = pick(r, [36, 54, 72, 90, 108]);
    const ms = (kmh * 5) / 18;
    const seconds = int(r, 6, 24);
    return {
      text: `A train ${ms * seconds} m long runs at ${kmh} km/h. How long does it take to pass a pole?`,
      ...near(r, seconds, " seconds"),
      explanation: `${kmh} km/h = ${ms} m/s. Time = ${ms * seconds} / ${ms} = ${seconds} seconds.`,
    };
  },
  (r) => {
    const kmh = pick(r, [36, 54, 72, 90, 108]);
    const ms = (kmh * 5) / 18;
    const train = int(r, 10, 25) * 10;
    const platform = int(r, 8, 40) * ms;
    const seconds = (train + platform) / ms;
    const whole = Number.isInteger(seconds);
    const length = whole ? train : ms * 10;
    const time = (length + platform) / ms;
    return {
      text: `A train ${length} m long running at ${kmh} km/h crosses a platform in ${time} seconds. How long is the platform?`,
      ...near(r, platform, " m"),
      explanation: `Distance = ${ms} × ${time} = ${ms * time} m; minus the train, ${platform} m.`,
    };
  },
  (r) => {
    const [a, b] = pick(r, [[20, 30], [30, 60], [40, 60], [45, 90], [60, 90], [30, 70], [60, 120], [36, 45], [40, 120]] as const);
    const avg = (2 * a * b) / (a + b);
    return {
      text: `A car goes from P to Q at ${a} km/h and returns at ${b} km/h. What is its average speed for the whole trip?`,
      ...near(r, avg, " km/h"),
      explanation: `For equal distances, average speed = 2ab/(a+b) = ${avg} km/h.`,
    };
  },
  (r) => {
    const [a, b] = pick(r, [[36, 54], [54, 72], [36, 72], [72, 90], [54, 90], [36, 36]] as const);
    const rel = ((a + b) * 5) / 18;
    const seconds = int(r, 6, 16);
    const total = rel * seconds;
    const first = Math.floor(total / 2);
    return {
      text: `Two trains ${first} m and ${total - first} m long run towards each other at ${a} km/h and ${b} km/h. How long do they take to cross?`,
      ...near(r, seconds, " seconds"),
      explanation: `Relative speed = ${a + b} km/h = ${rel} m/s. Time = ${total} / ${rel} = ${seconds} s.`,
    };
  },
];

const boats: ((r: Rng) => Raw)[] = [
  (r) => {
    const boat = int(r, 6, 20);
    const stream = int(r, 1, 5);
    return {
      text: `A boat goes downstream at ${boat + stream} km/h and upstream at ${boat - stream} km/h. What is its speed in still water?`,
      ...near(r, boat, " km/h"),
      explanation: `(downstream + upstream) / 2 = ${boat} km/h.`,
    };
  },
  (r) => {
    const boat = int(r, 6, 20);
    const stream = int(r, 1, 5);
    return {
      text: `A boat goes downstream at ${boat + stream} km/h and upstream at ${boat - stream} km/h. What is the speed of the stream?`,
      ...near(r, stream, " km/h"),
      explanation: `(downstream − upstream) / 2 = ${stream} km/h.`,
    };
  },
  (r) => {
    const boat = int(r, 8, 20);
    const stream = int(r, 1, 5);
    const hours = int(r, 2, 8);
    const distance = (boat - stream) * hours;
    return {
      text: `A boat's speed in still water is ${boat} km/h and the stream flows at ${stream} km/h. How long to travel ${distance} km upstream?`,
      ...near(r, hours, " hours"),
      explanation: `Upstream speed = ${boat - stream} km/h; ${distance} / ${boat - stream} = ${hours} h.`,
    };
  },
];

const ratio: ((r: Rng) => Raw)[] = [
  (r) => {
    const [x, y] = pick(r, [[2, 3], [3, 4], [3, 5], [4, 5], [5, 7], [7, 9], [1, 4]] as const);
    const k = int(r, 4, 40);
    return {
      text: `₹${(x + y) * k} is split between A and B in the ratio ${x}:${y}. How much does B get?`,
      ...near(r, y * k, "", "₹"),
      explanation: `One part = ${k}. B gets ${y} × ${k} = ₹${y * k}.`,
    };
  },
  (r) => {
    const [a, b, c] = pick(r, [[2, 3, 5], [1, 2, 3], [3, 4, 5], [2, 5, 7], [4, 5, 6]] as const);
    const k = int(r, 5, 30);
    return {
      text: `${(a + b + c) * k} chocolates are shared among three children in the ratio ${a}:${b}:${c}. What is the largest share?`,
      ...near(r, c * k),
      explanation: `One part = ${k}; the largest share is ${c} × ${k} = ${c * k}.`,
    };
  },
  (r) => {
    const [a, b] = pick(r, [[2, 3], [3, 4], [4, 5], [5, 6], [3, 5]] as const);
    const [c, d] = pick(r, [[4, 7], [5, 9], [2, 5], [7, 8], [3, 7]] as const);
    const x = a * c;
    const z = b * d;
    const g = gcd(x, z);
    const correct = `${x / g}:${z / g}`;
    return {
      text: `If A:B = ${a}:${b} and B:C = ${c}:${d}, what is A:C?`,
      correct,
      wrong: [...new Set([`${a}:${d}`, `${z / g}:${x / g}`, `${x / g + 1}:${z / g}`, `${x / g}:${z / g + 1}`, `${x / g + 2}:${z / g}`])].filter((w) => w !== correct).slice(0, 3),
      explanation: `A/C = (A/B) × (B/C) = ${a}/${b} × ${c}/${d} = ${correct}.`,
    };
  },
  (r) => {
    const [x, y] = pick(r, [[2, 3], [3, 4], [3, 5], [4, 7], [5, 8]] as const);
    const k = int(r, 3, 12);
    return {
      text: `The ages of two people are in the ratio ${x}:${y} and add up to ${(x + y) * k} years. How old is the younger one?`,
      ...near(r, x * k, " years"),
      explanation: `One part = ${k}; the younger is ${x} × ${k} = ${x * k}.`,
    };
  },
];

const mixtures: ((r: Rng) => Raw)[] = [
  (r) => {
    const [p, q, unit] = pick(r, [[80, 60, 3], [60, 50, 5], [75, 60, 4], [90, 75, 5], [50, 40, 4], [90, 60, 2], [80, 50, 5]] as const);
    const volume = unit * int(r, 3, 20);
    const water = (volume * (p - q)) / q;
    return {
      text: `${volume} litres of a mixture is ${p}% milk. How much water must be added to make it ${q}% milk?`,
      ...near(r, water, " litres"),
      explanation: `Milk stays at ${(volume * p) / 100} L. New volume = milk × 100 / ${q}, so add ${water} L.`,
    };
  },
  (r) => {
    const cheap = int(r, 2, 8) * 5;
    const low = int(r, 1, 4);
    const high = int(r, 1, 4);
    const mean = cheap + low * 2;
    const dear = mean + high * 2;
    const g = gcd(high, low);
    const correct = `${high / g}:${low / g}`;
    const wrong = [`${low / g}:${high / g}`, `${high / g + 1}:${low / g}`, `${high / g}:${low / g + 2}`, "1:5"].filter((w) => w !== correct);
    return {
      text: `In what ratio must rice at ₹${cheap}/kg be mixed with rice at ₹${dear}/kg to get a mixture worth ₹${mean}/kg?`,
      correct,
      wrong: [...new Set(wrong)].slice(0, 3),
      explanation: `Alligation: cheap : dear = (${dear} − ${mean}) : (${mean} − ${cheap}) = ${correct}.`,
    };
  },
  (r) => {
    const [x, y] = pick(r, [[3, 1], [4, 1], [5, 3], [7, 3], [3, 2]] as const);
    const k = int(r, 3, 15);
    return {
      text: `A ${(x + y) * k} litre mixture has milk and water in the ratio ${x}:${y}. How many litres of water does it contain?`,
      ...near(r, y * k, " litres"),
      explanation: `Water = ${y}/${x + y} of ${(x + y) * k} = ${y * k} L.`,
    };
  },
];

const averages: ((r: Rng) => Raw)[] = [
  (r) => {
    const count = int(r, 4, 9);
    const avg = int(r, 20, 90);
    const newAvg = avg + int(r, 1, 5);
    const added = newAvg * (count + 1) - avg * count;
    return {
      text: `The average of ${count} numbers is ${avg}. After one more number is added, the average becomes ${newAvg}. What is the added number?`,
      ...near(r, added),
      explanation: `${newAvg} × ${count + 1} − ${avg} × ${count} = ${added}.`,
    };
  },
  (r) => {
    const n = int(r, 5, 12);
    const up = int(r, 1, 4);
    const out = int(r, 40, 70);
    return {
      text: `The average weight of ${n} people rises by ${up} kg when a new person replaces one weighing ${out} kg. What does the new person weigh?`,
      ...near(r, out + n * up, " kg"),
      explanation: `New weight = ${out} + ${n} × ${up} = ${out + n * up} kg.`,
    };
  },
  (r) => {
    const n = int(r, 5, 25) * 2 + 1;
    const start = int(r, 1, 40);
    const mid = start + (n - 1) / 2;
    return {
      text: `What is the average of the ${n} consecutive whole numbers starting at ${start}?`,
      ...near(r, mid),
      explanation: `The average of consecutive numbers is the middle one: ${mid}.`,
    };
  },
  (r) => {
    const son = int(r, 6, 18);
    const years = int(r, 4, 14);
    const father = 2 * (son + years) - years;
    return {
      text: `A father is ${father} and his son is ${son}. After how many years will the father be twice as old as the son?`,
      ...near(r, years, " years"),
      explanation: `${father} + n = 2 × (${son} + n) gives n = ${years}.`,
    };
  },
];

const numbers: ((r: Rng) => Raw)[] = [
  (r) => {
    const g = int(r, 3, 15);
    const [a, b] = pick(r, [[2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [4, 7], [5, 7]] as const);
    const lcm = g * a * b;
    return {
      text: `The HCF of two numbers is ${g} and their LCM is ${lcm}. If one number is ${g * a}, what is the other?`,
      ...near(r, g * b),
      explanation: `Other = HCF × LCM / first = ${g} × ${lcm} / ${g * a} = ${g * b}.`,
    };
  },
  (r) => {
    const base = pick(r, [2, 3, 7, 8]);
    const power = int(r, 11, 99);
    const cycle = [0, 1, 2, 3].map((i) => base ** (i + 1) % 10);
    const digit = cycle[(power - 1) % 4];
    return {
      text: `What is the unit digit of ${base}^${power}?`,
      correct: String(digit),
      wrong: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== digit && (cycle.includes(d) || d === 0 || d === 5)).slice(0, 3).map(String),
      explanation: `Unit digits of powers of ${base} repeat as ${cycle.join(", ")}; ${power} falls on ${digit}.`,
    };
  },
  (r) => {
    const k = pick(r, [3, 4, 6, 7, 8, 9, 11, 12, 13]);
    const limit = int(r, 2, 20) * 50;
    const count = Math.floor(limit / k);
    return { text: `How many multiples of ${k} are there from 1 to ${limit}?`, ...near(r, count), explanation: `⌊${limit} / ${k}⌋ = ${count}.` };
  },
  (r) => {
    const n = int(r, 15, 100);
    const sum = (n * (n + 1)) / 2;
    return { text: `What is the sum of the first ${n} natural numbers?`, ...near(r, sum), explanation: `n(n+1)/2 = ${n} × ${n + 1} / 2 = ${sum}.` };
  },
];

const CARDS = [
  ["a king", 4],
  ["a heart", 13],
  ["a red card", 26],
  ["a face card (jack, queen or king)", 12],
  ["a black ace", 2],
  ["an ace or a king", 8],
  ["a red face card", 6],
] as const;

const probability: ((r: Rng) => Raw)[] = [
  (r) => {
    const red = int(r, 3, 9);
    const blue = int(r, 3, 9);
    return {
      text: `A bag has ${red} red and ${blue} blue balls. One ball is drawn at random. What is the probability it is red?`,
      ...fractionChoices(r, red, red + blue),
      explanation: `${red} red out of ${red + blue} balls = ${fraction(red, red + blue)}.`,
    };
  },
  (r) => {
    const sum = int(r, 3, 11);
    const ways = 6 - Math.abs(sum - 7);
    return {
      text: `Two fair dice are thrown. What is the probability that the total is ${sum}?`,
      ...fractionChoices(r, ways, 36),
      explanation: `${ways} of the 36 outcomes add up to ${sum}.`,
    };
  },
  (r) => {
    const [what, count] = pick(r, CARDS);
    return {
      text: `One card is drawn from a standard pack of 52. What is the probability of getting ${what}?`,
      ...fractionChoices(r, count, 52),
      explanation: `${count} such cards out of 52 = ${fraction(count, 52)}.`,
    };
  },
  (r) => {
    const tosses = int(r, 2, 6);
    const all = 2 ** tosses;
    return {
      text: `A fair coin is tossed ${tosses} times. What is the probability of at least one head?`,
      ...fractionChoices(r, all - 1, all),
      explanation: `1 − P(all tails) = 1 − 1/${all}.`,
    };
  },
];

const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));
const choose = (n: number, k: number) => factorial(n) / (factorial(k) * factorial(n - k));

const permComb: ((r: Rng) => Raw)[] = [
  (r) => {
    const n = int(r, 5, 20);
    return {
      text: `${n} people in a room each shake hands once with every other person. How many handshakes are there?`,
      ...near(r, choose(n, 2)),
      explanation: `${n}C2 = ${n} × ${n - 1} / 2 = ${choose(n, 2)}.`,
    };
  },
  (r) => {
    const word = pick(r, ["CAT", "WORD", "PLANT", "MONKEY", "BRIGHT", "ORANGE", "SILVER", "PLANET", "CLOUD", "FRAME", "DUSK", "MATH"]);
    const value = factorial(word.length);
    return {
      text: `In how many different ways can the letters of the word ${word} be arranged?`,
      ...near(r, value),
      explanation: `All ${word.length} letters are different: ${word.length}! = ${value}.`,
    };
  },
  (r) => {
    const n = int(r, 6, 12);
    const k = int(r, 2, 4);
    return { text: `In how many ways can a team of ${k} be chosen from ${n} people?`, ...near(r, choose(n, k)), explanation: `${n}C${k} = ${choose(n, k)}.` };
  },
  (r) => {
    const n = int(r, 4, 7);
    const value = 2 * factorial(n - 1);
    return {
      text: `${n} friends sit in a row, and two particular friends must sit together. How many arrangements are possible?`,
      ...near(r, value),
      explanation: `Treat the pair as one: (${n}−1)! × 2 = ${value}.`,
    };
  },
];

const PRODUCTS = ["phones", "laptops", "tablets", "printers"];
const table = (r: Rng) => ["Mon", "Tue", "Wed", "Thu", "Fri"].map((day) => ({ day, value: int(r, 4, 24) * 5 }));
const shown = (rows: { day: string; value: number }[]) => rows.map((x) => `${x.day} ${x.value}`).join(", ");

const dataInterpretation: ((r: Rng) => Raw)[] = [
  (r) => {
    const item = pick(r, PRODUCTS);
    const rows = table(r);
    const total = rows.reduce((a, x) => a + x.value, 0);
    return { text: `A shop sold these ${item}: ${shown(rows)}. What was the total for the week?`, ...near(r, total), explanation: `Adding the five days gives ${total}.` };
  },
  (r) => {
    const item = pick(r, PRODUCTS);
    const rows = table(r);
    const total = rows.reduce((a, x) => a + x.value, 0);
    return {
      text: `A shop sold these ${item}: ${shown(rows)}. What was the average per day?`,
      ...near(r, total / 5),
      explanation: `${total} / 5 = ${total / 5}.`,
    };
  },
  (r) => {
    const item = pick(r, PRODUCTS);
    const rows = table(r);
    const values = rows.map((x) => x.value);
    const diff = Math.max(...values) - Math.min(...values);
    return {
      text: `A shop sold these ${item}: ${shown(rows)}. What is the difference between the best and worst day?`,
      ...near(r, diff),
      explanation: `${Math.max(...values)} − ${Math.min(...values)} = ${diff}.`,
    };
  },
  (r) => {
    const from = int(r, 2, 20) * 20;
    const pct = pick(r, [5, 10, 15, 20, 25, 30, 40, 50]);
    const to = from + (from * pct) / 100;
    return {
      text: `Revenue was ₹${from} lakh in 2024 and ₹${to} lakh in 2025. What was the percentage growth?`,
      ...near(r, pct, "%"),
      explanation: `(${to} − ${from}) / ${from} × 100 = ${pct}%.`,
    };
  },
];

const topic = (id: string, name: string, make: ((r: Rng) => Raw)[], notes: string[]): Topic => ({ id, name, section: "quant", make, notes });

export const QUANT_TOPICS: Topic[] = [
  topic("percent", "Percentages", percentages, ["x% of y = x × y / 100.", "A rise of p% followed by a fall of p% is a net fall of p²/100 %.", "Know the fractions: 12.5% = 1/8, 33.33% = 1/3, 16.67% = 1/6."]),
  topic("profit", "Profit and loss", profitLoss, ["Profit % = profit / cost price × 100 (always on cost).", "Discount is calculated on the marked price.", "Two discounts a% and b% equal a + b − ab/100 %."]),
  topic("interest", "Simple and compound interest", interest, ["SI = P × R × T / 100.", "Compound amount = P × (1 + R/100)^T.", "For 2 years, CI − SI = P × (R/100)²."]),
  topic("work", "Time and work", timeWork, ["If A takes a days, A does 1/a of the job per day.", "Together: add the daily work, then take the reciprocal.", "Leaks and drain pipes are negative work."]),
  topic("speed", "Speed, distance and trains", speed, ["km/h → m/s: multiply by 5/18.", "A train passing a pole covers its own length; a platform adds the platform length.", "Opposite directions: add speeds. Same direction: subtract."]),
  topic("boats", "Boats and streams", boats, ["Downstream = boat + stream; upstream = boat − stream.", "Boat speed = (down + up) / 2; stream = (down − up) / 2."]),
  topic("ratio", "Ratio and proportion", ratio, ["Add the ratio terms to find the size of one part.", "A:C = (A:B) × (B:C)."]),
  topic("mixture", "Mixtures and alligation", mixtures, ["Alligation: cheap : dear = (dear − mean) : (mean − cheap).", "When water is added, the quantity of milk does not change."]),
  topic("average", "Averages and ages", averages, ["Sum = average × count.", "Consecutive numbers average to the middle one.", "For ages, add the same number of years to everyone."]),
  topic("numbers", "Number system", numbers, ["HCF × LCM = product of the two numbers.", "Unit digits of powers repeat in cycles of at most 4.", "Sum of the first n natural numbers = n(n+1)/2."]),
  topic("chance", "Probability", probability, ["Probability = favourable outcomes / total outcomes.", "P(at least one) = 1 − P(none).", "A pack has 52 cards, 4 suits and 12 face cards."]),
  topic("permcomb", "Permutations and combinations", permComb, ["Order matters → permutation. Order doesn't → combination.", "nCr = n! / (r! (n−r)!).", "Items that must stay together: treat them as one block."]),
  topic("data", "Data interpretation", dataInterpretation, ["Read what is asked before adding numbers.", "Percentage change is measured against the earlier value."]),
];
