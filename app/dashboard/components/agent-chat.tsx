"use client";

import { useEffect, useState, useRef } from "react";
import { Mic, Send } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";
import { useAction, useMutation } from "convex/react";
import { useUIMessages, useSmoothText } from "@convex-dev/agent/react";

type ChatRole = "system" | "user" | "assistant" | "tool";

type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

type ChatMessageCardProps = {
  message: ChatMessage;
  isStreaming?: boolean;
};

function ChatMessageCard({ message, isStreaming }: ChatMessageCardProps) {
  const label =
    message.role === "user"
      ? "You"
      : message.role === "assistant"
      ? "Agent"
      : message.role === "tool"
      ? "Tool"
      : "Session";

  const [visibleText] = useSmoothText(message.content, {
    startStreaming: isStreaming,
  });

  return (
    <Card className="border-muted bg-muted/40 text-left">
      <CardContent className="space-y-2 py-4 px-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="text-sm leading-relaxed text-foreground">{visibleText}</p>
      </CardContent>
    </Card>
  );
}

export function AgentChat() {
  const ensureThreadId = useMutation(api.ai.mutations.ensureThreadId);
  const sendMessageAction = useAction(api.ai.action.sendMessage);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);

  const uiMessagesResult = useUIMessages(
    api.ai.queries.getMessages, 
    (threadId === null ? "skip" : { threadId }) as any, 
    {
      initialNumItems: 10,
      stream: true
    }
  );

  useEffect(() => {
    ensureThreadId()
      .then(setThreadId)
      .catch(console.error);
  }, [ensureThreadId]);

  const messagesWithStreaming: Array<ChatMessage & { isStreaming?: boolean }> =
    uiMessagesResult.status === "LoadingFirstPage"
      ? []
      : uiMessagesResult.results.reduce(
          (all: Array<ChatMessage & { isStreaming?: boolean }>, msg: any, index: number) => {
            const base: ChatMessage & { isStreaming?: boolean } = {
              id: msg.id || String(index),
              role: (msg.role as ChatRole) ?? "system",
              content: msg.text || "",
              isStreaming: msg.status === "streaming",
            };

            let extraAssistantMessage: ChatMessage | null = null;

            if (Array.isArray(msg.parts)) {
              const toolPart = msg.parts.find(
                (p: any) => typeof p.type === "string" && p.type.startsWith("tool-")
              );

              if (toolPart) {
                const toolName: string = toolPart.type.replace(/^tool-/, "");

                if (!base.content) {
                  let outputSummary = "";

                  if (toolPart.state === "output-available") {
                    const output = toolPart.output;
                    if (Array.isArray(output)) {
                      outputSummary = `${output.length} result${output.length === 1 ? "" : "s"}`;
                    } else if (output && typeof output === "object" && "message" in output) {
                      outputSummary = (output as any).message;
                    } else if (output !== undefined) {
                      try {
                        outputSummary = JSON.stringify(output);
                      } catch {
                        outputSummary = String(output);
                      }
                    }
                    base.content = `Tool '${toolName}' completed: ${outputSummary}`;
                  } else {
                    base.content = `Tool '${toolName}' called.`;
                  }

                  base.role = "tool";
                  base.isStreaming = false;
                }

                if (
                  toolPart.state === "output-available" &&
                  (toolName === "listTopics" ||
                    toolName === "getConceptsByTopic" ||
                    toolName === "searchConcepts")
                ) {
                  const output = toolPart.output;
                  if (Array.isArray(output) && output.length > 0) {
                    const lines: string[] = [];
                    for (const item of output) {
                      const name = (item as any).name ?? "Unnamed";
                      const description = (item as any).description ?? "";
                      lines.push(`- ${name}${description ? ` — ${description}` : ""}`);
                    }
                    const header =
                      toolName === "listTopics"
                        ? "Here are the topics I found:"
                        : toolName === "getConceptsByTopic"
                        ? "Here are the concepts for this topic:"
                        : "Here are the matching concepts:";

                    extraAssistantMessage = {
                      id: `${base.id}-summary`,
                      role: "assistant",
                      content: `${header}\n${lines.join("\n")}`,
                    };
                  }
                }
              }
            }

            all.push(base);
            if (extraAssistantMessage) {
              all.push({ ...extraAssistantMessage, isStreaming: false });
            }
            return all;
          },
          []
        );

  useEffect(() => {
    if (shouldAutoScroll && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messagesWithStreaming, shouldAutoScroll]);

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
    
    setShouldAutoScroll(isNearBottom);
  };

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;

    setIsSending(true);
    setInput("");
    setShouldAutoScroll(true);
    
    try {
      await sendMessageAction({
        prompt: trimmed
      });
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setIsSending(false);
    }
  }

  if (threadId === null)
    return <></>;

  return (
    <Card className="mt-8 text-left">
      <CardHeader>
        <CardTitle>Agent chat</CardTitle>
        <CardDescription>
          A focused space to talk with your math theory agent.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div 
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="space-y-3 h-[500px] overflow-y-auto pr-2"
        >
          {messagesWithStreaming.map((message) => (
            <ChatMessageCard 
              key={message.id} 
              message={message} 
              isStreaming={message.isStreaming}
            />
          ))}
        </div>

        <form onSubmit={handleSend} className="flex items-center gap-2 pt-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question, outline a proof, or paste a problem..."
            autoComplete="off"
            disabled={isSending}
          />
          <Button 
            type="submit" 
            size="icon" 
            variant="default" 
            aria-label="Send message"
            disabled={isSending || !input.trim()}
          >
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


