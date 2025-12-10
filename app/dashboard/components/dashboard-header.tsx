"use client";

import { UserButton } from "@clerk/nextjs";

export function DashboardHeader({ displayName }: { displayName: string }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
        <UserButton />
        <div className="text-center sm:text-left space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Signed in as
          </p>
          <p className="text-lg font-semibold">{displayName}</p>
        </div>
      </div>

      <div className="text-center space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Your Math-Up Dashboard
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          This is your workspace for exploring problem sets, drafting proofs,
          and chatting with your math theory AI agent. Build out your tools
          and flows here.
        </p>
      </div>
    </div>
  );
}


