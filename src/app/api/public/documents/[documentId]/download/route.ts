import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db";
import { documents, documentSessions, documentEvents } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { hashSessionToken } from "../view/route";
import { createClient } from "@supabase/supabase-js";

const SESSION_COOKIE = "krono_document_session";
// Clé service_role : uniquement côté serveur, JAMAIS exposée au client.
// Elle permet de générer des liens signés même si RLS bloquerait un accès direct.
const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
// 15 minutes de validité pour le signedUrl
const validityTime = 15 * 60;

export async function GET(
     req: Request,
     { params, }: { params: Promise<{ documentId: string; }>; },
) {
     try {
          const { documentId } = await params;

          const [document] = await db
               .select({
                    id: documents.id,
               })
               .from(documents)
               .where(
                    and(
                         eq(documents.id, documentId), 
                         eq(documents.is_published, true)
                    )
               )
               .limit(1);

          if (!document) {
               return NextResponse.json(
                    { error: "Document not found." },
                    { status: 404 },
               );
          }

          const cookieStore = await cookies();

          const cookie = cookieStore.get(SESSION_COOKIE)?.value;

          if (cookie) {
               const [sessionId, token] = cookie.split(".");
               const cookieTokenHashed = hashSessionToken(token);

               if (sessionId) {
                    const [session] = await db
                    .select({
                         id: documentSessions.id,
                         token_hashed: documentSessions.token_hashed
                    })
                    .from(documentSessions)
                    .where(
                         and(
                              eq(documentSessions.id, sessionId),
                              eq(documentSessions.document_id, documentId),
                              eq(documentSessions.token_hashed, cookieTokenHashed)
                         ),
                    )
                    .limit(1);

                    if (session) {
                         await db
                         .insert(documentEvents)
                         .values({
                              document_id: documentId,
                              session_id: session.id,
                              type: "download",
                              token_hashed: session.token_hashed,
                         });
                    }
               }
          }

          // 1. Vérifie que ce document existe ET est bien marqué public
          const { data: doc, error } = await supabaseAdmin
          .from("documents")
          .select("file_path, is_public, title")
          .eq("id", documentId)
          .single();
          
          if (error || !doc || !doc.is_public) {
               return NextResponse.json({ error: "Document introuvable ou privé" }, { status: 404 });
          }
          
          // 2. Génère un lien signé temporaire (5 minutes) — le bucket reste privé
          const { data: signed, error: signError } = await supabaseAdmin.storage
          .from("user-files")
          .createSignedUrl(doc.file_path, validityTime, {
               download: doc.title ? `${doc.title}.pdf` : true,
          });
          
          if (signError || !signed) {
               return NextResponse.json({ error: "Impossible de générer le lien" }, { status: 500 });
          }
          
          // 3. Redirige vers le lien signé (déclenche le téléchargement)
          return NextResponse.redirect(signed.signedUrl);

     } catch (error) {
          console.error("Document download error:", error);

          return NextResponse.json(
               { error: "Download failed." }, 
               { status: 500 }
          );
     }
}
