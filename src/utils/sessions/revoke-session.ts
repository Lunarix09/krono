"use server";

import { and, eq, isNull } from "drizzle-orm";

import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { requireKronoUserRole } from "../auths/auth";

export async function revokeSession(
     sessionId: string,
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          const [session] = await db
          .update(sessions)
          .set({
               revokedAt: new Date(),
          })
          .where(
               and(
                    eq(sessions.id, sessionId),
                    eq(sessions.userId, user.id),
                    isNull(sessions.revokedAt),
               ),
          )
          .returning({
               id: sessions.id,
          });

          return {data: session.id ?? null}; 

     } catch (error) {
          throw new Error("Erreur lors de la révocation.");
     }
     
}