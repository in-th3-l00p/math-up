import { v } from "convex/values";
import { mutation } from "../_generated/server";

export const createTopic = mutation({
    args: {
        name: v.string(),
        description: v.string(),
    },
    handler: async (ctx, { name, description }) => {
        const existing = await ctx.db
            .query("topics")
            .filter((q) => q.eq(q.field("name"), name))
            .first();
        
        if (existing) {
            throw new Error("Topic with this name already exists");
        }

        const topicId = await ctx.db.insert("topics", {
            name,
            description,
        });

        return topicId;
    },
});

export const updateTopic = mutation({
    args: {
        id: v.id("topics"),
        name: v.optional(v.string()),
        description: v.optional(v.string()),
    },
    handler: async (ctx, { id, name, description }) => {
        const topic = await ctx.db.get(id);
        if (!topic) {
            throw new Error("Topic not found");
        }

        if (name && name !== topic.name) {
            const existing = await ctx.db
                .query("topics")
                .filter((q) => q.eq(q.field("name"), name))
                .first();
            
            if (existing) {
                throw new Error("Topic with this name already exists");
            }
        }

        await ctx.db.patch(id, {
            ...(name !== undefined && { name }),
            ...(description !== undefined && { description }),
        });

        return id;
    },
});

export const deleteTopic = mutation({
    args: { id: v.id("topics") },
    handler: async (ctx, { id }) => {
        const concepts = await ctx.db
            .query("concepts")
            .withIndex("by_topic", (q) => q.eq("topicId", id))
            .collect();

        if (concepts.length > 0) {
            throw new Error("Cannot delete topic with associated concepts. Delete concepts first.");
        }

        await ctx.db.delete(id);
        return { success: true };
    },
});

