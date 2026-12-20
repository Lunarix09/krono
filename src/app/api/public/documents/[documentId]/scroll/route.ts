import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db";
import { documentSessions, documentEvents } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { hashSessionToken } from "../view/route";

const scrollSchema = z.object({
  threshold: z.union([
    z.literal(25),
    z.literal(50),
    z.literal(75),
    z.literal(100),
  ]),
});

const SESSION_COOKIE = "krono_document_session";

const eventMap = {
  25: "scroll_25",
  50: "scroll_50",
  75: "scroll_75",
  100: "scroll_100",
} as const;

export async function POST(
     req: Request,
     { params, }: { params: Promise<{ documentId: string }>; },
) {
     try {
          const { documentId } = await params;

          const body = await req.json();

          const parsed = scrollSchema.safeParse(body);

          if (!parsed.success) {
               return NextResponse.json(
                    { error: "Invalid scroll threshold." },
                    { status: 400 },
               );
          }

          const cookieStore = await cookies();

          const cookie = cookieStore.get(SESSION_COOKIE)?.value;

          if (!cookie) {
               return NextResponse.json(
                    { error: "No active session." },
                    { status: 401 },
               );
          }

          const [sessionId, token] = cookie.split(".");
          const cookieTokenHashed = hashSessionToken(token);

          if (!sessionId) {
               return NextResponse.json({ error: "Invalid session." }, { status: 401 });
          }

          const [session] = await db
          .select({ 
               id: documentSessions.id,
               token_hashed: documentSessions.token_hashed })
          .from(documentSessions)
          .where(
               and(
                    eq(documentSessions.id, sessionId),
                    eq(documentSessions.document_id, documentId),
                    eq(documentSessions.token_hashed, cookieTokenHashed),
               ),
          )
          .limit(1);

          if (!session) {
               return NextResponse.json(
                    { error: "Session not found." },
                    { status: 404 },
               );
          }

          const eventType = eventMap[parsed.data.threshold];

          /*
               * Grâce à la contrainte UNIQUE
               * (documentId, sessionId, eventType),
               * un même seuil ne peut être enregistré
               * plusieurs fois.
               */
          await db
          .insert(documentEvents)
          .values({
               document_id: documentId,
               session_id: session.id,
               type: eventType,
               token_hashed: session.token_hashed,
          })
          .onConflictDoNothing();

          return NextResponse.json(
               { success: true }
          );
     } catch (error) {
          console.error("Document scroll error:", error);

          return NextResponse.json(
               { error: "Unable to register scroll." },
               { status: 500 },
          );
     }
}
