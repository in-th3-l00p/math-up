import { createTool } from "@convex-dev/agent";
import { z } from "zod";
import { api } from "../_generated/api";

const listTopicsInternal: any = createTool({
  description:
    "Get all topics from the student's knowledge base. Use this to see what areas they're studying.",
  args: z.object({}),
  handler: async (ctx: any): Promise<any> => {
    const topics: any = await ctx.runQuery(api.topics.queries.getAllTopics);
    return topics;
  },
});

const getConceptsByTopicInternal: any = createTool({
  description:
    "Get all concepts associated with a specific topic. Use this to see what the student knows about a particular area.",
  args: z.object({
    topicId: z.string().describe("The ID of the topic to get concepts for"),
  }),
  handler: async (ctx: any, args: any): Promise<any> => {
    const concepts: any = await ctx.runQuery(api.concepts.queries.getConceptsByTopic, {
      topicId: args.topicId as any,
    });
    return concepts;
  },
});

const createTopicInternal: any = createTool({
  description:
    "Create a new topic in the student's knowledge base. Use this when discussing a new area of mathematics.",
  args: z.object({
    name: z.string().describe("The name of the topic (e.g., 'Group Theory', 'Topology')"),
    description: z.string().describe("A brief description of what this topic covers"),
  }),
  handler: async (ctx: any, args: any): Promise<any> => {
    const topicId: any = await ctx.runMutation(api.topics.mutations.createTopic, {
      name: args.name,
      description: args.description,
    });
    return {
      success: true,
      topicId: topicId as string,
      message: `Created topic: ${args.name}`,
    };
  },
});

const createConceptInternal: any = createTool({
  description:
    "Create a new concept within a topic. Use this to add specific theorems, definitions, or techniques to a topic.",
  args: z.object({
    name: z
      .string()
      .describe("The name of the concept (e.g., 'Cauchy's Theorem', 'Fundamental Group')"),
    description: z
      .string()
      .describe("A description of the concept, including key properties or applications"),
    topicId: z.string().describe("The ID of the topic this concept belongs to"),
  }),
  handler: async (ctx: any, args: any): Promise<any> => {
    const conceptId: any = await ctx.runMutation(api.concepts.mutations.createConcept, {
      name: args.name,
      description: args.description,
      topicId: args.topicId as any,
    });
    return {
      success: true,
      conceptId: conceptId as string,
      message: `Created concept: ${args.name}`,
    };
  },
});

const updateTopicInternal: any = createTool({
  description:
    "Update an existing topic's name or description. Use this when the student's understanding evolves.",
  args: z.object({
    id: z.string().describe("The ID of the topic to update"),
    name: z.string().optional().describe("The new name for the topic"),
    description: z.string().optional().describe("The new description for the topic"),
  }),
  handler: async (ctx: any, args: any): Promise<any> => {
    await ctx.runMutation(api.topics.mutations.updateTopic, {
      id: args.id as any,
      name: args.name,
      description: args.description,
    });
    return {
      success: true,
      message: "Topic updated successfully",
    };
  },
});

const updateConceptInternal: any = createTool({
  description:
    "Update an existing concept. Use this to refine or correct concept descriptions.",
  args: z.object({
    id: z.string().describe("The ID of the concept to update"),
    name: z.string().optional().describe("The new name for the concept"),
    description: z.string().optional().describe("The new description for the concept"),
  }),
  handler: async (ctx: any, args: any): Promise<any> => {
    await ctx.runMutation(api.concepts.mutations.updateConcept, {
      id: args.id as any,
      name: args.name,
      description: args.description,
    });
    return {
      success: true,
      message: "Concept updated successfully",
    };
  },
});

const searchConceptsInternal: any = createTool({
  description:
    "Search for concepts across all topics by keyword. Use this to find relevant material when the student asks about something specific.",
  args: z.object({
    searchTerm: z
      .string()
      .describe("The keyword or phrase to search for in concept names and descriptions"),
  }),
  handler: async (ctx: any, args: any): Promise<any> => {
    const results: any = await ctx.runQuery(api.concepts.queries.searchConcepts, {
      searchTerm: args.searchTerm,
    });
    return results;
  },
});

export {
  listTopicsInternal as listTopics,
  getConceptsByTopicInternal as getConceptsByTopic,
  createTopicInternal as createTopic,
  createConceptInternal as createConcept,
  updateTopicInternal as updateTopic,
  updateConceptInternal as updateConcept,
  searchConceptsInternal as searchConcepts,
};

