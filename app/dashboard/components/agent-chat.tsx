"use client";

import { useState } from "react";
import { Mic, Send } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ChatRole = "system" | "user" | "assistant";

type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

const initialMessages: ChatMessage[] = [
  {
    id: "1",
    role: "system",
    content: "Welcome back. Let’s pick up where you left off in algebraic topology.",
  },
  {
    id: "2",
    role: "user",
    content: "Help me understand why homotopy equivalent spaces have isomorphic fundamental groups.",
  },
  {
    id: "3",
    role: "assistant",
    content:
      "Sketch the homotopies between loops induced by the maps in the equivalence and show they respect concatenation. We can walk through a full proof when you’re ready.",
  },
];

type ChatMessageCardProps = {
  message: ChatMessage;
};

function ChatMessageCard({ message }: ChatMessageCardProps) {
  const label =
    message.role === "user" ? "You" : message.role === "assistant" ? "Agent" : "Session";

  return (
    <Card className="border-muted/50 bg-background/60 text-left">
      <CardContent className="space-y-1 py-3">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="text-sm leading-relaxed text-foreground/90">{message.content}</p>
      </CardContent>
    </Card>
  );
}

export function AgentChat() {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    setMessages((prev) => [
      ...prev,
      {
        id: String(prev.length + 1),
        role: "user",
        content: trimmed,
      },
    ]);
    setInput("");
  }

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
        <div className="space-y-3">
          {messages.map((message) => (
            <ChatMessageCard key={message.id} message={message} />
          ))}
        </div>

        <form onSubmit={handleSend} className="flex items-center gap-2 pt-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question, outline a proof, or paste a problem..."
            autoComplete="off"
          />
          <Button type="submit" size="icon" variant="default" aria-label="Send message">
            <Send className="size-4" />
          </Button>
          <Button type="button" size="icon" variant="outline" aria-label="Record with mic">
            <Mic className="size-4" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}


