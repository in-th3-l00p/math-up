import { v } from "convex/values";
import { mutation } from "../_generated/server";

export const ensureUser = mutation({
    args: {
        clerkId: v.string(),
    },
    handler: async (ctx, args) => {
        const { clerkId } = args;
        const user = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", clerkId))
            .first();
        if (!user) {
            return await ctx.db.insert("users", { clerkId });
        }
        return user._id;
    },
});