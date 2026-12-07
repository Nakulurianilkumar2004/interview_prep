import { seedDsaProblems, seedJudgeProblems } from "./seed-dsa";
import { seedQuizzes } from "./seed-quizzes";
import { seedBilling } from "./seed-billing";

async function main() {
  await seedBilling();
  await seedQuizzes();
  await seedDsaProblems();
  await seedJudgeProblems();
  console.log("Seed complete.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
