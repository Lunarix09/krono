import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { spaces, aiGenerations } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { requireKronoUserRole } from "@/utils/auths/auth";
import { GoogleGenAI } from '@google/genai';
import { SYSTEM_INSTRUCTION, USER_PROMPT } from "@/utils/ai/recommendations/prompt";

const targetTypes = [
     "profile",
     "resume",
     "portfolio",
     "project",
     "resource",
] as const;
   
const suggestionFields = [
     "headline",
     "summary",
     "availability",
     "description",
     "title",
     "skills",
     "link",
] as const;
   
const importanceLevels = [
     "high",
     "medium",
     "low",
] as const;

export type RecommendationTask =
  | "recommendation"
;
const recommendationRequestSchema = z.object({
  spaceId: z.uuid(),
  task: z.enum(["recommendation" 
  ]),
  targetTitle:z.string().nullable().optional(),
  targetType: z.enum(targetTypes).optional(),
  targetId: z.uuid().optional(),
  input: z.record(z.string(), z.any()),
});

export type GenerateRequest = z.infer<typeof recommendationRequestSchema>

/* =========================================================
   AI response schema
========================================================= */

const aiResponseSchema = z.object({
     suggestions: z.array(
          z.object({
               targetTitle: z.string().optional(),
               targetId: z.uuid().optional(),
               targetType: z.enum(targetTypes),
               field: z.enum(suggestionFields),
               text: z.string(),
               reason: z.string(),
               importance: z.enum(importanceLevels)
          })
     ),
});
export type AIResponse = z.infer<typeof aiResponseSchema>;

export interface AIGenerationSuccess {
     success: boolean;
     generationId: string;
     result: AIResponse;
     usage: {
          inputTokens: number;
          outputTokens: number;
     };
}

export interface AISuggestion {
     targetTitle?: string,
     targetId?: string,
     targetType: "profile" | "resume" | "portfolio" | "project" | "resource";
     field: "headline" | "summary" | "availability" | "description" | "title" | "link" | "skills";
     text: string;
     reason: string;
     importance: "high" | "medium" | "low";
     applied?:boolean
}

const provider = process.env.GENAI_PROVIDER ?? "google";
const model = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

const generateAI = async ({ systemInstruction, userPrompt, model}: { systemInstruction: string; userPrompt: string; model: string }) => {
     const ai = new GoogleGenAI({});

     const response = await ai.models.generateContent({
          model: model,
          contents: userPrompt,
          config: {
               systemInstruction: systemInstruction,
               responseMimeType: "application/json",
               responseSchema: {
                    type: "object",

                    properties: {
                         suggestions: {
                              type: "array",
                              
                              items: {
                                   type: "object",
                                   properties: {
                                        targetTitle: {
                                             type: "string",
                                        },
                                        targetId: {
                                             type: "string",
                                        },
                                        targetType: {
                                             type: "string",
                                             enum: [...targetTypes],
                                        },
                                        field: {
                                             type: "string",
                                             enum: [...suggestionFields],
                                        },
                                        text: {
                                             type: "string",
                                        },
                                        reason: {
                                             type: "string",
                                        },
                                        importance: {
                                             type: "string",
                                             enum:[...importanceLevels]
                                        }
                                   },
                                   required: [
                                        "targetId", 
                                        "targetTitle", 
                                        "targetType", 
                                        "field", 
                                        "text", 
                                        "reason", 
                                        "importance",
                                   ]
                              },
                         },
                    },
                    required: [
                         "suggestions", 
                    ],
               }
          },
     });

     return response;
};

export async function POST(req: Request) {
     try {
          // ─────────────────────────────────────────────
          // 1. Authentication
          // ─────────────────────────────────────────────

          const { user, metadata, error, status } = await requireKronoUserRole();

          if (error || !user) {
               return NextResponse.json(
                    {error: error},
                    {status: status}
               )
          }

          const userId = user.id;

          // ─────────────────────────────────────────────
          // 2. Validate request
          // ─────────────────────────────────────────────

          const body = await req.json();

          const result = recommendationRequestSchema.safeParse(body);

          if (!result.success) {
               return NextResponse.json({
                    error: "Invalid request", details: result.error.flatten(), status: 400 
               });
          }

          const {spaceId, task, targetTitle, input, targetType, targetId} = result.data;

          // ─────────────────────────────────────────────
          // 3. Verify Space ownership
          // ─────────────────────────────────────────────

          const [space] = await db
          .select({ id: spaces.id })
          .from(spaces)
          .where(
               and(
                    eq(spaces.id, spaceId),
                    eq(spaces.user_id, userId)
               )
          )
          .limit(1);

          if (!space) {
               return NextResponse.json({
                    error: "Space not found", status: 404 
               });
          }

          /* -----------------------------------------------------
               4. Build prompt
          ----------------------------------------------------- */

          const systemInstruction = SYSTEM_INSTRUCTION();
          const userPrompt = USER_PROMPT(input);

          /* -----------------------------------------------------
               5. Call model to generate AI response
          ----------------------------------------------------- */

          const aiResponse = await generateAI({
               systemInstruction: systemInstruction,
               userPrompt: userPrompt,
               model: model,
          });

          /* -----------------------------------------------------
               6. Get AI output
          ----------------------------------------------------- */

          const text = aiResponse.text;

          if (!text) {
               throw new Error(
                    `${model} returned an empty response`
               );
          }

          /* -----------------------------------------------------
               7. Validate AI output
          ----------------------------------------------------- */

          let output: z.infer<typeof aiResponseSchema>; 
          // infer est utilisé pour obtenir le type de sortie attendu à partir du schéma zod

          try {
               output = aiResponseSchema.parse(
                    JSON.parse(text)
               );
          } catch {
               console.error(`Invalid ${model} response:`, text);

               return NextResponse.json({
                    error: "Invalid AI response", status: 502
               });
          }

          /* -----------------------------------------------------
               8. Usage metadata
          ----------------------------------------------------- */

          const usage = aiResponse.usageMetadata;
          const inputTokens = usage?.promptTokenCount ?? 0;
          const outputTokens = usage?.candidatesTokenCount ?? 0;

          // ─────────────────────────────────────────────
          // 9. Save generation
          // ─────────────────────────────────────────────

          const [generation] = await db
          .insert(aiGenerations)
          .values({
               userId: userId,
               spaceId: spaceId,
               task: task,
               targetTitle: targetTitle,
               targetType: targetType,
               targetId: targetId,
               input: input,
               output: output,
               provider: provider,
               model: model,
               inputTokens: inputTokens,
               outputTokens: outputTokens,
          })
          .returning({
               id: aiGenerations.id,
          });

          // ─────────────────────────────────────────────
          // 6. Return response
          // ─────────────────────────────────────────────

          return NextResponse.json({
               success: true,
               generationId: generation.id,
               result: output,
               usage: {
                    inputTokens,
                    outputTokens,
               },
          });

     } catch (error) {
          console.error("AI recommendation error:", error);

          return NextResponse.json({
               error: "Failed to recommendate AI response",
               status: 500 
          });
     }
}