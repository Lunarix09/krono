"use server"

import { db } from '@/db'
import { eq, desc, and } from "drizzle-orm";
import { requireKronoUserRole } from "./auths/auth";
import { engagements } from '@/db/schema';

export type EngagementType =
  | "leadership"
  | "volunteering"
  | "association"
  | "club"
  | "other"
;

export interface EngagementData {
     title: string;
     organization?: string;
     role?: string;
     type: EngagementType;
     startDate?: Date | null;
     endDate?: Date | null;
     isOngoing: boolean;
     description?: string;
     url?: string;
}

// GET ENGAGEMENTS
export async function getEngagementsById(ids?: string[]) {
     const { user, session, error } = await requireKronoUserRole();

     if (error || !user || !session) {
          throw new Error(error ?? "Utilisateur non authentifier");
     }

     try {
          if (!ids) {
               const resp = await db
               .select()
               .from(engagements)
               .where(
                    eq(engagements.userId, user.id)
               )
               .orderBy(desc(engagements.createdAt));

               return { data: resp };
          } else {
               const reps = [];

               for (let i = 0; i < ids.length; i++) {
                    const id = ids[i];

                    const engagement = await db
                    .select()
                    .from(engagements)
                    .where(and(eq(engagements.userId, user.id), eq(engagements.id, id)))
                    .limit(1);

                    if (engagement[0]) {
                         reps.push(engagement[0]);
                    }
               }

               return { data: reps };
          }
     } catch (error) {
          console.error("Error fetching engagements:", error);
          throw new Error("Failed to fetch engagements");
     }
}

// CREATE ENGAGEMENT
export async function createEngagementById(engagement_data: EngagementData) {
     const { user, session, error } = await requireKronoUserRole();

     if (error || !user || !session) {
          throw new Error(error ?? "Utilisateur non authentifier");
     }

     try {
          const newEngagement = await db
          .insert(engagements)
          .values({
          userId: user.id,
          title: engagement_data.title || "Nouvel engagement",
          organization: engagement_data.organization || undefined,
          role: engagement_data.role || undefined,
          type: engagement_data.type || "other",
          startDate: engagement_data.startDate || undefined,
          endDate: engagement_data.endDate || undefined,
          isOngoing: engagement_data.isOngoing ?? false,
          description: engagement_data.description || undefined,
          url: engagement_data.url || undefined,
          })
          .returning();

          return { data: newEngagement[0].id };

     } catch (error) {
          console.error("Error creating engagement:", error);
          throw new Error("Failed to create engagement");
     }
}

// UPDATE ENGAGEMENT
export async function updateEngagementById(
     engagement_id: string,
     engagement_data: EngagementData,
) {
     const { user, session, error } = await requireKronoUserRole();

     if (error || !user || !session) {
          throw new Error(error ?? "Utilisateur non authentifier");
     }

     const [engagement] = await db
     .select()
     .from(engagements)
     .where(
          and(
               eq(engagements.id, engagement_id), 
               eq(engagements.userId, user.id)
          ),
     )
     .limit(1);

     if (!engagement) {
          throw new Error("Accès refusé!\n Cette ressource ne vous appartient pas.");
     }

     try {
          const [updatedEngagement] = await db
          .update(engagements)
          .set({
               title: engagement_data.title || engagement.title,
               organization: engagement_data.organization ?? engagement.organization,
               role: engagement_data.role ?? engagement.role,
               type: engagement_data.type || engagement.type,
               startDate: engagement_data.startDate ?? engagement.startDate,
               endDate: engagement_data.endDate ?? engagement.endDate,
               isOngoing: engagement_data.isOngoing ?? engagement.isOngoing,
               description: engagement_data.description ?? engagement.description,
               url: engagement_data.url ?? engagement.url,
               updatedAt: new Date(),
          })
          .where(
               and(
                    eq(engagements.id, engagement.id), 
                    eq(engagements.userId, user.id)
               ),
          )
          .returning();

          return { data: updatedEngagement.id };

     } catch (error) {
          console.error("Error updating engagement:", error);
          throw new Error("Failed to update engagement");
     }
}

// DELETE ENGAGEMENT
export async function deleteEngagementById(engagement_id: string) {
     const { user, session, error } = await requireKronoUserRole();

     if (error || !user || !session) {
          throw new Error(error ?? "Utilisateur non authentifier");
     }

     try {
          await db
          .delete(engagements)
          .where(
               and(
                    eq(engagements.id, engagement_id), 
                    eq(engagements.userId, user.id)
               ),
          );

          return { success: true };

     } catch (error) {
          console.error("Error deleting engagement:", error);
          throw new Error("Failed to delete engagement");
     }
}
