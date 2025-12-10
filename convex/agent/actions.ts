import { action } from "../_generated/server";
import { v } from "convex/values";
import chatAgent from "./agent";

export const chatAgentAction = action({
    args: {
        userId: v.id("users"),
        threadId: v.string(),
        message: v.string(),
    },
    handler: async (ctx, args) => {
        const result = await chatAgent.generateText(
            ctx, 
            { threadId: args.threadId }, 
            { prompt: args.message }
        );

        return result.text;
    },
});