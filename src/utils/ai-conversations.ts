"use server";

import { db } from "@/db";
import { aiConversations, spaces } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { requireKronoUserRole } from "./auths/auth";

export interface AiConversationData {
  space_id: string;
  content?: string;
}

export async function getAiConversationsById(space_id:string, id?: string, ) {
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
          const [ac] = await db
          .select({id: aiConversations.id})
          .from(aiConversations)
          .where(
               and(
                    eq(aiConversations.id, id),
                    eq(aiConversations.userId, user.id)
               )
          );
          if (!ac.id) {
               throw new Error("Ressource introuvable!") 
          }
     }

     try {
          const result = await db
               .select({
                    id: aiConversations.id,
                    user_id: aiConversations.userId,
                    space_id: aiConversations.spaceId,
                    content: aiConversations.content,
                    created_at: aiConversations.createdAt,
                    updated_at: aiConversations.updatedAt,
               })
               .from(aiConversations)
               .where(
                    !id
                    ? and(
                         eq(aiConversations.userId, user.id),
                         eq(aiConversations.spaceId, space.id)
                    )
                    : and (
                         eq(aiConversations.id, id),
                         eq(aiConversations.userId, user.id),
                         eq(aiConversations.spaceId, space.id)
                    )
               )
               .orderBy(desc(aiConversations.createdAt));

          return { data: result };

     } catch (error) {
          console.error("Error fetching AI conversations:", error);

          throw new Error("Failed to fetch AI conversations");
     }
}

export async function createAiConversation(data: AiConversationData) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
       
     if (error || !user || !session) {
          throw new Error(error);
     }

     if (data.space_id) {
          const [space] = await db
               .select({ id: spaces.id })
               .from(spaces)
               .where(and(eq(spaces.id, data.space_id), eq(spaces.user_id, user.id)))
               .limit(1);

          if (!space) {
               throw new Error("Accès refusé !\nCet espace ne vous appartient pas.");
          }
     }

     try {
          const [result] = await db
               .insert(aiConversations)
               .values({
                    userId: user.id,
                    spaceId: data.space_id,
                    content: data.content,
               })
               .returning();

          return { data: result.id };
     } catch (error) {
          console.error("Error creating AI conversation:", error);

          throw new Error("Failed to create AI conversation");
     }
}

export async function deleteAiConversationById(id: string) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     const [conversation] = await db
     .select({
          id: aiConversations.id,
     })
     .from(aiConversations)
     .where(
          and(
               eq(aiConversations.id, id),
               eq(aiConversations.userId, user.id)
          ),
     )
     .limit(1);

     if (!conversation) {
          throw new Error("Accès refusé !");
     }

     try {
          await db
               .delete(aiConversations)
               .where(
               and(
                    eq(aiConversations.id, conversation.id), 
                    eq(aiConversations.userId, user.id)),
               );

          return { success: true };
     } catch (error) {
          console.error("Error deleting AI conversation:", error);

          throw new Error("Failed to delete AI conversation");
     }
}
