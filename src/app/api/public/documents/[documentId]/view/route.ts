import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { documents, documentSessions, documentEvents } from "@/db/schema";

const SESSION_COOKIE = "krono_document_session";

const SESSION_DURATION = 60 * 60 * 4; // 4 heures

/* =========================================================
   Generate visitor token
========================================================= */

function generateSessionToken() {
     return crypto.randomBytes(32).toString("hex");
}

/* =========================================================
   Hash visitor token
========================================================= */

export function hashSessionToken(token: string) {
     const secret = process.env.ANALYTICS_SECRET;
     if (!secret) {
          throw new Error("ANALYTICS_SECRET is not configured.");
     }
     // on utilise HMAC pour sécuriser le token avec un secret
     // on retourne le hash en hexadécimal pour le stocker en DB
     return crypto.createHmac("sha256", secret).update(token).digest("hex");
}

/* =========================================================
   POST
========================================================= */

export async function POST(
     req: Request,
     { params }: { params: Promise<{ documentId: string }>; },
) {
     try {
          /* -----------------------------------------------------
               1. Document ID
          ----------------------------------------------------- */

          const { documentId } = await params;

          if (!documentId) {
               return NextResponse.json(
                    { error: "Document ID is required." },
                    { status: 400 },
               );
          }

          /* -----------------------------------------------------
               2. Verify document
          ----------------------------------------------------- */

          const [document] = await db
          .select({ id: documents.id })
          .from(documents)
          .where(
               and(
                    eq(documents.id, documentId),
                    eq(documents.is_published, true),
               ),
          )
          .limit(1);

          if (!document) {
               return NextResponse.json(
                    { error: "Document not found." },
                    { status: 404 },
               );
          }

          /* -----------------------------------------------------
               3. Get cookie
          ----------------------------------------------------- */

          const cookieStore = await cookies();
          const existingCookie = cookieStore.get(SESSION_COOKIE)?.value;

          /* =====================================================
               4. Existing session
          ===================================================== */

          if (existingCookie) {
               const separatorIndex = existingCookie.indexOf(".");

               // Cookie attendu : sessionId.token

               if (separatorIndex > 0) {
                    const sessionId = existingCookie.slice(0, separatorIndex);
                    const token = existingCookie.slice(separatorIndex + 1);

                    if (sessionId && token) {
                         const tokenHashed = hashSessionToken(token);

                         /* -------------------------------------------------
                         Verify session
                         ------------------------------------------------- */

                         const [session] = await db
                         .select({
                              id: documentSessions.id,
                              tokenHashed: documentSessions.token_hashed,
                         })
                         .from(documentSessions)
                         .where(
                              and(
                                   eq(documentSessions.id, sessionId),
                                   eq(documentSessions.document_id, document.id),
                              ),
                         )
                         .limit(1);

                         // Le token du cookie est comparé au hash enregistré en DB.
                         
                         if ( session && crypto.timingSafeEqual(
                              Buffer.from(session.tokenHashed, "hex"),
                              Buffer.from(tokenHashed, "hex"),
                         )) {
                              // Session valide - On ne crée pas une nouvelle view.
                              
                              return NextResponse.json(
                                   { success: true, sessionStarted: false }
                              );
                         }
                    }
               }

               // Cookie invalide ou expiré.
               // On supprime le cookie afin de pouvoir
               // repartir sur une nouvelle session propre.
               
               cookieStore.delete(SESSION_COOKIE);
          }

          /* =====================================================
               5. New session
          ===================================================== */

          const sessionToken = generateSessionToken();
          const tokenHashed = hashSessionToken(sessionToken);

          /* -----------------------------------------------------
               6. Create session
          ----------------------------------------------------- */

          const [session] = await db
          .insert(documentSessions)
          .values({
               document_id: document.id,
               token_hashed: tokenHashed,
          })
          .returning({ id: documentSessions.id });

          if (!session) {
               throw new Error("Unable to create document session.");
          }

          /* -----------------------------------------------------
               7. Register view
          ----------------------------------------------------- */

          await db
          .insert(documentEvents)
          .values({
               document_id: document.id,
               session_id: session.id,
               type: "view",
               token_hashed: tokenHashed,
          });

          /* -----------------------------------------------------
               8. Set cookie
          ----------------------------------------------------- */

          cookieStore.set(
               SESSION_COOKIE,
               `${session.id}.${sessionToken}`,
               {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "lax",
                    path: "/",
                    maxAge: SESSION_DURATION,
               },
          );

          /* -----------------------------------------------------
               9. Response
          ----------------------------------------------------- */

          return NextResponse.json(
               { success: true, sessionStarted: true },
               { status: 201 },
          );
     } catch (error) {
          console.error("Document view error:", error);

          return NextResponse.json(
               { error: "Unable to register view." },
               { status: 500 },
          );
     }
}
