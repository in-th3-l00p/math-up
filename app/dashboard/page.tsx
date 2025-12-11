import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { AgentChat } from "./components/agent-chat";
import { DashboardHeader } from "./components/dashboard-header";
import { TopicEditor } from "./components/topic-editor";

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const user = await currentUser();
  const displayName =
    user?.fullName ??
    user?.username ??
    user?.primaryEmailAddress?.emailAddress ??
    "Math explorer";

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="max-w-4xl w-full space-y-8">
        <DashboardHeader displayName={displayName} />
        <TopicEditor />
        <AgentChat />
      </div>
    </main>
  );
}


