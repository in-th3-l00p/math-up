import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="max-w-2xl text-center space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Your Math-Up Dashboard
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          This is your workspace for exploring problem sets, drafting proofs,
          and chatting with your math theory AI agent. Build out your tools and
          flows here.
        </p>
      </div>
    </main>
  );
}


