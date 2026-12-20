import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Configuration
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const BUCKET = process.env.NEXT_PUBLIC_SUPABASE_BUCKET || 'uploads';
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // millisecondes

const ALLOWED_EXTENSIONS = new Set([
  "pdf",
  "doc",
  "docx",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
]);

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

export function validateUploadedFile(file: File, ALLOWED_EXTENSIONS:Set<string>, ALLOWED_MIME_TYPES:Set<string>): boolean {
  const fileName = file.name ?? "";
  const extension = fileName.includes(".")
    ? fileName.split(".").pop()?.toLowerCase() ?? ""
    : "";

  const mimeType = (file.type || "").toLowerCase();

  const hasAllowedExtension = ALLOWED_EXTENSIONS.has(extension);
  const hasAllowedMime = ALLOWED_MIME_TYPES.has(mimeType);

  // Certaines balises peuvent avoir un MIME vide ou incomplet.
  // On garde l’extension comme garde-fou.
  if (!hasAllowedExtension && !hasAllowedMime) {
    return false
  }
  return true
}

/**
 * Crée un client Supabase avec configuration robuste
 */
function createSupabaseClient(): SupabaseClient {
  return createClient(SUPABASE_URL, SUPABASE_KEY);
}

function getExtension(filename: string) {
  const lastDot = filename.lastIndexOf(".");

  if (lastDot === -1 || lastDot === filename.length - 1) {
    return "";
  }

  return filename.slice(lastDot).toLowerCase();
  // extension de format .pdf, .docx, etc. incluse dans le nom du fichier
}

/**
 * Upload un fichier vers Supabase avec un nom déterministe :
 * <uuid>௹<fileName>.ext
 * Inclut des retry automatiques en cas d'erreur de connexion
 */
async function uploadFileToSupabase(
  file: File,
  userId: string
): Promise<{ fileName: string; publicUrl: string }> {
  let supabase = createSupabaseClient();
  const documentId = crypto.randomUUID();

  //Vérification de la validité du fichier avant l'upload
  if (!validateUploadedFile(file, ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES)) {
    throw new Error(`Fichier invalide : ${file.name}\nExtensions autorisées : ${Array.from(ALLOWED_EXTENSIONS).join(", ")}`);
  }

  // Extension du fichier
  const ext = getExtension(file.name);
  
  // Nom final du fichier
  const filename = `${userId}/${documentId}௹${file.name.trim().replace(/\s+/g, '_')}${ext}`;

  // Lire les bytes du fichier une seule fois
  const arrayBuffer = await file.arrayBuffer();
  const fileBytes = Buffer.from(arrayBuffer);

  console.log(`⏩ Uploading file to Supabase`);

  let lastError: string | null = null;
  const mimeType = file.type.toLowerCase().split(";")[0].trim();

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      // Upload avec retry
      const { data, error } = await supabase.storage
        .from(BUCKET)
        .upload(
          filename, 
          fileBytes, 
          {
            contentType: mimeType,
            cacheControl: "3600", // permet de mettre en cache le fichier pendant 1 heure
            upsert: false,
          }
        );

      if (error) {
        throw new Error(error.message);
      }

      console.log(`⏩ File uploaded successfully.`);

      // URL publique
      const { data: publicUrlData } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(filename);

      console.log('✅ UPLOAD VIA BYTES SUPABASE\n');

      return {fileName: filename, publicUrl: publicUrlData.publicUrl};

    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      console.warn(
        `⚠️ Upload attempt ${attempt + 1}/${MAX_RETRIES} failed: ${lastError}`
      );

      // Si ce n'est pas la dernière tentative, attendre avant de réessayer
      if (attempt < MAX_RETRIES - 1) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
        
        // Recréer le client en cas de problème de connexion
        try {
          supabase = createSupabaseClient();
        } catch {
          // Ignorer les erreurs lors de la recréation du client
        }
      } else {
        // Dernière tentative échouée
        const errorMsg = `Erreur lors de l'upload vers Supabase après ${MAX_RETRIES} tentatives : ${lastError}`;
        console.error(`❌ ${errorMsg}`);
        throw new Error(errorMsg);
      }
    }
  }

  throw new Error(`Erreur upload Supabase : ${lastError}`);
}

async function deleteFileFromSupabase(fileNamePath: string): Promise<void> {
  const supabase = createSupabaseClient();

  const { error } = await supabase.storage
    .from(BUCKET)
    .remove([
      fileNamePath,
    ]);

  if (error) {
    console.error("Error deleting file from Supabase:", error);
    throw new Error("Failed to delete file from Supabase.", error);
  }
}

export { createSupabaseClient, uploadFileToSupabase, deleteFileFromSupabase };