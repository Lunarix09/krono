import { NextRequest, NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/db";
import { applyDocs, spaces } from "@/db/schema";

import { requireKronoUserRole } from "@/utils/auths/auth";
// import { supabaseAdmin } from "@/lib/supabase/admin";

import { extractDocument } from "@/utils/application-docs/extract-document";
import { deleteFileFromSupabase, uploadFileToSupabase } from "@/utils/supaBase";

// ============================================================
// Configuration
// ============================================================

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_FILES = {
     "application/pdf": [".pdf"],

     "application/vnd.openxmlformats-officedocument.wordprocessingml.document":[".docx"],

     "application/msword": [".doc"],

     "text/plain": [".txt"],

     "image/jpeg": [".jpg", ".jpeg"],

     "image/png": [".png"],

     "image/webp": [".webp"],

     "image/bmp": [".bmp"],

     "image/tiff": [".tif", ".tiff"],
} as const;

// ============================================================
// Helpers
// ============================================================

function getExtension(filename: string) {
     const lastDot = filename.lastIndexOf(".");

     if (lastDot === -1 || lastDot === filename.length - 1) {
          return "";
     }

     return filename.slice(lastDot).toLowerCase();
}


// ============================================================
// POST /api/apply-docs
// ============================================================

export async function POST(
     request: NextRequest
) {
     let uploadedStoragePath: string | null = null;

     try {
          // ========================================================
          // 1. Authentication
          // ========================================================

          const { user, metadata, error, status } = await requireKronoUserRole();
                    
          if (error || !user) {
               return NextResponse.json(
                    {error: error},
                    {status: status}
               );
          }
          
          const formData = await request.formData();

          const spId = formData.get("spId");
          if (!spId || typeof spId !== "string") {
               return NextResponse.json(
                    { error: "spId est requis" },
                    { status: 400 }
               );
          }

          const [space] = await db
          .select({id: spaces.id})
          .from(spaces)
          .where(
               and(
               eq(spaces.user_id, user.id),
               eq(spaces.id, spId)
               )
          )
          .limit(1);

          if(!space) {
               return NextResponse.json(
                    {error: "Space not found."},
                    {status: 404}
               );
          }

          // ========================================================
          // 2. Multipart form data
          // ========================================================


          const file = formData.get("file");

          if (!(file instanceof File)) {
               return NextResponse.json(
                    {error: "A file is required."},
                    {status: 400}
               );
          }

          // ========================================================
          // 3. Validate file size
          // ========================================================

          if (file.size === 0) {
               return NextResponse.json(
                    {error: "The file is empty."},
                    {status: 400}
               );
          }

          if (file.size > MAX_FILE_SIZE) {
               return NextResponse.json(
                    {error: "File size must not exceed 10 MB."},
                    {status: 413}
               );
          }

          // ========================================================
          // 4. Validate MIME type
          // ========================================================

          const mimeType = file.type.toLowerCase().split(";")[0].trim();

          const allowedExtensions = ALLOWED_FILES[mimeType as keyof typeof ALLOWED_FILES]; 
          // renvoies undefined si le type MIME n'est pas dans ALLOWED_FILES, 
          // sinon renvoie le tableau d'extensions autorisées pour ce type MIME

          if (!allowedExtensions) {
               return NextResponse.json(
                    {error: "Unsupported file type."},
                    {status: 415}
               );
          }

          // ========================================================
          // 5. Validate extension
          // ========================================================

          const originalName = file.name.trim();

          const extension = getExtension(originalName);

          if (!allowedExtensions.includes(extension as never)) {
               return NextResponse.json(
                    {error: "File extension does not match its MIME type."},
                    {status: 415}
               );
          }

          // ========================================================
          // 6. Convert File → Buffer
          // ========================================================

          const arrayBuffer = await file.arrayBuffer();

          const buffer = Buffer.from(arrayBuffer);

          // Double-check size after conversion.
          if (buffer.length === 0 || buffer.length > MAX_FILE_SIZE) {
               return NextResponse.json(
                    {error:"Invalid file size."},
                    {status: 413},
               );
          }

          // ========================================================
          // 7. Extract text
          // ========================================================

          let extraction;

          try {
               extraction = await extractDocument(buffer, mimeType);
          } catch (error) {      
               console.error("Document extraction failed:", error);

               return NextResponse.json(
                    {error: "Unable to extract and analyze the document."},
                    {status: 422}
               );
          }

          // ========================================================
          // 8. Validate extracted text
          // ========================================================

          const extractedText = extraction.extractedText.trim();
          const structuredJobContext = extraction.structuredJobContext;

          if (!extractedText) {
               return NextResponse.json(
                    {error: "No readable text was found in the document."},
                    {status: 422}
               );
          }

          // ========================================================
          // 9. Generate safe Storage path
          // ========================================================

          // const documentId = crypto.randomUUID();

          // const storagePath = `${user.id}/${documentId}௹${originalName}${extension}`; 
          // extension de format .pdf, .docx, etc. incluse dans le nom du fichier

          // ========================================================
          // 10. Upload to Supabase Storage
          // ========================================================

          // const { error: uploadError } = await supabaseAdmin.storage
          //   .from(STORAGE_BUCKET)
          //   .upload(
          //     storagePath,
          //     buffer,
          //     {
          //       contentType: mimeType,
          //       cacheControl: "3600",
          //       upsert: false,
          //     },
          //   );

          // if (uploadError) {
          //   console.error(
          //     "Supabase Storage upload failed:",
          //     uploadError,
          //   );

          //   return NextResponse.json(
          //     {error: "Unable to upload document."},
          //     {status: 500},
          //   );
          // }

          let fileUploadResult: { fileName: string; publicUrl: string };
          try {
               fileUploadResult = await uploadFileToSupabase(file, user.id);
          } catch (error) {
               console.error("Supabase Storage upload failed\n", error);

               return NextResponse.json(
                    {error: "Unable to upload document.", details: error instanceof Error ? error.message : String(error)},
                    {status: 500},
               );
          }

          uploadedStoragePath = fileUploadResult.fileName;

          // ========================================================
          // 11. Get Storage URL
          // ========================================================

          // const {
          //   data: publicUrlData,
          // } =
          //   supabaseAdmin.storage
          //     .from(STORAGE_BUCKET)
          //     .getPublicUrl(
          //       storagePath,
          //     );

          const fileUrl = fileUploadResult.publicUrl;

          // ========================================================
          // 12. Insert apply_doc
          // ========================================================

          const [applyDoc] = await db
               .insert(applyDocs)
               .values({
                    userId: user.id,
                    spaceId: space.id,
                    fileUrl: fileUrl,
                    extractedText: extractedText,
                    structuredJobContext: structuredJobContext
               })
               .returning({
                    id: applyDocs.id,
                    userId: applyDocs.userId,
                    fileUrl: applyDocs.fileUrl,
                    extractedText: applyDocs.extractedText,
                    structuredJobContext: applyDocs.structuredJobContext,
                    createdAt: applyDocs.createdAt
               });

          // ========================================================
          // 13. Response
          // ========================================================

          return NextResponse.json(
               {
                    success: true,
                    applyDoc: {
                         id: applyDoc.id,
                         fileUrl: applyDoc.fileUrl,
                         extractedText: applyDoc.extractedText,
                         structuredJobContext: applyDoc.structuredJobContext,
                         createdAt: applyDoc.createdAt,
                    },
               },
               { status: 201 },
          );

     } catch (error) {
          console.error("POST /api/apply-docs failed:", error);

          // ========================================================
          // Suppression du fichier uploadé en cas d'erreur
          // ========================================================

          if (uploadedStoragePath) {
               // const { error: cleanupError } = await supabaseAdmin.storage
               //   .from(STORAGE_BUCKET)
               //   .remove([
               //     uploadedStoragePath,
               //   ]);

               // if (cleanupError) {
               //   console.error("Storage cleanup failed:", cleanupError);
               // }
               
               try {
                    await deleteFileFromSupabase(uploadedStoragePath);
               } catch (error) {
                    console.error("Storage cleanup failed:", error)
               }
          }

          return NextResponse.json(
               { error: "Internal server error." },
               { status: 500 }
          );
     }
}
