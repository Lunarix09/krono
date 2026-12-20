"use server";

import { and, eq, isNull, ne } from "drizzle-orm";

import { db } from "@/db";
import { sessions } from "@/db/schema";
import { requireKronoUserRole } from "../auths/auth";

export async function revokeOthersSessions() {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          await db
          .update(sessions)
          .set({
               revokedAt: new Date(),
          })
          .where(
               and(
                    eq(sessions.userId, user.id),
                    ne(sessions.id, session.id),
                    isNull(sessions.revokedAt),
               ),
          );
     
          return true;
          
     } catch (error) {
          throw new Error("Erreur lors de la révocation.");
     }
}