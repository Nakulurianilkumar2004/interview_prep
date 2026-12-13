"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function InterviewPageError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-md space-y-3 py-20 text-center">
      <h1 className="text-lg font-semibold">Couldn&apos;t load the mock interview</h1>
      <p className="text-sm text-muted-foreground">Something went wrong on our side. Your saved answers are safe — please try again.</p>
      <Button onClick={() => retry()}>Try again</Button>
    </div>
  );
}
