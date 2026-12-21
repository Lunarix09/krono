import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { users, verificationTokens } from '@/db/schema'
import { eq, and, gt } from 'drizzle-orm'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { evaluatePassword } from '@/utils/password'

const resetPasswordSchema = z.object({
  token: z.string().trim().min(1),
  password: z.string(),
})

/** Masque une adresse email : luc.martin@example.com -> lu***@example.com */
function maskEmail(email: string) {
  const [local, domain] = email.split('@')
  if (!domain) return '***'
  const visible = local.slice(0, 2)
  return `${visible}${'*'.repeat(Math.max(3, local.length - visible.length))}@${domain}`
}

async function findValidToken(token: string) {
  return db.query.verificationTokens.findFirst({
    where: and(
      eq(verificationTokens.token, token),
      gt(verificationTokens.expires, new Date())
    ),
  })
}

/**
 * Vérifie qu'un lien de réinitialisation est encore valable.
 * Réponse : { valid, email (masqué), expiresAt } ou { valid: false, error }.
 */
export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token')?.trim();

    if (!token) {
      return NextResponse.json(
        { valid: false, error: "Lien de réinitialisation manquant." },
        { status: 400 }
      )
    }

    const verificationToken = await findValidToken(token);

    if (!verificationToken) {
      return NextResponse.json(
        { valid: false, error: "Ce lien de réinitialisation est invalide ou a expiré." },
        { status: 400 }
      )
    }

    const user = await db.query.users.findFirst({
      where: eq(users.email, verificationToken.identifier),
    });

    if (!user) {
      return NextResponse.json(
        { valid: false, error: "Aucun compte n'est associé à ce lien." },
        { status: 404 }
      )
    }

    return NextResponse.json({
      valid: true,
      email: maskEmail(user.email),
      expiresAt: verificationToken.expires,
    })
  } catch (error) {
    console.error('Reset password check error:', error);
    return NextResponse.json(
      { valid: false, error: "Impossible de vérifier le lien pour le moment." },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, password } = resetPasswordSchema.parse(body);

    // 1. Le mot de passe doit respecter les règles affichées à l'utilisateur.
    const strength = evaluatePassword(password);
    if (!strength.valid) {
      return NextResponse.json(
        { error: `Mot de passe trop faible : ${strength.firstMissing}.` },
        { status: 400 }
      )
    }

    // 2. Vérifier si le token existe, n'est pas expiré et correspond à un email.
    const verificationToken = await findValidToken(token);

    if (!verificationToken) {
      return NextResponse.json(
        { error: 'Ce lien de réinitialisation est invalide ou a expiré.' },
        { status: 400 }
      )
    }

    // 3. Récupérer l'utilisateur lié à cet email.
    const user = await db.query.users.findFirst({
      where: eq(users.email, verificationToken.identifier),
    });

    if (!user) {
      return NextResponse.json(
        { error: "Aucun compte n'est associé à ce lien." },
        { status: 404 }
      )
    }

    // 4. Hasher le nouveau mot de passe et le sauvegarder.
    const hashedPassword = await bcrypt.hash(password, 10);

    await db
      .update(users)
      .set({
        password_hash: hashedPassword,
        updated_at: new Date(),
      })
      .where(eq(users.id, user.id))

    // 5. Supprimer le token utilisé (il ne peut plus servir).
    await db
      .delete(verificationTokens)
      .where(eq(verificationTokens.token, token));

    // 6. Envoyer un email de confirmation.
    await sendPasswordChangedEmail(user.email, user.user_name || 'Utilisateur');

    return NextResponse.json({
      success: true,
      message: 'Mot de passe changé avec succès',
    })

  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('Validation error:', error);
      return NextResponse.json(
        { error: 'Données invalides' },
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

L'équipe Krono
  `)
}
