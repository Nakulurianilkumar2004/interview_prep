// Verbal ability, written by hand. Options are shuffled when a test is built.
import { fromLines, type Raw, type Topic } from "./core";

/** "word~synonym~wrong~wrong~wrong" */
const vocabulary = (ask: (word: string) => string, explain: (word: string, answer: string) => string, lines: string[]): Raw[] =>
  lines.map((line) => {
    const [word, correct, a, b, c] = line.split("~");
    return { text: ask(word), correct, wrong: [a, b, c], explanation: explain(word, correct) };
  });

const SYNONYMS = vocabulary(
  (w) => `Choose the word closest in meaning to “${w}”.`,
  (w, a) => `“${w}” means ${a.toLowerCase()}.`,
  [
    "abundant~Plentiful~Scarce~Costly~Hidden", "diligent~Hard-working~Careless~Clever~Shy", "concise~Brief~Confusing~Detailed~Polite",
    "reluctant~Unwilling~Eager~Angry~Proud", "obsolete~Outdated~Modern~Complex~Rare", "candid~Frank~Secretive~Formal~Nervous",
    "mitigate~Reduce~Worsen~Ignore~Measure", "feasible~Practical~Impossible~Expensive~Attractive", "meticulous~Careful~Hasty~Lazy~Loud",
    "prudent~Wise~Reckless~Rude~Wealthy", "lucid~Clear~Vague~Lengthy~Dull", "resilient~Tough~Fragile~Rigid~Gentle",
    "ambiguous~Unclear~Certain~Honest~Simple", "benevolent~Kind~Cruel~Strict~Quiet", "frugal~Thrifty~Wasteful~Generous~Greedy",
    "eloquent~Well-spoken~Silent~Stubborn~Timid", "tedious~Boring~Exciting~Quick~Easy", "inevitable~Unavoidable~Unlikely~Optional~Surprising",
    "adequate~Sufficient~Excellent~Lacking~Equal", "vivid~Bright~Faded~Narrow~Calm", "novice~Beginner~Expert~Leader~Author",
    "augment~Increase~Argue~Replace~Delay", "scrutinise~Examine~Praise~Avoid~Copy", "advocate~Support~Oppose~Question~Record",
    "coherent~Logical~Scattered~Sticky~Brave", "arduous~Difficult~Pleasant~Brief~Cheap", "pragmatic~Realistic~Idealistic~Dramatic~Careless",
    "imminent~Approaching~Distant~Famous~Harmless", "alleviate~Ease~Raise~Cause~Hide", "versatile~Adaptable~Limited~Fragile~Proud",
  ],
);

const ANTONYMS = vocabulary(
  (w) => `Choose the opposite of “${w}”.`,
  (w, a) => `The opposite of “${w}” is “${a.toLowerCase()}”.`,
  [
    "expand~Contract~Extend~Explain~Enlarge", "transparent~Opaque~Clear~Fragile~Bright", "optimistic~Pessimistic~Hopeful~Realistic~Cheerful",
    "temporary~Permanent~Brief~Sudden~Recent", "voluntary~Compulsory~Willing~Optional~Casual", "scarce~Ample~Rare~Small~Meagre",
    "accept~Reject~Receive~Agree~Admit", "ancient~Modern~Old~Historic~Ruined", "conceal~Reveal~Cover~Bury~Protect",
    "generous~Stingy~Kind~Giving~Rich", "humble~Arrogant~Modest~Simple~Meek", "include~Exclude~Contain~Involve~Add",
    "maximum~Minimum~Average~Total~Peak", "victory~Defeat~Success~Triumph~Battle", "artificial~Natural~Fake~Synthetic~Manual",
    "hostile~Friendly~Angry~Cold~Aggressive", "rigid~Flexible~Stiff~Firm~Strict", "shallow~Deep~Narrow~Thin~Flat",
    "praise~Criticise~Admire~Applaud~Reward", "gradual~Sudden~Slow~Steady~Gentle", "innocent~Guilty~Pure~Harmless~Naive",
    "lenient~Strict~Mild~Tolerant~Soft", "profit~Loss~Gain~Income~Revenue", "superior~Inferior~Senior~Better~Higher",
  ],
);

const BLANKS = fromLines([
  "She has been working here ____ 2023.~since~for~from~by~Use “since” with a starting point in time.",
  "They have lived in Pune ____ five years.~for~since~from~during~Use “for” with a length of time.",
  "He is good ____ solving puzzles.~at~in~on~with~The phrase is “good at” an activity.",
  "If I ____ you, I would take the offer.~were~am~was being~will be~Imagined situations use “If I were”.",
  "Neither the manager nor the engineers ____ available.~were~was~is~has been~The verb agrees with the nearer subject.",
  "The team congratulated him ____ his promotion.~on~for~at~with~You congratulate someone on something.",
  "By the time we arrived, the meeting ____.~had ended~has ended~ends~was ending since~The earlier past event takes the past perfect.",
  "You should avoid ____ during the test.~talking~to talk~talk~talked~“Avoid” is followed by the -ing form.",
  "I am looking forward to ____ from you.~hearing~hear~heard~be heard~“Look forward to” takes the -ing form.",
  "The number of applicants ____ increased this year.~has~have~are~were~“The number of” is singular.",
  "A number of students ____ absent today.~are~is~was~has~“A number of” is plural.",
  "She prefers coffee ____ tea.~to~than~over than~from~We say “prefer A to B”.",
  "He insisted ____ paying the bill.~on~at~for~to~The phrase is “insist on”.",
  "The train will leave ____ ten minutes.~in~after~since~on~“In ten minutes” means ten minutes from now.",
  "Please do not interfere ____ my work.~in~on~at~to~One interferes in another's affairs or work.",
  "Unless you ____ early, you will miss the bus.~leave~will leave~left~leaving~After “unless”, use the simple present for the future.",
  "I wish I ____ how to swim.~knew~know~am knowing~will know~A wish about the present uses the past tense.",
  "The committee ____ reached its decision.~has~have been~are~were~A committee acting as one unit is singular.",
  "He is one of the best players who ____ ever played here.~have~has~is~was~“Who” refers to “players”, which is plural.",
  "Hardly had I sat down ____ the phone rang.~when~than~then~that~The pair is “hardly … when”.",
  "No sooner had we left ____ it began to rain.~than~when~then~as~The pair is “no sooner … than”.",
  "She is married ____ a doctor.~to~with~by~for~We say “married to”.",
  "The manager asked us ____ late.~not to be~to not being~don't be~not being~Reported requests use “not to” + verb.",
  "There is ____ milk left, so buy some.~little~few~a few~many~“Little” (with uncountable nouns) means almost none.",
  "This is the ____ interesting book I have read.~most~more~much~very~Superlatives of long adjectives use “most”.",
  "He has been ill ____ Monday.~since~for~from~till~Monday is a starting point.",
  "Each of the boys ____ a certificate.~receives~receive~are receiving~have received~“Each of” takes a singular verb.",
  "I would rather you ____ now.~left~leave~will leave~leaving~“Would rather” + someone else takes the past tense.",
]);

const ERRORS = fromLines(
  [
    ["One of my friend / lives in / Chennai.", "A", "“One of my friends”."],
    ["The news are / very good / for all of us.", "A", "“News” is singular."],
    ["He did not / went to / the office.", "B", "After “did not”, use “go”."],
    ["She is / senior than / me.", "B", "“Senior” is followed by “to”."],
    ["Each of the students / has submitted / the form.", "No error", "“Each of” correctly takes a singular verb."],
    ["We discussed about / the project / yesterday.", "A", "“Discuss” needs no “about”."],
    ["The furnitures / in this room / are new.", "A", "“Furniture” has no plural."],
    ["I have seen / that film / last week.", "A", "A finished time takes the simple past: “I saw”."],
    ["He is / one of the taller / boys in the class.", "B", "“One of the tallest”."],
    ["Although he was tired, / but he finished / the report.", "B", "Do not use “but” after “although”."],
    ["The police / has caught / the thief.", "B", "“Police” is plural: “have caught”."],
    ["She gave me / an advice / about interviews.", "B", "“Advice” is uncountable: “some advice”."],
    ["Between you and I, / the plan / will not work.", "A", "“Between you and me”."],
    ["He has been / working here / for three years.", "No error", "The tense and “for” are correct."],
    ["Return back / the books / by Friday.", "A", "“Return” already means give back."],
    ["The quality of / these mangoes / are excellent.", "C", "The subject is “quality”: “is excellent”."],
    ["Unless you do not / study, / you will fail.", "A", "“Unless” is already negative."],
    ["Myself and Rahul / completed the task / on time.", "A", "“Rahul and I”."],
  ].map(([sentence, answer, why]) => {
    const [a, b, c] = sentence.split(" / ");
    const others = ["A", "B", "C", "No error"].filter((x) => x !== answer);
    return `Which part has the error? “(A) ${a} (B) ${b} (C) ${c}”~${answer}~${others.join("~")}~${why}`;
  }),
);

const CORRECTION = fromLines([
  "Choose the correct sentence.~I look forward to meeting you.~I look forward to meet you.~I am looking forward for meeting you.~I look forward meeting you.~“Look forward to” takes the -ing form.",
  "Choose the correct sentence.~Please reply to this email.~Please revert back to this email.~Please reply back on this email.~Please do reply back this email.~“Reply to” needs no “back”.",
  "Choose the correct sentence.~He has fewer meetings this week.~He has less meetings this week.~He has lesser meetings this week.~He has few meeting this week.~Use “fewer” with countable things.",
  "Choose the correct sentence.~The data was sent to the client yesterday.~The data has sent to the client yesterday.~The data was send to the client yesterday.~The data is sent to the client yesterday.~A finished past action in the passive takes “was sent”.",
  "Choose the correct sentence.~She has been living here since 2020.~She is living here since 2020.~She lives here since 2020.~She has been living here from 2020 ago.~Actions continuing from a point use the present perfect continuous.",
  "Choose the correct sentence.~I have two years of experience in testing.~I am having two years experience in testing.~I have two years experience on testing.~I am having two years of experience of testing.~“Have” for possession is not used in the -ing form.",
  "Choose the correct sentence.~Could you tell me where the lift is?~Could you tell me where is the lift?~Could you tell me where the lift is at?~Could you tell where is lift?~Indirect questions keep statement word order.",
  "Choose the correct sentence.~He explained the problem to me.~He explained me the problem.~He explained to the problem me.~He explained me about the problem.~We “explain something to someone”.",
  "Choose the correct sentence.~Both of the answers are wrong.~Both of the answer is wrong.~The both answers are wrong.~Both the answers is wrong.~“Both” takes a plural noun and verb.",
  "Choose the correct sentence.~Having finished the work, she went home.~Having finished the work, the home was where she went.~Finishing the work, the lights were switched off by her.~After finished the work, she went home.~The opening phrase must describe the subject that follows.",
  "Which is the best line to open a formal email?~I am writing to apply for the role of Software Engineer.~Hey, I want the job.~This is to inform you that I am wanting a job.~Respected sir, kindly do the needful.~Formal writing is direct and polite.",
  "Choose the correct sentence.~The more you practise, the better you become.~More you practise, better you become.~The more you practise, more better you become.~The most you practise, the best you become.~The pattern is “the + comparative, the + comparative”.",
]);

const IDIOMS = vocabulary(
  (w) => `What does “${w}” mean?`,
  (w, a) => `“${w}” means: ${a.toLowerCase()}.`,
  [
    "once in a blue moon~Very rarely~Every month~At night~Very quickly", "break the ice~Start a friendly conversation~Cause a problem~End a friendship~Finish a task",
    "hit the nail on the head~Say exactly the right thing~Make a mistake~Work very hard~Lose your temper", "burn the midnight oil~Work late into the night~Waste money~Start a fire~Give up",
    "a piece of cake~Something very easy~A small reward~A celebration~A tasty offer", "call it a day~Stop working~Name a date~Start early~Take a holiday",
    "on the same page~In agreement~Reading together~Out of date~In trouble", "cut corners~Do something cheaply or badly to save effort~Take a shorter road~Reduce staff~Design neatly",
    "the ball is in your court~It is your turn to act~You are winning~You have been blamed~The game is over", "beat around the bush~Avoid the main point~Search carefully~Argue loudly~Clean up",
    "under the weather~Feeling unwell~Caught in rain~Very cheerful~Under pressure", "bite the bullet~Face something unpleasant bravely~Act without thinking~Get angry~Stay silent",
    "back to square one~Start again from the beginning~Finish the task~Move ahead~Stop completely", "spill the beans~Reveal a secret~Waste food~Make a mess~Tell a lie",
    "go the extra mile~Make more effort than expected~Travel far~Waste time~Exaggerate", "a blessing in disguise~Something good that first looked bad~A hidden gift~A false friend~A lucky guess",
    "think outside the box~Think creatively~Ignore rules~Think alone~Daydream", "pull someone's leg~Tease someone~Help someone~Stop someone~Cheat someone",
  ],
);

const ONE_WORD = vocabulary(
  (w) => `One word for “${w}”.`,
  (w, a) => `${a}: ${w}.`,
  [
    "a person who can speak two languages~Bilingual~Linguist~Polyglot~Translator", "something that cannot be avoided~Inevitable~Invisible~Incredible~Infallible",
    "a person who works without pay~Volunteer~Intern~Trainee~Freelancer", "something that can be read easily~Legible~Eligible~Visible~Audible",
    "a person who looks on the bright side~Optimist~Pessimist~Realist~Idealist", "a speech made without preparation~Extempore~Monologue~Lecture~Sermon",
    "a study of living things~Biology~Geology~Zoology~Ecology", "a person who does not eat meat~Vegetarian~Carnivore~Omnivore~Herbivore",
    "occurring once a year~Annual~Biennial~Perennial~Monthly", "unable to be corrected~Incorrigible~Invincible~Illegible~Inaudible",
    "a list of items to be discussed at a meeting~Agenda~Minutes~Memo~Syllabus", "a written account of one's own life~Autobiography~Biography~Diary~Memoir of another",
    "a place where bees are kept~Apiary~Aviary~Nursery~Orchard", "one who knows everything~Omniscient~Omnipotent~Omnipresent~Omnivorous",
    "a remedy for all diseases~Panacea~Antidote~Vaccine~Placebo", "fit to be chosen~Eligible~Legible~Edible~Elegant",
  ],
);

const SPELLING = vocabulary(
  () => "Which word is spelt correctly?",
  (_w, a) => `The correct spelling is “${a}”.`,
  [
    "1~Accommodate~Accomodate~Acommodate~Acomodate", "2~Separate~Seperate~Separete~Seperete", "3~Definitely~Definately~Definitly~Definetely",
    "4~Occurrence~Occurence~Occurrance~Ocurrence", "5~Necessary~Neccessary~Necesary~Neccesary", "6~Receive~Recieve~Receeve~Receve",
    "7~Maintenance~Maintainance~Maintenence~Maintainence", "8~Privilege~Priviledge~Privelege~Privilage", "9~Schedule~Shedule~Schedual~Scedule",
    "10~Embarrass~Embarass~Embaras~Embarras",
  ],
);

const JUMBLES = fromLines([
  "Put in order: P: and then tested it. Q: The team first wrote the code, R: After the tests passed, S: they released it.~QPRS~PQRS~RSQP~QRPS~Writing, testing, then release.",
  "Put in order: P: he applied online. Q: Arun saw a job advertisement, R: A week later, S: he was called for an interview.~QPRS~PQRS~QRPS~SRPQ~He sees it, applies, and is called later.",
  "Put in order: P: the meeting was postponed. Q: Because the manager was ill, R: It will now be held S: next Monday.~QPRS~PQRS~RSQP~QRSP~Cause, result, new date.",
  "Put in order: P: it saves a great deal of time. Q: Automation is useful R: for repeated tasks S: because.~QRSP~PSQR~QSPR~RQSP~“Automation is useful for repeated tasks because it saves time.”",
  "Put in order: P: before you submit. Q: Read the answers R: once again S: carefully.~QSRP~PQRS~QPRS~SRPQ~“Read the answers carefully once again before you submit.”",
  "Put in order: P: However, Q: it was very expensive. R: The laptop was excellent. S: So he chose another.~RPQS~PQRS~QRPS~RSPQ~Praise, contrast, decision.",
  "Put in order: P: to the nearest police station. Q: She found a wallet R: on the road S: and took it.~QRSP~PQRS~RQPS~QSRP~Found, where, took, to where.",
  "Put in order: P: we would have won. Q: If our captain R: had played, S: the final match.~QRPS~PQRS~QSRP~RQPS~Condition first, then the result.",
]);

const PASSAGES: [string, string[]][] = [
  [
    "Many companies now let new engineers learn by working on real tasks with a mentor. The mentor reviews the code, explains the reasons behind changes and slowly hands over larger pieces of work. Those who ask questions early tend to settle faster than those who wait until they are stuck for days.",
    [
      "What is the main idea?~New engineers learn well through real work with guidance~Mentors should write the code~Questions waste a team's time~Training courses are useless~The passage is about learning on real tasks with a mentor.",
      "Who settles faster, according to the passage?~Those who ask questions early~Those who work alone~Those who wait until stuck~Those who review others~The last sentence says so.",
      "What does the mentor do over time?~Hands over larger pieces of work~Stops reviewing at once~Takes back tasks~Sets examinations~“Slowly hands over larger pieces of work.”",
    ],
  ],
  [
    "Saving even a small amount every month can matter more than saving a large amount once. Regular saving builds a habit, and the money has longer to earn interest. A person who starts at twenty-two often ends up with more than one who starts at thirty with a bigger deposit.",
    [
      "What does the writer recommend?~Saving regularly from early on~Waiting for a large salary~Avoiding banks~Spending before saving~The passage favours early, regular saving.",
      "Why does starting early help?~The money earns interest for longer~Prices are lower~Deposits must be bigger~Banks pay students more~“Longer to earn interest.”",
      "The word “deposit” here means~money put into an account~a layer of soil~a fee for a course~a loan from a bank~It is money placed in savings.",
    ],
  ],
  [
    "Remote work removes the daily journey, but it can also remove the short, unplanned talks through which people share knowledge. Teams that work well remotely usually write things down, so that a person in another city or time zone can understand a decision without asking.",
    [
      "What can be lost in remote work?~Unplanned conversations that share knowledge~Written records~Time zones~The daily tasks~The first sentence says so.",
      "What do good remote teams usually do?~Write things down~Meet every hour~Work the same hours only~Avoid decisions~Writing lets others understand later.",
      "What is the writer's view of remote work?~It has a benefit and a cost~It is always better~It never works~It is only for managers~One benefit and one risk are both described.",
    ],
  ],
];
const READING = fromLines(PASSAGES.flatMap(([passage, questions]) => questions.map((q) => `${passage}\n\n${q}`)));

const topic = (id: string, name: string, items: Raw[], notes: string[]): Topic => ({ id, name, section: "verbal", items, notes });

export const VERBAL_TOPICS: Topic[] = [
  topic("synonyms", "Synonyms", SYNONYMS, ["Use the word in your own sentence, then swap in each option.", "Watch for options that are opposites."]),
  topic("antonyms", "Antonyms", ANTONYMS, ["The question asks for the opposite, so skip words with a similar meaning."]),
  topic("blanks", "Fill in the blanks", BLANKS, ["“Since” + a point in time; “for” + a length of time.", "Make the verb agree with its real subject.", "Learn fixed pairs: good at, insist on, married to."]),
  topic("errors", "Error spotting", ERRORS, ["Check subject–verb agreement first.", "Then tense, prepositions and extra words."]),
  topic("correct", "Sentence correction", CORRECTION, ["Prefer the simplest sentence that is grammatical."]),
  topic("idioms", "Idioms", IDIOMS, ["Idioms rarely mean what the words say."]),
  topic("oneword", "One-word substitution", ONE_WORD, ["Roots help: omni = all, bi = two, auto = self."]),
  topic("spelling", "Spelling", SPELLING, ["Watch double letters: accommodate, occurrence, necessary."]),
  topic("jumbles", "Sentence arrangement", JUMBLES, ["Find the opening sentence first: it has no “it”, “so” or “however”."]),
  topic("reading", "Reading comprehension", READING, ["Read the questions first, then the passage.", "Answer only from what the passage says."]),
];
