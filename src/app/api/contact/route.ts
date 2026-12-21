import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { z } from "zod";
import { CONTACT_EMAIL, CONTACT_SUBJECTS } from "@/content/legal";
import { getAuthenticatedUser } from "@/utils/auths/auth";
import { eq } from "drizzle-orm";

const contactSchema = z.object({
     name: z.string().trim().min(2, "Entrez votre nom.").max(100),
     email: z.string().trim().email("Entrez une adresse email valide.").max(254),
     subject: z.enum(CONTACT_SUBJECTS as [string, ...string[]]),
     message: z.string().trim().min(10, "Votre message doit contenir au moins 10 caractères.").max(5000),
     // Champ piège anti-spam : rempli uniquement par les robots.
     website: z.string().max(200).optional(),
});

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const rateLimitStore = new Map<string, number[]>();

function isRateLimited(ip: string) {
     const now = Date.now();
     const recent = (rateLimitStore.get(ip) ?? []).filter((time) => now - time < RATE_LIMIT_WINDOW_MS);
     recent.push(now);
     rateLimitStore.set(ip, recent);
     return recent.length > RATE_LIMIT_MAX;
}

function cleanIp(raw: string | null) {
     if (!raw) return null;
     const ip = raw.split(",")[0]?.trim().replace(/^::ffff:/, "");
     if (!ip) return null;
     return /^\d{1,3}(\.\d{1,3}){3}$/.test(ip) || (/^[0-9a-fA-F:]+$/.test(ip) && ip.includes(":")) ? ip : null;
}

function escapeHtml(value: string) {
     return value
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#039;")
          .replace(/\n/g, "<br/>");
}

async function sendEmail(payload: { to: string; subject: string; html: string; replyTo?: string }) {
     const apiKey = process.env.RESEND_API_KEY;
     if (!apiKey) {
          console.warn("RESEND_API_KEY manquant : email non envoyé, message conservé en base.");
          return false;
     }

     try {
          const res = await fetch("https://api.resend.com/emails", {
               method: "POST",
               headers: {
                    Authorization: `Bearer ${apiKey}`,
                    "Content-Type": "application/json",
               },
               body: JSON.stringify({
                    from: process.env.CONTACT_FROM_EMAIL || "Kröno <onboarding@resend.dev>",
                    to: [payload.to],
                    subject: payload.subject,
                    html: payload.html,
                    ...(payload.replyTo ? { reply_to: payload.replyTo } : {}),
               }),
          });

          if (!res.ok) {
               console.error("Resend error:", res.status, await res.text().catch(() => ""));
               return false;
          }
          return true;
     } catch (error) {
          console.error("Resend request failed:", error);
          return false;
     }
}

export async function POST(request: NextRequest) {
     try {
          const ip = cleanIp(request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip"));
          if (ip && isRateLimited(ip)) {
               return NextResponse.json(
                    { error: "Trop de messages envoyés. Réessayez dans quelques minutes." },
                    { status: 429 },
               );
          }

          const body = await request.json();
          const parsed = contactSchema.safeParse(body);
          if (!parsed.success) {
               return NextResponse.json(
                    { error: parsed.error.issues[0]?.message || "Données invalides." },
                    { status: 400 },
               );
          }

          const data = parsed.data;

          // Piège anti-spam : on répond comme si tout allait bien, sans rien enregistrer.
          if (data.website) {
               return NextResponse.json({ success: true });
          }

          let userId: string | null = null;
          try {
               const auth = await getAuthenticatedUser();
               userId = auth.user?.id ?? null;
          } catch {
               userId = null;
          }

          const [saved] = await db
               .insert(contactMessages)
               .values({
                    name: data.name,
                    email: data.email,
                    subject: data.subject,
                    message: data.message,
                    userId,
                    ipAddress: ip,
                    userAgent: request.headers.get("user-agent"),
               })
               .returning({ id: contactMessages.id });

          const to = process.env.CONTACT_TO_EMAIL || CONTACT_EMAIL;

          const notified = await sendEmail({
               to,
               replyTo: data.email,
               subject: `[Kröno] ${data.subject} — ${data.name}`,
               html: `
                    <h2>Nouveau message depuis le formulaire de contact</h2>
                    <p><strong>Nom :</strong> ${escapeHtml(data.name)}</p>
                    <p><strong>Email :</strong> ${escapeHtml(data.email)}</p>
                    <p><strong>Sujet :</strong> ${escapeHtml(data.subject)}</p>
                    <p><strong>Message :</strong></p>
                    <p>${escapeHtml(data.message)}</p>
                    <p style="color:#777;font-size:12px">Message n° ${saved.id}</p>
               `,
          });

          // Confirmation à l'expéditeur (au mieux : n'empêche pas la réponse).
          await sendEmail({
               to: data.email,
               subject: "Nous avons bien reçu votre message — Kröno",
               html: `
                    <p>Bonjour ${escapeHtml(data.name)},</p>
                    <p>Nous avons bien reçu votre message et nous vous répondrons rapidement.</p>
                    <p><strong>Votre message :</strong></p>
                    <p>${escapeHtml(data.message)}</p>
                    <p>L'équipe Kröno</p>
               `,
          });

          if (notified) {
               await db
                    .update(contactMessages)
                    .set({ emailSentAt: new Date() })
                    .where(eq(contactMessages.id, saved.id));
          }

          return NextResponse.json({ success: true, emailSent: notified });
     } catch (error) {
          if (error instanceof z.ZodError) {
               return NextResponse.json({ error: "Données invalides." }, { status: 400 });
          }
          if (error instanceof SyntaxError) {
               return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
          }
          console.error("POST /api/contact error:", error);
          return NextResponse.json(
               { error: "Impossible d'envoyer le message pour le moment. Réessayez plus tard." },
               { status: 503 },
          );
     }
}
