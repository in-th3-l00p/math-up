import { v } from "convex/values";
import { mutation } from "../_generated/server";
import { Id } from "../_generated/dataModel";

export const ensureUser = mutation({
    args: { },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity || !identity.subject) {
            throw new Error("Unauthorized");
        }

        const clerkId = identity.subject;
        const user = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", clerkId))
            .first();
        if (!user) {
            return (await ctx.db.insert("users", { clerkId })).toString();
        }
        return user._id.toString();
    },
});