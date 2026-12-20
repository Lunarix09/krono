import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db";
import { documents, documentSessions } from "@/db/schema";
import { and, eq, gt } from "drizzle-orm";

const SESSION_COOKIE = "krono_document_session";

const MAX_SESSION_SECONDS = 60 * 60; // 1 heure

export async function POST(
     req: Request,
     { params }: { params: Promise<{ documentId: string }>; },
) {
     try {
          const { documentId } = await params;

          const cookieStore = await cookies();

          const cookie = cookieStore.get(SESSION_COOKIE)?.value;

          if (!cookie) {
               return NextResponse.json(
                    { error: "No active session." },
                    { status: 401 },
               );
          }

          const [sessionId] = cookie.split(".");

          if (!sessionId) {
               return NextResponse.json(
                    { error: "Invalid session." }, 
                    { status: 401 }
               );
          }

          const [session] = await db
          .select({
               id: documentSessions.id,
               startedAt: documentSessions.started_at,
               lastSeenAt: documentSessions.last_seen_at,
          })
          .from(documentSessions)
          .where(
               and(
                    eq(documentSessions.id, sessionId),
                    eq(documentSessions.document_id, documentId),
               ),
          )
          .limit(1);

          if (!session) {
               return NextResponse.json(
                    { error: "Session not found." },
                    { status: 404 },
               );
          }

          const now = new Date();

          // Calculer la durée écoulée depuis le dernier "heartbeat"
          const elapsedSeconds = Math.floor(
               (now.getTime() - session.lastSeenAt.getTime()) / 1000,
          );

          // On ne fait jamais confiance à une durée envoyée par le navigateur.
          // Le serveur calcule lui-même la durée.
          
          const additionalSeconds = Math.min( Math.max(elapsedSeconds, 0), 60);

          const totalSeconds = Math.floor(
               (now.getTime() - session.startedAt.getTime()) / 1000,
          );

          const cappedTotal = Math.min(totalSeconds, MAX_SESSION_SECONDS);

          await db
          .update(documentSessions)
          .set({
               last_seen_at: now,
               active_duration_seconds: cappedTotal,
               updated_at: now,
          })
          .where(
               and(
                    eq(documentSessions.id, session.id),
                    eq(documentSessions.document_id, documentId),
               ),
          );

          return NextResponse.json(
               { success: true }
          );
     } catch (error) {          
          console.error("Document heartbeat error:", error);

          return NextResponse.json(
               { error: "Heartbeat failed." }, 
               { status: 500 }
          );
     }
}
