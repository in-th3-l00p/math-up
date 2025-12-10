import { v } from "convex/values";
import { query } from "../_generated/server";
import { api, components } from "../_generated/api";
import { listUIMessages, UIMessage } from "@convex-dev/agent";
import { paginationOptsValidator, PaginationResult } from "convex/server";
import { Doc } from "../_generated/dataModel";

export const getMessages = query({
    args: { threadId: v.nullable(v.string()), paginationOpts: paginationOptsValidator },
    handler: async (ctx, { threadId, paginationOpts }): Promise<PaginationResult<UIMessage>> => {
        if (threadId === null)
            return {
                page: [],
                isDone: false,
                continueCursor: ""
            };
        const user: Doc<"users"> = await ctx.runQuery(api.users.queries.getCurrentUser, {});
        const ownedThread = await ctx.db
            .query("threads")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .first();
        if (!ownedThread || ownedThread.threadId != threadId)
            throw new Error("Unauthorized");

        return await listUIMessages(ctx, components.agent, {
            threadId,
            paginationOpts,
        });
    }
});