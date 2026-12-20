import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { users, verificationTokens } from '@/db/schema'
import { eq, and, gt } from 'drizzle-orm'
import { z } from 'zod'
import bcrypt from 'bcryptjs'

const resetPasswordSchema = z.object({
  token: z.string().min(64),
  password: z.string().min(8),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, password } = resetPasswordSchema.parse(body);

    // 1. Vérifier si token existe et n'est pas expiré
    const verificationToken = await db.query.verificationTokens.findFirst({
      where: and(
        eq(verificationTokens.token, token),
        gt(verificationTokens.expires, new Date())
      ),
    });

    if (!verificationToken) {
      return NextResponse.json(
        { error: 'Code invalide ou expiré' },
        { status: 400 }
      )
    }

    // 2. Récupérer user
    const user = await db.query.users.findFirst({
      where: eq(users.email, verificationToken.identifier),
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    // 3. Hasher nouveau password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Mettre à jour password
    await db
      .update(users)
      .set({
        password_hash: hashedPassword,
        updated_at: new Date(),
      })
      .where(eq(users.id, user.id))

    // 5. Supprimer token utilisé
    await db
      .delete(verificationTokens)
      .where(eq(verificationTokens.token, token));

    // 6. (Optionnel) Envoyer email de confirmation
    await sendPasswordChangedEmail(user.email, user.user_name || 'Utilisateur');

    return NextResponse.json({
      success: true,
      message: 'Mot de passe changé avec succès',
    })

  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('Validation error:', error);
      return NextResponse.json(
        { error: 'Données invalides', details: error.message },
        { status: 400 }
      )
    }

    console.error('Reset password error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la réinitialisation' },
      { status: 500 }
    )
  }
}

async function sendPasswordChangedEmail(email: string, name: string) {
  console.log(`
📧 Email confirmation:
To: ${email}
Subject: Votre mot de passe a été modifié
Body:
Bonjour ${name},

Votre mot de passe a été modifié avec succès.

Si vous n'êtes pas à l'origine de cette modification, contactez-nous immédiatement.

L'équipe OrderBase
  `)
}