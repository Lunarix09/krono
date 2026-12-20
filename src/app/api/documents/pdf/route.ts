import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { createSupabaseClient } from "@/utils/supaBase";
import { requireKronoUserRole } from "@/utils/auths/auth";

export const runtime = "nodejs";


const BUCKET = process.env.SUPABASE_DOCUMENTS_BUCKET || "documents";
const MAX_PDF_SIZE = 5 * 1024 * 1024;
// trente minutes de validité pour le signedUrl
const validityTime = 30 * 60;

export async function POST(request: Request) {
     try {
          const { user, session, metadata, error, status } = await requireKronoUserRole();
              
          if (error || !user || !session) {
               return NextResponse.json(
                    { error: "Utilisateur non authentifié." },
                    { status: 401 }
               );
          }

          const formData = await request.formData();
          const file = formData.get("file");
          const documentId = formData.get("documentId");

          if (!(file instanceof File) || typeof documentId !== "string") {
               return NextResponse.json(
                    { error: "Fichier ou document invalide." },
                    { status: 400 }
               );
          }

          if (file.type !== "application/pdf") {
               return NextResponse.json(
                    { error: "Seuls les fichiers PDF sont autorisés." },
                    { status: 400 }
               );
          }

          if (file.size > MAX_PDF_SIZE) {
               return NextResponse.json(
                    { error: "Le PDF dépasse la taille maximale autorisée." },
                    { status: 413 }
               );
          }

          const [document] = await db
               .select({
                    id: documents.id,
               })
               .from(documents)
               .where(
               and(
                    eq(documents.id, documentId),
                    eq(documents.user_id, user.id),
                    eq(documents.type, "resume")
               )
               )
               .limit(1);

          if (!document) {
               return NextResponse.json(
               { error: "Document introuvable ou accès refusé." },
               { status: 404 }
               );
          }

          const storagePath = `${user.id}/${documentId}/${file.name}`;
          const pdfBytes = Buffer.from(await file.arrayBuffer());
          const supabase = createSupabaseClient();

          const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(storagePath, pdfBytes, {
               contentType: "application/pdf",
               cacheControl: "3600", // cachecontrol en secondes veut dire que le fichier sera mis en cache pendant 1 heure
               upsert: true,
          });

          if (uploadError) {
               throw new Error(uploadError.message);
          }

          await db
          .update(documents)
          .set({
               storage_path: storagePath,
               updated_at: new Date(),
          })
          .where(eq(documents.id, documentId));

          const { data: signedUrlData, error: signedUrlError } =
               await supabase.storage
               .from(BUCKET)
               .createSignedUrl(storagePath, validityTime);

          if (signedUrlError) {
               throw new Error(signedUrlError.message);
          }

          return NextResponse.json({
               storagePath,
               signedUrl: signedUrlData.signedUrl,
          });
     } catch (error) {
          console.error("PDF storage error:", error);

          return NextResponse.json(
               { error: "Impossible de stocker le PDF." },
               { status: 500 }
          );
     }
}