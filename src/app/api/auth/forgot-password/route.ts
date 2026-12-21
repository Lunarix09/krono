import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, verificationTokens } from "@/db/schema";
import { and, eq, gt, sql } from "drizzle-orm";
import { z } from "zod";
import crypto from "crypto";
import { RESET_CODE_LENGTH } from "@/utils/password";

const forgotPasswordSchema = z.object({
     email: z.string().email(),
});

const ResetCodeSchema = z.object({
     email: z.string().email(),
     verificationCode: z.string().trim().min(1),
});

export async function POST(request: NextRequest) {
     try {
          const body = await request.json();

          // Deuxième étape : l'utilisateur envoie le code reçu par email.
          if (typeof body?.verificationCode === "string") {
               const { email, verificationCode } = ResetCodeSchema.parse(body);
               const code = verificationCode.trim().toLowerCase();

               const rows = await db
                    .select({
                         token: verificationTokens.token,
                         expires: verificationTokens.expires,
                    })
                    .from(verificationTokens)
                    .where(
                         and(
                              eq(verificationTokens.identifier, email),
                              sql`lower(${verificationTokens.resetCode}) = ${code}`,
                              gt(verificationTokens.expires, new Date())
                         )
                    )
                    .limit(1);

               if (rows.length === 0) {
                    return NextResponse.json(
                         { success: false, error: "Code de vérification incorrect ou expiré." },
                         { status: 400 }
                    );
               }

               return NextResponse.json({
                    success: true,
                    token: rows[0].token,
                    message: "Code de vérification correct !",
               });
          }

          // Première étape : l'utilisateur demande l'envoi d'un code.
          const { email } = forgotPasswordSchema.parse(body);

          const user = await db.query.users.findFirst({
               where: eq(users.email, email),
          });

          if (!user) {
               return NextResponse.json({
                    success: false,
                    error: "Aucun compte n'est associé à cet email.",
                    message: "vous n'êtes pas encore inscrit !",
               });
          }

          const token = crypto.randomBytes(32).toString("hex");
          const expires = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 heure
          // Code alphanumérique lisible (sans caractères ambigus), sur RESET_CODE_LENGTH caractères.
          const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
          const bytes = crypto.randomBytes(RESET_CODE_LENGTH);
          const resetCode = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");

          // Supprimer les anciens codes de cet email : un seul code reste valable.
          await db
               .delete(verificationTokens)
               .where(eq(verificationTokens.identifier, email));

          await db.insert(verificationTokens).values({
               identifier: email,
               token,
               resetCode,
               expires,
          });

          await sendPasswordReset(email, resetCode, user.user_name || "Utilisateur");

          return NextResponse.json({
               success: true,
               message: "Un code de vérification a été envoyé à votre adresse email.",
          });
     } catch (error) {
          if (error instanceof z.ZodError) {
               return NextResponse.json(
                    { success: false, error: "Email ou code invalide." },
                    { status: 400 }
               );
          }

          console.error("Forgot password error:", error);
          return NextResponse.json(
               { success: false, error: "Erreur lors de la vérification" },
               { status: 500 }
          );
     }
}

async function sendPasswordReset(email: string, resetCode: string, name: string) {
     // TODO: Implémenter avec Resend, SendGrid, ou autre
     console.log(`
📧 Email à envoyer:
To: ${email}
Subject: Réinitialisation de votre mot de passe
Body:
Bonjour ${name},

Vous avez demandé la réinitialisation de votre mot de passe.

Voici votre code de vérification
${resetCode}

Ce code expirera dans 1 heure.

Si vous n'avez pas demandé votre réinitialisation, ignorez cet email.

L'équipe Krono
  `);
}
