import { v } from "convex/values";
import { internalMutation } from "../_generated/server";
import { createThread } from "@convex-dev/agent";
import { components } from "../_generated/api";

export const internalCreateThread = internalMutation({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const threadId = await createThread(ctx, components.agent, {
            userId: args.userId.toString(),
        });
        return threadId;
    },
});