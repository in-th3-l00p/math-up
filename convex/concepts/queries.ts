import { v } from "convex/values";
import { query } from "../_generated/server";

export const getAllConcepts = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("concepts").collect();
    },
});

export const getConceptById = query({
    args: { id: v.id("concepts") },
    handler: async (ctx, { id }) => {
        return await ctx.db.get(id);
    },
});

export const getConceptsByTopic = query({
    args: { topicId: v.id("topics") },
    handler: async (ctx, { topicId }) => {
        return await ctx.db
            .query("concepts")
            .withIndex("by_topic", (q) => q.eq("topicId", topicId))
            .collect();
    },
});

export const getConceptByName = query({
    args: { name: v.string() },
    handler: async (ctx, { name }) => {
        return await ctx.db
            .query("concepts")
            .filter((q) => q.eq(q.field("name"), name))
            .first();
    },
});

export const searchConcepts = query({
    args: { searchTerm: v.string() },
    handler: async (ctx, { searchTerm }) => {
        const allConcepts = await ctx.db.query("concepts").collect();
        return allConcepts.filter((concept) =>
            concept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            concept.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
    },
});

export const searchConceptsByTopic = query({
    args: { 
        topicId: v.id("topics"),
        searchTerm: v.string() 
    },
    handler: async (ctx, { topicId, searchTerm }) => {
        const concepts = await ctx.db
            .query("concepts")
            .withIndex("by_topic", (q) => q.eq("topicId", topicId))
            .collect();
        
        return concepts.filter((concept) =>
            concept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            concept.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
    },
});

