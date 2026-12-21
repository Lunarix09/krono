import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { resumePdfViews, resumePdfs } from "@/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function cleanIp(raw: string | null) {
     if (!raw) return null;
     const ip = raw.split(",")[0]?.trim().replace(/^::ffff:/, "");
     if (!ip) return null;
     const isIpv4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(ip);
     const isIpv6 = /^[0-9a-fA-F:]+$/.test(ip) && ip.includes(":");
     return isIpv4 || isIpv6 ? ip : null;
}

/* Lien public envoyé aux recruteurs : renvoie le PDF du CV.
   Chaque consultation est enregistrée dans resume_pdf_views. */
export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
     const { token } = await params;

     if (!token) {
          return new Response("Lien invalide.", { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8" } });
     }

     try {
          const [pdf] = await db
               .select({
                    id: resumePdfs.id,
                    fileName: resumePdfs.fileName,
                    content: resumePdfs.content,
               })
               .from(resumePdfs)
               .where(eq(resumePdfs.token, token))
               .limit(1);

          if (!pdf) {
               return new Response("CV introuvable.", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
          }

          // Tracker la consultation (chaque ouverture du lien).
          try {
               await db.insert(resumePdfViews).values({
                    pdfId: pdf.id,
                    ipAddress: cleanIp(request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip")),
                    userAgent: request.headers.get("user-agent"),
                    referer: request.headers.get("referer"),
               });
               await db
                    .update(resumePdfs)
                    .set({ viewsCount: sql`${resumePdfs.viewsCount} + 1` })
                    .where(eq(resumePdfs.id, pdf.id));
          } catch (trackError) {
               console.error("Resume PDF tracking error:", trackError);
          }

          const bytes = Buffer.isBuffer(pdf.content) ? pdf.content : Buffer.from(pdf.content as unknown as Uint8Array);
          const download = new URL(request.url).searchParams.get("download") === "1";
          const safeName = pdf.fileName.replace(/["\r\n]/g, "_");

          return new Response(new Uint8Array(bytes), {
               status: 200,
               headers: {
                    "Content-Type": "application/pdf",
                    "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(safeName)}`,
                    "Content-Length": String(bytes.length),
                    "Cache-Control": "no-store, no-cache, must-revalidate",
                    "X-Content-Type-Options": "nosniff",
               },
          });
     } catch (error) {
          console.error("Public resume PDF error:", error);
          return new Response("Erreur interne.", { status: 500, headers: { "Content-Type": "text/plain; charset=utf-8" } });
     }
}
