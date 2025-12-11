"use client";

import { api } from "@/convex/_generated/api";
import { useUIMessages } from "@convex-dev/agent/react";

export type ChatRole = "system" | "user" | "assistant" | "tool";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

export type ChatMessageWithStreaming = ChatMessage & {
  isStreaming?: boolean;
};

export function useAgentMessages(threadId: string | null): {
  messages: ChatMessageWithStreaming[];
  isLoading: boolean;
} {
  const uiMessagesResult = useUIMessages(
    api.ai.queries.getMessages,
    (threadId === null ? "skip" : { threadId }) as any,
    {
      initialNumItems: 10,
      stream: true,
    }
  );

  const isLoading = uiMessagesResult.status === "LoadingFirstPage";

  const messages: ChatMessageWithStreaming[] = isLoading
    ? []
    : uiMessagesResult.results.reduce(
        (all: ChatMessageWithStreaming[], msg: any, index: number) => {
          const base: ChatMessageWithStreaming = {
            id: msg.id || String(index),
            role: (msg.role as ChatRole) ?? "system",
            content: msg.text || "",
            isStreaming: msg.status === "streaming",
          };

          let extraAssistantMessage: ChatMessageWithStreaming | null = null;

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
                    outputSummary = `${output.length} result${
                      output.length === 1 ? "" : "s"
                    }`;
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

  return { messages, isLoading };
}


