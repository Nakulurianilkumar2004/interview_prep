import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ProblemNotFound() {
  return (
    <div className="mx-auto max-w-md space-y-3 py-20 text-center">
      <h1 className="text-lg font-semibold">Problem not found</h1>
      <p className="text-sm text-muted-foreground">
        This problem doesn&apos;t exist or hasn&apos;t been published with test cases yet.
      </p>
      <Button render={<Link href="/dashboard/dsa" />}>Back to all problems</Button>
    </div>
  );
}
