"use server";

import { and, desc, eq, gt, isNull } from "drizzle-orm";

import { authOptions } from "@/auth";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { requireKronoUserRole } from "../auths/auth";

export async function getAllSessions() {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     try {               
          const now = new Date();

          const userSessions = await db
          .select({
               id: sessions.id,
               deviceType: sessions.deviceType,
               browser: sessions.browser,
               os: sessions.os,
               country: sessions.country,
               city: sessions.city,
               createdAt: sessions.createdAt,
               lastActiveAt: sessions.lastActiveAt,
               expiresAt: sessions.expiresAt,
          })
          .from(sessions)
          .where(
               and (
                    eq(sessions.userId, user.id),
                    isNull(sessions.revokedAt),
               )
          )
          .orderBy(desc(sessions.lastActiveAt));
          console.log("userSessions:\n", userSessions)

          return {data: userSessions ?? null};

     } catch (error) {
          throw new Error ("Erreur de récupération de(s) session(s)")
     }

}