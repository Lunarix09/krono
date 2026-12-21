import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { acceptDocumentsForUser } from "@/utils/legalConsent";
import { PRIVACY_DOCUMENT, TERMS_DOCUMENT } from "@/content/legal";

const registerSchema = z.object({
  user_name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  acceptTerms: z.boolean().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = registerSchema.parse(body);

    if (data.acceptTerms !== true) {
      return NextResponse.json(
        { error: "Vous devez accepter les conditions d'utilisation et la politique de confidentialité." },
        { status: 400 },
      );
    }

    // 1. Vérifier si userName est disponible
    const existinguserName = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.user_name, data.user_name))
      .limit(1);

    if (existinguserName.length > 0) {
      return NextResponse.json(
        { error: "Ce nom d'utilisateur est déjà pris" },
        { status: 400 },
      );
    }

    // 2. Vérifier si email disponible
    const existingeMail = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, data.email))
      .limit(1);

    if (existingeMail.length > 0) {
      return NextResponse.json(
        { error: "Cet email est déjà utilisé" },
        { status: 400 },
      );
    }

    // 3. Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // 4. Créer user
    const [user] = await db
    .insert(users)
    .values({
      email: data.email,
      user_name: data.user_name,
      password_hash: hashedPassword,
      role: "krono_user",
      last_login: new Date()
    })
    .returning();

    // 5. Enregistrer l'acceptation des CGU et de la politique de confidentialité
    try {
      await acceptDocumentsForUser(user.id, [TERMS_DOCUMENT, PRIVACY_DOCUMENT]);
    } catch (agreementError) {
      console.error("Erreur lors de l'enregistrement des accords :", agreementError);
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        user_name: user.user_name,
      },
    });
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Données invalides", details: error.message },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: "Erreur lors de l'inscription" },
      { status: 500 },
      // 500
    );
  }
}
