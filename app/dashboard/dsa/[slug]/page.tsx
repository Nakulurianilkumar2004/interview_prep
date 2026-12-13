import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getNeighbours, getProblemForSolve } from "@/services/dsa-judge.service";
import { SolveWorkspace } from "@/components/dsa/solve-workspace";
import { ProblemLocked } from "@/components/dsa/problem-locked";
import { isPro } from "@/lib/billing/entitlements";
import { canOpenProblem } from "@/lib/billing/limits";

export async function generateMetadata({ params }: PageProps<"/dashboard/dsa/[slug]">) {
  const { slug } = await params;
  const title = slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  return { title: `${title} · DSA Practice` };
}

export default async function SolvePage({ params }: PageProps<"/dashboard/dsa/[slug]">) {
  const { slug } = await params;
  const session = await auth();
  const userId = session!.user!.id;
  const [data, nav, pro] = await Promise.all([getProblemForSolve(userId, slug), getNeighbours(slug), isPro(userId)]);
  if (!data) notFound();
  if (!canOpenProblem(slug, pro)) return <ProblemLocked title={data.problem.title} />;

  const { problem } = data;
  return (
    <SolveWorkspace
      problem={{
        id: problem.id,
        slug: problem.slug,
        title: problem.title,
        difficulty: problem.difficulty,
        pattern: problem.pattern,
        companies: problem.companies,
        description: problem.description ?? "",
        constraints: problem.constraints,
        inputFormat: problem.inputFormat,
        outputFormat: problem.outputFormat,
        starterCode: problem.starterCode,
      }}
      examples={data.examples}
      hiddenCount={data.hiddenCount}
      initialSubmissions={data.submissions}
      alreadySolved={data.solved}
      nav={nav}
    />
  );
}
