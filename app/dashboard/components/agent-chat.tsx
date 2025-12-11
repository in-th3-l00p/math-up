"use client";

import { useEffect, useState } from "react";
import { Mic, Send } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";
import { useAction } from "convex/react";
import { useSmoothText } from "@convex-dev/agent/react";
import { useAgentMessages, ChatMessage } from "../hooks/useAgentMessages";
import { useAgentThread } from "../hooks/useAgentThread";
import { useAutoScroll } from "../hooks/useAutoScroll";
import { useMicTranscription } from "../hooks/useMicTranscription";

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
  const sendMessageAction = useAction(api.ai.action.sendMessage);
  const { threadId } = useAgentThread();
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const { messages: messagesWithStreaming } = useAgentMessages(threadId);
  const { scrollContainerRef, handleScroll } = useAutoScroll(messagesWithStreaming);
  const { isRecording, transcript, toggleRecording } = useMicTranscription({ enabled: true });

  useEffect(() => {
    if (!isSending && transcript) {
      setInput(transcript);
    }
  }, [transcript, isSending]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;

    setIsSending(true);
    setInput("");
    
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
          <Button
            type="button"
            size="icon"
            variant={isRecording ? "default" : "outline"}
            aria-label={isRecording ? "Stop recording" : "Record with mic"}
            aria-pressed={isRecording}
            onClick={toggleRecording}
          >
            <Mic className="size-4" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}


