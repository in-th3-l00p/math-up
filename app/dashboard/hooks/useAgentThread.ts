"use client";

import { useEffect, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

export function useAgentThread(): { threadId: string | null } {
  const ensureThreadId = useMutation(api.ai.mutations.ensureThreadId);
  const [threadId, setThreadId] = useState<string | null>(null);

  useEffect(() => {
    ensureThreadId()
      .then(setThreadId)
      .catch(console.error);
  }, [ensureThreadId]);

  return { threadId };
}


