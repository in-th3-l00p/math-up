import { action } from "../_generated/server";
import { v } from "convex/values";
import chatAgent from "./agent";
import { internal } from "../_generated/api";


export const chatAgentAction = action({
    args: {
        message: v.string(),
    },
    handler: async (ctx, args) => {
        const threadId: string = await ctx.runMutation(internal.ai.mutations.internalEnsureThread, {});
        await chatAgent.generateText(
            ctx, 
            { threadId }, 
            { prompt: args.message }
        );
    },
});