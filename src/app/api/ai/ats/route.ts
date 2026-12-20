import { NextResponse } from "next/server";
import { z } from "zod";
import { GoogleGenAI } from "@google/genai";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { spaces, documents, aiGenerations } from "@/db/schema";
import { requireKronoUserRole } from "@/utils/auths/auth";
import { SYSTEM_INSTRUCTION_ATS, USER_PROMPT } from "@/utils/ai/ats/prompt";

/* =========================================================
   Types
========================================================= */

const atsRequestSchema = z.object({
     spaceId: z.string().uuid(),

     resumeId: z.string().uuid(),

     /* Optional:
     * - absent => general ATS analysis
     * - present => job-specific ATS analysis
     */
     structuredJobContext: z.record(z.string(), z.any()).optional(),

     // Resume data.les données nécessaires à son analyse.
     input: z.record(z.string(), z.any()),
});
export type ATSRequest = z.infer<typeof atsRequestSchema>

/* =========================================================
   ATS response schema
========================================================= */

const atsResponseSchema = z.object({
     score: z.number().min(0).max(100),

     analysisType: z.enum(["general", "job_match"]),

     summary: z.string(),

     categories: z.object({
          structure: z.number().min(0).max(100),
          readability: z.number().min(0).max(100),
          keywords: z.number().min(0).max(100),
          skills: z.number().min(0).max(100),
          experience: z.number().min(0).max(100),
          education: z.number().min(0).max(100),
     }),

     matchedRequirements: z.array(z.string()),

     partialMatches: z.array(z.string()),

     missingRequirements: z.array(z.string()),

     recommendations: z.array(
          z.object({
               targetTitle:z.string(),
               targetType: z.enum([ 
                    "profile", 
                    "resume", 
                    "portfolio", 
                    "project", 
                    "resource",
               ]),
               field: z.string(),
               text: z.string(),
               reason: z.string(),
          }),
     ),
});

type ATSResponse = z.infer<typeof atsResponseSchema>;

/* =========================================================
   Configuration
========================================================= */

const provider = process.env.GENAI_PROVIDER ?? "google";

const model = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

/* =========================================================
   Gemini
========================================================= */

async function generateATS({ userPrompt }: { userPrompt: string }) {
     const ai = new GoogleGenAI({});

     const response = await ai.models.generateContent({
          model,

          contents: userPrompt,

          config: {
               systemInstruction: SYSTEM_INSTRUCTION_ATS,

               responseMimeType: "application/json",

               responseSchema: {
                    type: "object",

                    properties: {
                         score: {
                              type: "number",
                              minimum: 0,
                              maximum: 100,
                         },

                         analysisType: {
                              type: "string",
                              enum: ["general", "job_match"],
                         },

                         summary: {
                              type: "string",
                         },

                         categories: {
                              type: "object",

                              properties: {
                                   structure: {
                                        type: "number",
                                        minimum: 0,
                                        maximum: 100,
                                   },

                                   readability: {
                                        type: "number",
                                        minimum: 0,
                                        maximum: 100,
                                   },

                                   keywords: {
                                        type: "number",
                                        minimum: 0,
                                        maximum: 100,
                                   },

                                   skills: {
                                        type: "number",
                                        minimum: 0,
                                        maximum: 100,
                                   },

                                   experience: {
                                        type: "number",
                                        minimum: 0,
                                        maximum: 100,
                                   },

                                   education: {
                                        type: "number",
                                        minimum: 0,
                                        maximum: 100,
                                   },
                              },

                              required: [
                                   "structure",
                                   "readability",
                                   "keywords",
                                   "skills",
                                   "experience",
                                   "education",
                              ],
                         },

                         matchedRequirements: {
                              type: "array",
                              items: {
                                   type: "string",
                              },
                         },

                         partialMatches: {
                              type: "array",
                              items: {
                                   type: "string",
                              },
                         },

                         missingRequirements: {
                              type: "array",
                              items: {
                                   type: "string",
                              },
                         },

                         recommendations: {
                              type: "array",

                              items: {
                                   type: "object",
                                   properties: {
                                        targetTitle: {
                                             type: "string",
                                        },
                                        targetType: {
                                             type: "string",
                                             enum: [
                                                  "profile",
                                                  "resume",
                                                  "portfolio",
                                                  "project",
                                                  "resource",
                                             ],
                                        },

                                        field: {
                                             type: "string",
                                        },

                                        text: {
                                             type: "string",
                                        },

                                        reason: {
                                             type: "string",
                                        },
                                   },

                                   required: ["targetTitle","targetType", "field", "text", "reason"],
                              },
                         },
                    },

                    required: [
                         "score",
                         "analysisType",
                         "summary",
                         "categories",
                         "matchedRequirements",
                         "partialMatches",
                         "missingRequirements",
                         "recommendations",
                    ],
               },
          },
     });

     return response;
}

/* =========================================================
   POST
========================================================= */

export async function POST(req: Request) {
     try {
          /* -----------------------------------------------------
               1. Authentication
          ----------------------------------------------------- */

          const { user, error, status } = await requireKronoUserRole();

          if (error || !user) {
               return NextResponse.json(
                    { error: error ?? "Unauthorized"},
                    { status: status ?? 401 },
               );
          }

          const userId = user.id;

          /* -----------------------------------------------------
               2. Validate request
          ----------------------------------------------------- */

          const body = await req.json();

          const parsed = atsRequestSchema.safeParse(body);

          if (!parsed.success) {
               return NextResponse.json(
                    { error: "Invalid request.", details: parsed.error.flatten(), },
                    { status: 400, },
               );
          }

          const { spaceId, resumeId, input, structuredJobContext, } = parsed.data;

          /* -----------------------------------------------------
               3. Verify Space ownership
          ----------------------------------------------------- */

          const [space] = await db
          .select({ id: spaces.id })
          .from(spaces)
          .where(
               and(
                    eq(spaces.id, spaceId),
                    eq(spaces.user_id, userId),
               ),
          )
          .limit(1);

          if (!space || space.id !== spaceId) {
               return NextResponse.json(
                    { error: "Space not found." },
                    { status: 404 },
               );
          }

          /* -----------------------------------------------------
               4. Verify resume ownership
          ----------------------------------------------------- */

          const [resume] = await db
          .select({ id: documents.id })
          .from(documents)
          .where(
               and(
                    eq(documents.id, resumeId),
                    eq(documents.user_id, userId),
                    eq(documents.space_id, spaceId),
               ),
          )
          .limit(1);

          if (!resume) {
               return NextResponse.json(
                    { error: "Resume not found." },
                    { status: 404 },
               );
          }

          /* -----------------------------------------------------
               5. Determine analysis type
          ----------------------------------------------------- */

          const analysisType = structuredJobContext ? "job_match" : "general";

          /* -----------------------------------------------------
               6. Build AI input
          ----------------------------------------------------- */

          const aiInput = {
               resume: input,
               analysisType,
               ...(structuredJobContext ? { structuredJobContext } : {}),
          };

          /* -----------------------------------------------------
               7. Build user prompt
          ----------------------------------------------------- */

          const userPrompt = USER_PROMPT(analysisType, structuredJobContext, aiInput);

          /* -----------------------------------------------------
               8. Call Gemini
          ----------------------------------------------------- */

          const aiResponse = await generateATS({ userPrompt });

          /* -----------------------------------------------------
               9. Extract response
          ----------------------------------------------------- */

          const text = aiResponse.text;

          if (!text) {
               throw new Error(`${model} returned an empty response.`);
          }

          /* -----------------------------------------------------
               10. Validate AI response
          ----------------------------------------------------- */

          let output: ATSResponse;

          try {
               output = atsResponseSchema.parse(JSON.parse(text));
          } catch (error) {
               console.error(`Invalid ${model} ATS response:`, text);

               return NextResponse.json(
                    { error: "Invalid AI response." },
                    { status: 502 },
               );
          }

          /* -----------------------------------------------------
               11. Validate analysis type
          ----------------------------------------------------- */

          /* On ne laisse pas l'IA décider arbitrairement du mode d'analyse.
          * Le serveur connaît la vérité :
          *
          * structuredJobContext présent => job_match
          * sinon => general
          */

          if (output.analysisType !== analysisType) {
               return NextResponse.json(
                    { error: "AI returned an inconsistent analysis type." },
                    { status: 502 },
               );
          }

          /* -----------------------------------------------------
               12. Usage metadata
          ----------------------------------------------------- */

          const usage = aiResponse.usageMetadata;

          const inputTokens = usage?.promptTokenCount ?? 0;

          const outputTokens = usage?.candidatesTokenCount ?? 0;

          /* -----------------------------------------------------
               13. Save generation
          ----------------------------------------------------- */

          const [generation] = await db
          .insert(aiGenerations)
          .values({
               userId: userId,
               spaceId: spaceId,
               task: "ats",
               targetType: "resume",
               targetId: resumeId,
               input: aiInput,
               output: output,
               provider: provider,
               model: model,
               inputTokens: inputTokens,
               outputTokens: outputTokens,
          })
          .returning({ id: aiGenerations.id });

          /* -----------------------------------------------------
               14. Return
          ----------------------------------------------------- */

          return NextResponse.json(
               {
                    success: true,
                    generationId: generation.id,
                    result: output,
                    usage: {
                         inputTokens,
                         outputTokens,
                    },
               },
               { status: 200 },
          );
     } catch (error) {
          console.error("ATS analysis error:", error);

          return NextResponse.json(
               { error: "Failed to analyze resume." },
               { status: 500 },
          );
     }
}
