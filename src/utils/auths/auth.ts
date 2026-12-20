import "server-only";

import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { and, eq, gt, isNull } from "drizzle-orm";

const ACTIVITY_UPDATE_INTERVAL = 30 * 60 * 1000; // min d'intervalle avant update

export async function getAuthenticatedUser() {
  const session = await getServerSession(authOptions);

  if (!session?.user || !session.user.sessionId) {
    return { user: null, error: "Non authentifié", status: 401 };
  }

  return { user: session.user, error: null, status: 200 };
}

// Cette fonction vérifie si l'utilisateur est authentifié et a le rôle "krono_user".
// Elle s'utilise pour protéger les routes API, serverActions, et les pages côté serveur. Si l'utilisateur n'est pas authentifié ou n'a pas le rôle requis, elle renvoie une erreur appropriée.

export async function requireKronoUserRole() {
  const { user, error, status } = await getAuthenticatedUser();

  if (error || !user) {
    return { user: null, session: null, metadata: null, error, status };
  }

  const now = new Date();

  // Vérifie la session en DB.
  // Le JWT prouve que le token NextAuth est valide.
  // La table sessions permet de vérifier que la session
  // n'a pas été révoquée et qu'elle n'est pas expirée.

  const [databaseSession] = await db
  .select({
    id: sessions.id,
    deviceType: sessions.deviceType,
    browser: sessions.browser,
    os: sessions.os,
    country: sessions.country,
    city: sessions.city,
    createdAt: sessions.createdAt,
    lastActiveAt: sessions.lastActiveAt,
    expiresAt: sessions.expiresAt,
    revokedAt: sessions.revokedAt,
  })
  .from(sessions)
  .where(
    and(
      eq(sessions.id, user.sessionId),
      eq(sessions.userId, user.id),
      isNull(sessions.revokedAt),
      gt(sessions.expiresAt, now),
    ),
  )
  .limit(1);

  if (!databaseSession) {
    return {
      user: null,
      metadata: null,
      session: null,
      error: "Session invalide ou expirée",
      status: 401,
    };
  }

  // Vérifie l'utilisateur directement en DB.
  // On ne fait pas confiance au rôle présent uniquement
  // dans le JWT : le rôle actuel en DB fait foi.

  const [databaseUser] = await db
  .select({
    id: users.id,
    role: users.role,
    isActive: users.is_active,
  })
  .from(users)
  .where(
    eq(users.id, user.id)
  )
  .limit(1);

  if (!databaseUser) {
    return {
      user: null,
      metadata: null,
      error: "Utilisateur introuvable",
      status: 401,
    };
  }

  if (!databaseUser.isActive) {
    return {
      user: null,
      metadata: null,
      session: null,
      error: "Utilisateur désactivé",
      status: 403,
    };
  }

  if (databaseUser.role !== "krono_user") {
    return {
      user: null,
      metadata: null,
      error: "Rôle krono user requis",
      status: 403,
    };
  }

  // Mise à jour de lastActiveAt au maximum toutes les ACTIVITY_UPDATE_INTERVAL

  const shouldUpdateActivity = !databaseSession.lastActiveAt 
    || ( now.getTime() - databaseSession.lastActiveAt.getTime() ) >= ACTIVITY_UPDATE_INTERVAL;

  if (shouldUpdateActivity) {
    await db
    .update(sessions)
    .set({
      lastActiveAt: now,
    })
    .where(
      and(
        eq(sessions.id, databaseSession.id),
        eq(sessions.userId, user.id),
        isNull(sessions.revokedAt),
      ),
    );

    databaseSession.lastActiveAt = now;
  }

  return {
    user,
    metadata: {
      role: databaseUser.role,
      userId: databaseUser.id,
    },
    session: databaseSession,
    error: null,
    status: 200,
  };
}
