import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users,verificationTokens } from "@/db/schema";
import { and, eq, gt } from "drizzle-orm";
import { z } from "zod";
import crypto from "crypto";

const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

const ResetCodeSchema = z.object({
  email: z.string().email(),
  verificationCode: z.string().min(1),
});

export async function POST(request: NextRequest) {
     try {
          const body = await request.json();
          
          if (Object.keys(body).length < 2) {
               const { email } = forgotPasswordSchema.parse(body);

               // 1. Vérifier si user existe
               const user = await db.query.users.findFirst({
                    where: eq(users.email, email),
               });

               if (!user) {
                    return NextResponse.json({
                         success: false,
                         message: "vous n'est pas encore inscrit!",
                    });
               }

               // 2. Générer token unique
               const token = crypto.randomBytes(32).toString("hex");
               const expires = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 heure
               const resetCode = crypto.randomUUID().slice(0,6);
               // pour avoir un code avec des lettres minuscule et majuscule, on peut faire :
               // const resetCode = crypto.randomBytes(3).toString("base64").replace(/[/+=]/g, '').slice(0, 6);

               // 3. Supprimer anciens tokens pour cet email
               await db
               .delete(verificationTokens)
               .where(
                    eq(verificationTokens.identifier, email)
               );

               // 4. Créer nouveau token
               await db
               .insert(verificationTokens)
               .values({
                    identifier: email,
                    token,
                    resetCode,
                    expires,
               });

               await sendPasswordReset(email, resetCode, user.user_name || "Utilisateur");

               return NextResponse.json({
                    success: true,
                    message: "Un code de vériication a été envoyé, à votre adresse email.",
               });
          } 
          else {
               const { email, verificationCode } = ResetCodeSchema.parse(body);
               
               const restCodeCheckData= await db
                    .select({
                         identifier: verificationTokens.identifier,
                         token: verificationTokens.token,
                         expireDate: verificationTokens.expires
                    })
                    .from(verificationTokens)
                    .where(
                         and(
                              eq(verificationTokens.identifier, email),
                              eq(verificationTokens.resetCode, verificationCode),
                              gt(verificationTokens.expires, new Date())
                         )
                    )
                    .limit(1);
               
               if (restCodeCheckData.length > 0) return NextResponse.json(
                    {success:true, token:restCodeCheckData[0].token, message:"Code de vérification correct!"}
               );
               else return NextResponse.json(
                    {success:false, error:"Code de vérification incorrect ou expiré!"}
               )
          }
     } catch (error) {
          if (error instanceof z.ZodError) {
               return NextResponse.json(
                    { error: "Donnée(s) invalide(s)" }, 
                    { status: 400 }
               );
          }

          console.error("Forgot password error:", error);
          return NextResponse.json(
               { error: "Erreur lors de la vérification" },
               { status: 500 },
          );
     }
}

async function sendPasswordReset(
  email: string,
  resetCode:string,
  name: string,
) {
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

L'équipe Order Core
  `);
}
