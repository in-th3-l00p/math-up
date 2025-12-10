import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    users: defineTable({
        clerkId: v.string(),
    }),

    topics: defineTable({
        name: v.string(),
        description: v.string(),
    }),
    concepts: defineTable({
        name: v.string(),
        description: v.string(),
        topicId: v.id("topics"),
    }).index("by_topic", ["topicId"]),

    threads: defineTable({
        userId: v.id("users"),
        threadId: v.string(),
    }).index("by_user", ["userId"]),
});