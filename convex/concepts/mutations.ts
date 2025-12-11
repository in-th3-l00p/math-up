import { v } from "convex/values";
import { mutation } from "../_generated/server";

export const createConcept = mutation({
    args: {
        name: v.string(),
        description: v.string(),
        topicId: v.id("topics"),
    },
    handler: async (ctx, { name, description, topicId }) => {
        const topic = await ctx.db.get(topicId);
        if (!topic) {
            throw new Error("Topic not found");
        }

        const existing = await ctx.db
            .query("concepts")
            .withIndex("by_topic", (q) => q.eq("topicId", topicId))
            .collect();
        
        const duplicate = existing.find(c => c.name === name);
        if (duplicate) {
            throw new Error("Concept with this name already exists in this topic");
        }

        const conceptId = await ctx.db.insert("concepts", {
            name,
            description,
            topicId,
        });

        return conceptId;
    },
});

export const updateConcept = mutation({
    args: {
        id: v.id("concepts"),
        name: v.optional(v.string()),
        description: v.optional(v.string()),
        topicId: v.optional(v.id("topics")),
    },
    handler: async (ctx, { id, name, description, topicId }) => {
        const concept = await ctx.db.get(id);
        if (!concept) {
            throw new Error("Concept not found");
        }

        if (topicId && topicId !== concept.topicId) {
            const topic = await ctx.db.get(topicId);
            if (!topic) {
                throw new Error("Topic not found");
            }
        }

        const targetTopicId = topicId || concept.topicId;
        if (name && name !== concept.name) {
            const existing = await ctx.db
                .query("concepts")
                .withIndex("by_topic", (q) => q.eq("topicId", targetTopicId))
                .collect();
            
            const duplicate = existing.find(c => c.name === name && c._id !== id);
            if (duplicate) {
                throw new Error("Concept with this name already exists in this topic");
            }
        }

        await ctx.db.patch(id, {
            ...(name !== undefined && { name }),
            ...(description !== undefined && { description }),
            ...(topicId !== undefined && { topicId }),
        });

        return id;
    },
});

export const deleteConcept = mutation({
    args: { id: v.id("concepts") },
    handler: async (ctx, { id }) => {
        const concept = await ctx.db.get(id);
        if (!concept) {
            throw new Error("Concept not found");
        }

        await ctx.db.delete(id);
        return { success: true };
    },
});

export const deleteConceptsByTopic = mutation({
    args: { topicId: v.id("topics") },
    handler: async (ctx, { topicId }) => {
        const concepts = await ctx.db
            .query("concepts")
            .withIndex("by_topic", (q) => q.eq("topicId", topicId))
            .collect();

        for (const concept of concepts) {
            await ctx.db.delete(concept._id);
        }

        return { success: true, deletedCount: concepts.length };
    },
});

