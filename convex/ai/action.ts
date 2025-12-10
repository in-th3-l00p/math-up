import { v } from "convex/values";
import { action } from "../_generated/server";
import { api } from "../_generated/api";
import chatAgent from "./agent";

export const sendMessage = action({
    args: {
        prompt: v.string(),
    },
    handler: async (ctx, { prompt }) => {
        const threadId: string = await ctx.runMutation(api.ai.mutations.ensureThreadId, {});
        await chatAgent.streamText(ctx, { threadId }, { prompt }, { 
            saveStreamDeltas: true 
        });
    },
});