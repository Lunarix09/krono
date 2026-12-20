import { GoogleGenAI } from "@google/genai";
import { StructuredJobContext, structuredJobContextSchema } from "../ai/job-context/schema";
import z from "zod";
import { SYSTEM_PROMPT } from "../ai/job-context/prompt";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

const MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

const SUPPORTED_TYPES = new Set([
  "application/pdf",
  "text/plain",

  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

  "application/msword",

  "image/jpeg",
  "image/png",
  "image/webp",
  "image/bmp",
  "image/tiff",
]);

export type ExtractDocumentResult = z.infer<typeof documentExtractionSchema>;

const documentExtractionSchema = z.object({
  extractedText: z.string(),
  structuredJobContext: structuredJobContextSchema,
});

export async function extractDocument(
  buffer: Buffer,
  mimeType: string,
): Promise<ExtractDocumentResult> {
     const normalizedMimeType = mimeType.toLowerCase().split(";")[0].trim();

     // ---------------------------------------------------------
     // Validation
     // ---------------------------------------------------------

     if (!buffer.length) {
          throw new Error("Empty document");
     }

     if (!SUPPORTED_TYPES.has(normalizedMimeType)) {
          throw new Error(`Unsupported document type: ${normalizedMimeType}`);
     }

     // ---------------------------------------------------------
     // Upload document to Gemini
     // ---------------------------------------------------------

     const bytes = new Uint8Array(buffer.length);
     bytes.set(buffer);

     const blob = new Blob(
          [bytes], 
          {type: normalizedMimeType}
     );
     
     const uploadedFile = await ai.files.upload({
          file: blob,
          config: {
               mimeType: normalizedMimeType,
          },
     });

     if (!uploadedFile.uri) {
          throw new Error("AI did not return a file URI");
     }

     const response = await ai.models.generateContent({
          model: MODEL,
          contents: [
               {
                    fileData: {
                         fileUri: uploadedFile.uri,
                         mimeType: uploadedFile.mimeType ?? normalizedMimeType,
                    },
               },
               {
                    text: SYSTEM_PROMPT,
               },
          ],
          config: {
               responseMimeType: "application/json",
               responseSchema: z.toJSONSchema(
                    documentExtractionSchema
               ),
               temperature: 0,
               maxOutputTokens: 4000,
          },
     });

     // ---------------------------------------------------------
     // Parse Ai response
     // ---------------------------------------------------------

     const raw = response.text?.trim();

     if (!raw) {
          throw new Error("Ai returned an empty response");
     }

     let parsed: unknown;

     try {
          parsed = JSON.parse(raw);
     } catch {
          throw new Error("AI returned invalid JSON");
     }

     // ---------------------------------------------------------
     // Zod validation
     // ---------------------------------------------------------

     const validated = documentExtractionSchema.safeParse(parsed);

     if (!validated.success) {
          console.error("Invalid Ai structured output:", validated.error.flatten() );

          throw new Error("AI returned an invalid document structure");
     }

     return {
          extractedText: validated.data.extractedText,
          structuredJobContext: validated.data.structuredJobContext,
     }
}
