import { v } from "convex/values";
import { internalMutation, mutation } from "../_generated/server";
import { createThread } from "@convex-dev/agent";
import { components } from "../_generated/api";
import { ensureUser } from "../users/mutations";
import { api } from "../_generated/api";

export const internalEnsureThread = internalMutation({
    args: { },
    handler: async (ctx, args) => {
        const userId = await ctx.runMutation(api.users.mutations.ensureUser, {});
        const threadId = await createThread(ctx, components.agent, { userId });
        return threadId;
    },
});
