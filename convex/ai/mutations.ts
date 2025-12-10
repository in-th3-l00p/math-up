import { mutation } from "../_generated/server";
import { api, components } from "../_generated/api";
import { createThread } from "@convex-dev/agent";
import { Id } from "../_generated/dataModel";

export const ensureThreadId = mutation({
    args: { },
    handler: async (ctx) => {
        const userId: Id<"users"> = await ctx.runMutation(api.users.mutations.ensureUser, {});
        const thread = await ctx.db
            .query("threads")
            .withIndex("by_user", (q) => q.eq("userId", userId))
            .first();
        if (!thread) {
            const id = (await ctx.db.insert("threads", { userId, threadId: await createThread(ctx, components.agent) }));
            return (await ctx.db.get(id))!.threadId;
        }
        return thread.threadId;
    },
});