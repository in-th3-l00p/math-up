import { query } from "../_generated/server";

export const getCurrentUser = query({
    args: {},
    handler: async (ctx) => {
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
            throw new Error("User not found");
        }
        
        return user;
    },
});

