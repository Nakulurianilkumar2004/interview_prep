"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  return (
    <Button
      variant="ghost"
      size="sm"
      className="gap-1.5 text-sm font-medium"
      onClick={() => signOut({ callbackUrl: "/" })}
    >
      <span className="hidden sm:inline">Sign out</span>
      <LogOut className="size-4" aria-hidden />
      <span className="sr-only sm:hidden">Sign out</span>
    </Button>
  );
}
