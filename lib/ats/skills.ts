// Curated hard-skill dictionary for deterministic JD↔resume keyword overlap.
// Canonical name → match patterns (lowercase), matched as whole words by
// extractSkills below.
export const SKILL_DICTIONARY: Record<string, string[]> = {
  // Languages
  Java: ["java"],
  Python: ["python"],
  JavaScript: ["javascript", "js"],
  TypeScript: ["typescript", "ts"],
  "C++": ["c++", "cpp"],
  C: ["c programming", "c language"],
  "C#": ["c#", "csharp"],
  Go: ["golang", "go language"],
  Kotlin: ["kotlin"],
  Swift: ["swift"],
  PHP: ["php"],
  Ruby: ["ruby"],
  Rust: ["rust"],
  Scala: ["scala"],
  R: ["r programming", "r language"],

  // Frontend
  React: ["react", "reactjs", "react.js"],
  "Next.js": ["next.js", "nextjs"],
  Angular: ["angular"],
  Vue: ["vue", "vuejs", "vue.js"],
  HTML: ["html", "html5"],
  CSS: ["css", "css3"],
  Tailwind: ["tailwind"],
  Redux: ["redux"],

  // Backend
  "Node.js": ["node.js", "nodejs", "node js"],
  Express: ["express.js", "expressjs", "express js"],
  Spring: ["spring boot", "springboot", "spring framework", "spring mvc"],
  Django: ["django"],
  Flask: ["flask"],
  FastAPI: ["fastapi"],
  "REST API": ["rest api", "restful"],
  GraphQL: ["graphql"],
  gRPC: ["grpc"],
  Microservices: ["microservice"],

  // Data / DB
  SQL: ["sql"],
  MySQL: ["mysql"],
  PostgreSQL: ["postgresql", "postgres"],
  MongoDB: ["mongodb", "mongo"],
  Redis: ["redis"],
  Oracle: ["oracle"],
  Elasticsearch: ["elasticsearch"],
  Kafka: ["kafka"],
  Spark: ["spark"],
  Hadoop: ["hadoop"],
  Pandas: ["pandas"],
  NumPy: ["numpy"],
  "Power BI": ["power bi", "powerbi"],
  Tableau: ["tableau"],
  Excel: ["excel"],

  // ML / AI
  "Machine Learning": ["machine learning", "ml"],
  "Deep Learning": ["deep learning"],
  TensorFlow: ["tensorflow"],
  PyTorch: ["pytorch"],
  NLP: ["nlp", "natural language processing"],
  "Scikit-learn": ["scikit-learn", "sklearn"],

  // DevOps / Cloud
  AWS: ["aws", "amazon web services"],
  Azure: ["azure"],
  GCP: ["gcp", "google cloud"],
  Docker: ["docker"],
  Kubernetes: ["kubernetes", "k8s"],
  Linux: ["linux", "unix"],
  Git: ["git", "github", "gitlab"],
  "CI/CD": ["ci/cd", "cicd", "jenkins", "github actions"],
  Terraform: ["terraform"],

  // Core CS / testing / misc
  "Data Structures": ["data structure", "dsa"],
  Algorithms: ["algorithm"],
  OOP: ["oop", "object-oriented", "object oriented"],
  "Operating Systems": ["operating system", "os"],
  DBMS: ["dbms", "database management"],
  "Computer Networks": ["computer network", "networking", "cn"],
  "System Design": ["system design"],
  Selenium: ["selenium"],
  JUnit: ["junit"],
  Jest: ["jest"],
  Agile: ["agile", "scrum"],
  JIRA: ["jira"],
  Postman: ["postman"],
  Figma: ["figma"],
  AutoCAD: ["autocad"],
  MATLAB: ["matlab"],
  SolidWorks: ["solidworks"],
  Embedded: ["embedded"],
  VLSI: ["vlsi"],
  IoT: ["iot", "internet of things"],
};

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Whole-word matching with an optional plural "s". A plain substring test
// would let "java" match inside "javascript" and "ml" inside "html".
const MATCHERS: [string, RegExp][] = Object.entries(SKILL_DICTIONARY).map(
  ([canonical, patterns]) => [
    canonical,
    new RegExp(
      // No lookbehind (unsupported before Safari 16.4, and this module now runs in the
      // browser too): a non-word character — or the start — must precede the match.
      `(?:^|[^a-z0-9+#.])(?:${patterns.map(escapeRegExp).join("|")})s?(?![a-z0-9+#])`,
      "i",
    ),
  ],
);

/** Canonical skills mentioned in the given text, matched as whole words. */
export function extractSkills(text: string): string[] {
  return MATCHERS.filter(([, re]) => re.test(text)).map(([canonical]) => canonical);
}
