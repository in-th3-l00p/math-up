import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const mockMessages = [
  {
    role: "system",
    content: "Welcome back. Let’s pick up where you left off in algebraic topology.",
  },
  {
    role: "user",
    content: "Help me understand why homotopy equivalent spaces have isomorphic fundamental groups.",
  },
  {
    role: "assistant",
    content:
      "Sketch the homotopies between loops induced by the maps in the equivalence and show they respect concatenation. We can walk through a full proof when you’re ready.",
  },
];

export function AgentChat() {
  return (
    <Card className="mt-8 text-left">
      <CardHeader>
        <CardTitle>Agent chat</CardTitle>
        <CardDescription>
          A focused space to talk with your math theory agent. These messages are just mock data
          for now.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {mockMessages.map((message, idx) => (
          <div key={idx} className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {message.role === "user"
                ? "You"
                : message.role === "assistant"
                ? "Agent"
                : "Session"}
            </p>
            <p className="text-sm leading-relaxed text-foreground/90">{message.content}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}


