"use server";

import crypto from "node:crypto";
import { db } from "@/db";
import { sessions } from "@/db/schema";
import { and, eq, isNull } from "drizzle-orm";

interface CreateSessionParams {
     userId: string;
     expiresAt: Date;
     ipAddress?: string | null;
     userAgent?: string | null;
     deviceType?: string | null;
     browser?: string | null;
     os?: string | null;
     country?: string | null;
     city?: string | null;
}

export async function revokeExistingDeviceSessions(
     userId: string,
     deviceType: string | null,
     browser: string | null,
     os: string | null,
) {
     await db
     .update(sessions)
     .set({
          revokedAt: new Date(),
     })
     .where(
          and(
               eq(sessions.userId, userId),
               isNull(sessions.revokedAt),

               deviceType
               ? eq(sessions.deviceType, deviceType)
               : isNull(sessions.deviceType),

               browser
               ? eq(sessions.browser, browser)
               : isNull(sessions.browser),

               os
               ? eq(sessions.os, os)
               : isNull(sessions.os),
          ),
     );
}

export async function createSession({
     userId,
     expiresAt,
     ipAddress = null,
     userAgent = null,
     deviceType = null,
     browser = null,
     os = null,
     country = null,
     city = null,
}: CreateSessionParams) {
     await revokeExistingDeviceSessions(
          userId,
          deviceType,
          browser,
          os,
     );

     const [newSession] = await db
     .insert(sessions)
     .values({
          // id: sessionId,
          userId: userId,
          expiresAt: expiresAt,
          ipAddress: ipAddress,
          userAgent: userAgent,
          deviceType: deviceType,
          browser: browser,
          os: os,
          country: country,
          city: city,
          createdAt: new Date(),
          lastActiveAt: new Date(),
          revokedAt: null,
     })
     .returning({id: sessions.id});

     if (!newSession) {
          throw new Error("SESSION_CREATION_FAILED");
     }

     return {data: newSession.id};
}