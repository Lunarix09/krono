import { writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'
import { randomUUID } from 'crypto'

// Types MIME autorisés
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
const ALLOWED_DOCUMENT_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation']
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(req: Request) {
     try {
          const body = await req.json();
          const { files, userId } = body;
          
          if (!userId) return Response.json({ error: 'User ID required' }, { status: 400 })
          if (!files || !Array.isArray(files) || files.length === 0) {
               return Response.json({ error: 'No files provided' }, { status: 400 })
          }
          
          if (files.length > 10) {
               return Response.json({ error: 'Maximum 10 files allowed' }, { status: 400 })
          }

          // Créer le répertoire s'il n'existe pas
          const uploadDir = path.join(process.cwd(), 'public/uploads', userId)
          if (!existsSync(uploadDir)) {
               await mkdir(uploadDir, { recursive: true })
          }

          const fileUrls: string[] = [];
          
          for (let i = 0; i < files.length; i++) {
               const file = files[i];
               
               // Valider les données du fichier
               if (!file.name || !file.data || !file.type) {
                    return Response.json({ error: `File ${i} is missing required fields` }, { status: 400 })
               }

               // Valider le type MIME
               const allowedTypes = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_DOCUMENT_TYPES]
               if (!allowedTypes.includes(file.type)) {
                    return Response.json({ error: `File type ${file.type} not allowed` }, { status: 400 })
               }

               // Valider la taille
               const base64Data = file.data.split(',')[1] || file.data
               const buffer = Buffer.from(base64Data, 'base64');
               if (buffer.length > MAX_FILE_SIZE) {
                    return Response.json({ error: `File ${file.name} exceeds 5MB limit` }, { status: 400 })
               }

               // Générer un nom unique pour éviter les collisions
               const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
               const nameOrigin = file.name.split('.')[0]?.toLowerCase() || "";
               const fileId = randomUUID();
               const fileName = `${fileId}௹${nameOrigin}.${ext}`;
               const filePath = path.join(uploadDir, fileName);

               // Sauvegarder le fichier
               await writeFile(filePath, buffer);

               // Générer l'URL publique
               const fileUrl = `/uploads/${userId}/${fileName}`;
               fileUrls.push(fileUrl);
          }

          return Response.json({ 
               success: true, 
               fileUrls: fileUrls
          })
          
     } catch (error) {
          console.error('Upload error:', error);
          const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
          return Response.json({ error: errorMessage }, { status: 500 })
     }
}