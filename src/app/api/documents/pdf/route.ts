import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { documents, resumePdfs } from "@/db/schema";
import { requireKronoUserRole } from "@/utils/auths/auth";

export const runtime = "nodejs";

const MAX_PDF_SIZE = 10 * 1024 * 1024;

export async function POST(request: Request) {
     try {
          const { user, session, error, status } = await requireKronoUserRole();

          if (error || !user || !session) {
               return NextResponse.json(
                    { error: "Utilisateur non authentifié." },
                    { status: status && status !== 200 ? status : 401 },
               );
          }

          const formData = await request.formData();
          const file = formData.get("file");
          const documentId = formData.get("documentId");
          const pageCountRaw = formData.get("pageCount");

          if (!(file instanceof File) || typeof documentId !== "string" || !documentId) {
               return NextResponse.json(
                    { error: "Fichier ou document invalide." },
                    { status: 400 },
               );
          }

          if (file.type !== "application/pdf") {
               return NextResponse.json(
                    { error: "Seuls les fichiers PDF sont autorisés." },
                    { status: 400 },
               );
          }

          if (file.size > MAX_PDF_SIZE) {
               return NextResponse.json(
                    { error: "Le PDF dépasse la taille maximale autorisée." },
                    { status: 413 },
               );
          }

          const [document] = await db
               .select({ id: documents.id })
               .from(documents)
               .where(
                    and(
                         eq(documents.id, documentId),
                         eq(documents.user_id, user.id),
                         eq(documents.type, "resume"),
                    ),
               )
               .limit(1);

          if (!document) {
               return NextResponse.json(
                    { error: "Document introuvable ou accès refusé." },
                    { status: 404 },
               );
          }

          const bytes = Buffer.from(await file.arrayBuffer());
          if (bytes.length === 0) {
               return NextResponse.json({ error: "Le PDF est vide." }, { status: 400 });
          }

          const parsedPageCount = Number.parseInt(String(pageCountRaw ?? "1"), 10);
          const pageCount = Number.isFinite(parsedPageCount) && parsedPageCount > 0 ? parsedPageCount : 1;
          const fileName = (file.name || "cv.pdf").replace(/[^\w.\-() ]+/g, "_");

          const [existing] = await db
               .select({ token: resumePdfs.token })
               .from(resumePdfs)
               .where(eq(resumePdfs.documentId, documentId))
               .limit(1);

          const token = existing?.token ?? crypto.randomBytes(24).toString("hex");

          await db
               .insert(resumePdfs)
               .values({
                    documentId,
                    userId: user.id,
                    token,
                    fileName,
                    pageCount,
                    sizeBytes: bytes.length,
                    content: bytes,
               })
               .onConflictDoUpdate({
                    target: resumePdfs.documentId,
                    set: {
                         fileName,
                         pageCount,
                         sizeBytes: bytes.length,
                         content: bytes,
                         updatedAt: new Date(),
                    },
               });

          const url = `/cv/${token}`;

          await db
               .update(documents)
               .set({ storage_path: url, updated_at: new Date() })
               .where(eq(documents.id, documentId));

          return NextResponse.json({
               success: true,
               url,
               token,
               fileName,
               pageCount,
          });
     } catch (error) {
          console.error("PDF storage error:", error);
          return NextResponse.json(
               { error: "Impossible de stocker le PDF." },
               { status: 500 },
          );
     }
}

export async function GET(request: NextRequest) {
     try {
          const { user, session, error, status } = await requireKronoUserRole();

          if (error || !user || !session) {
               return NextResponse.json(
                    { error: "Utilisateur non authentifié." },
                    { status: status && status !== 200 ? status : 401 },
               );
          }

          const documentId = request.nextUrl.searchParams.get("documentId");
          if (!documentId) {
               return NextResponse.json({ error: "Document invalide." }, { status: 400 });
          }

          const [row] = await db
               .select({
                    token: resumePdfs.token,
                    fileName: resumePdfs.fileName,
                    pageCount: resumePdfs.pageCount,
                    viewsCount: resumePdfs.viewsCount,
                    updatedAt: resumePdfs.updatedAt,
               })
               .from(resumePdfs)
               .innerJoin(documents, eq(documents.id, resumePdfs.documentId))
               .where(
                    and(
                         eq(resumePdfs.documentId, documentId),
                         eq(documents.user_id, user.id),
                    ),
               )
               .limit(1);

          if (!row) {
               return NextResponse.json({ error: "Aucun PDF pour ce CV." }, { status: 404 });
          }

          return NextResponse.json({
               url: `/cv/${row.token}`,
               token: row.token,
               fileName: row.fileName,
               pageCount: row.pageCount,
               viewsCount: row.viewsCount,
               updatedAt: row.updatedAt,
          });
     } catch (error) {
          console.error("PDF fetch error:", error);
          return NextResponse.json({ error: "Impossible de récupérer le PDF." }, { status: 500 });
     }
}
