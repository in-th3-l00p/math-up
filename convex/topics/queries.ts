import { v } from "convex/values";
import { query } from "../_generated/server";
import { Id } from "../_generated/dataModel";

export const getAllTopics = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("topics").collect();
    },
});

export const getTopicById = query({
    args: { id: v.id("topics") },
    handler: async (ctx, { id }) => {
        return await ctx.db.get(id);
    },
});

export const getTopicByName = query({
    args: { name: v.string() },
    handler: async (ctx, { name }) => {
        return await ctx.db
            .query("topics")
            .filter((q) => q.eq(q.field("name"), name))
            .first();
    },
});

export const searchTopics = query({
    args: { searchTerm: v.string() },
    handler: async (ctx, { searchTerm }) => {
        const allTopics = await ctx.db.query("topics").collect();
        return allTopics.filter((topic) =>
            topic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            topic.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
    },
});

