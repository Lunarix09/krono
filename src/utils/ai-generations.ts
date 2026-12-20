"use server";

import { db } from "@/db";
import { aiGenerations, spaces, aiConversations, agreementStatusEnum } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { requireKronoUserRole } from "./auths/auth";

export interface AiGenerationData {
  space_id: string;
  conversation_id?: string;
  task: string;
  target_title?: string;
  target_type?: string;
  target_id?: string;
  input: Record<string, any>;
  output: Record<string, any>;
  model: string;
  provider: string;
  input_tokens?: number;
  output_tokens?: number;
  applied?:boolean
}

export async function getAiGenerationsById(space_id:string, id?:string) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     const [space] = await db
          .select({ id: spaces.id })
          .from(spaces)
          .where(
               and(
                    eq(spaces.id, space_id), 
                    eq(spaces.user_id, user.id)
               )
          )
          .limit(1);

     if (!space) {
          throw new Error("Accès refusé !\nCet espace ne vous appartient pas.");
     }

  if (id) {
     const [ag] = await db
     .select({id: aiGenerations.id})
     .from(aiGenerations)
     .where(
          and(
               eq(aiGenerations.id, id),
               eq(aiGenerations.userId, user.id)
          )
     );

     if (!ag.id) {
         throw new Error("Ressource introuvable!") 
     }
  }

  try {
    const result = await db
     .select()
     .from(aiGenerations)
     .where(
          !id
          ? and(
               eq(aiGenerations.userId, user.id),
               eq(aiGenerations.spaceId, space.id)
          )
          : and (
               eq(aiGenerations.id, id),
               eq(aiGenerations.userId, user.id),
               eq(aiGenerations.spaceId, space.id)
          )
     )
     .orderBy(desc(aiGenerations.createdAt));

    return { data: result };
  } catch (error) {
    console.error("Error fetching AI generations:", error);

    throw new Error("Failed to fetch AI generations");
  }
}

export async function createAiGeneration(data: AiGenerationData) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     if (data.space_id) {
          const [space] = await db
               .select({id: spaces.id})
               .from(spaces)
               .where(and(eq(spaces.id, data.space_id), eq(spaces.user_id, user.id)))
               .limit(1);

          if (!space) {
               throw new Error("Accès refusé !\nCet espace ne vous appartient pas.");
          }
     }

     if (data.conversation_id) {
          const [conversation] = await db
          .select({id: aiConversations.id})
          .from(aiConversations)
          .where(
               and(
                    eq(aiConversations.id, data.conversation_id),
                    eq(aiConversations.userId, user.id),
               )
          )
          .limit(1);

          if (!conversation) {
               throw new Error("Conversation IA introuvable.");
          }
     }

     try {
          const suggestions = Array.isArray(data.output?.suggestions) ? data.output.suggestions : [];

          const meta_out = suggestions.map(
               (s) => ({...s, ["applied"]:false})
          );

          const [result] = await db
               .insert(aiGenerations)
               .values({
                    userId: user.id,
                    spaceId: data.space_id,
                    conversationId: data.conversation_id,
                    task: data.task,
                    targetTitle: data.target_title || undefined,
                    targetType: data.target_type || undefined,
                    targetId: data.target_id || undefined,
                    input: data.input,
                    output: {suggestions: meta_out},
                    model: data.model,
                    provider: data.provider,
                    inputTokens: data.input_tokens,
                    outputTokens: data.output_tokens,
               })
               .returning();

          return { data: result.id };
     } catch (error) {
          console.error("Error creating AI generation:", error);

          throw new Error("Failed to create AI generation");
     }
}

export async function updateAiGenerationById(
     id: string, 
     data: {
          space_id: string;
          conversation_id?: string;
          meta_data?:Record<string, number | boolean>
     }
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     const [space] = await db
     .select({id: spaces.id})
     .from(spaces)
     .where(
          and(
               eq(spaces.id, data.space_id), 
               eq(spaces.user_id, user.id)
          )
     )
     .limit(1);

     if (!space) {
          throw new Error("Accès refusé !\nCet espace ne vous appartient pas.");
     }

     if (data.conversation_id) {
          const [conversation] = await db
          .select({id: aiConversations.id})
          .from(aiConversations)
          .where(
               and(
                    eq(aiConversations.id, data.conversation_id),
                    eq(aiConversations.userId, user.id),
               )
          )
          .limit(1);

          if (!conversation) {
               throw new Error("Conversation IA introuvable.");
          }
     }
     
     const [aigen] = await db
     .select({
          id: aiGenerations.id,
          output: aiGenerations.output
     })
     .from(aiGenerations)
     .where(
          and(
               eq(aiGenerations.id, id), 
               eq(aiGenerations.spaceId, space.id), 
               eq(aiGenerations.userId, user.id)
          )
     )
     .limit(1);

     if (!aigen) {
          throw new Error("Ressource IA non trouvé!");
     }
     
     const suggs = Array.isArray(aigen.output.suggestions) ? aigen.output.suggestions : [];

     const idx = data.meta_data?.idx;
     const applied = data.meta_data?.applied ?? false;
     if (typeof idx !== "number" || idx < 0 || idx >= suggs.length) {
          throw new Error("Index de suggestion invalide.");
     }

     const newSuggs = suggs.map((s, i)=> i === idx ? {...s, ["applied"]:applied || false} : s);

     try {
          const [result] = await db
          .update(aiGenerations)
          .set({
               output: {...aigen.output, ["suggestions"]:newSuggs},
          })
          .where(
               and(
                    eq(aiGenerations.id, aigen.id),
                    eq(aiGenerations.spaceId, space.id),
                    eq(aiGenerations.userId, user.id)
               )
          )
          .returning({ id: aiGenerations.id });

          return { data: result.id };
     } catch (error) {
          console.error("Error updating AI generation:", error);

          throw new Error("Failed to update AI generation");
     }
}
