import { z } from "zod";

export const structuredJobContextSchema = z.object({
     role: z.object({
          title: z.string(),
          seniority: z.string().optional(),
          department: z.string().optional(),
     }),

     company: z.object({
          name: z.string(),
          industry: z.string().optional(),
     }).optional(),

     location: z.object({
          city: z.string().optional(),
          country: z.string().optional(),
          workMode: z.enum(["remote", "hybrid", "onsite"]).optional(),
     }).optional(),

     requirements: z.object({
          experience: z.string().optional(),

          education: z.array(
               z.string()
          ).optional(),

          skills: z.array(
               z.string()
          ).optional(),

          languages: z.array(
               z.string()
          ).optional(),

          tools: z.array(
               z.string()
          ).optional(),

          responsibilities: z.array(
               z.string()
          ).optional(),

          constraints: z.array(
               z.string()
          ).optional(),
     }),

     priorities: z.array(z.string()).optional(),

     keywords: z.array(z.string()).optional(),
});

export type StructuredJobContext = z.infer<typeof structuredJobContextSchema>;
