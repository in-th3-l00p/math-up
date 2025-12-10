import { v } from "convex/values";
import { query } from "../_generated/server";
import { api, components } from "../_generated/api";
import { listUIMessages, vStreamArgs, syncStreams } from "@convex-dev/agent";
import { paginationOptsValidator } from "convex/server";
import { Doc } from "../_generated/dataModel";

export const getMessages = query({
    args: { 
        threadId: v.string(), 
        paginationOpts: paginationOptsValidator,
        streamArgs: vStreamArgs,
    },
    handler: async (ctx, args) => {
        const { threadId, paginationOpts, streamArgs } = args;
        
        const user: Doc<"users"> = await ctx.runQuery(api.users.queries.getCurrentUser, {});
        const ownedThread = await ctx.db
            .query("threads")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .first();
        if (!ownedThread || ownedThread.threadId != threadId)
            throw new Error("Unauthorized");

        const paginated = await listUIMessages(ctx, components.agent, {
            threadId,
            paginationOpts,
        });

        const streams = await syncStreams(ctx, components.agent, {
            threadId,
            streamArgs,
        });

        return { ...paginated, streams };
    }
});