import { NextAuthOptions } from "next-auth";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { createSession } from "./utils/sessions/create-session";
import { getClientMetadata } from "./utils/sessions/get-client-metadata";

const SESSION_MAX_AGE = 30 * 24 * 60 * 60; // 30 jours

// Ce fichier centralise la configuration de NextAuth, notamment les providers d'authentification (Google, credentials, PIN), les callbacks pour enrichir le token et la session, et les pages personnalisées pour la connexion et les erreurs. Il est ensuite utilisé dans l'API route de NextAuth pour gérer l'authentification de l'application.
// 1. DrizzleAdapter permet de connecter NextAuth à notre base de données via Drizzle ORM.
// 2. GoogleProvider configure l'authentification via Google OAuth, en utilisant les identifiants fournis dans les variables d'environnement.
// 3. CredentialsProvider définit deux méthodes d'authentification personnalisées : une pour les email/password classiques, et une autre pour les codes PIN. La logique de validation est définie dans la fonction authorize, qui interagit avec la base de données pour vérifier les informations d'identification.
// 4. Les callbacks jwt et session permettent d'ajouter des informations personnalisées (comme le rôle et l'ID du restaurant) au token JWT et à la session utilisateur, ce qui facilite la gestion des autorisations dans l'application.
// 5. Les pages personnalisées redirigent les utilisateurs vers des interfaces spécifiques pour la connexion et en cas d'erreur, améliorant ainsi l'expérience utilisateur.

export const authOptions: NextAuthOptions = {
  adapter: DrizzleAdapter(db),

  providers: [
    // GoogleProvider({
    //   clientId: process.env.AUTH_GOOGLE_ID!,
    //   clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    //   allowDangerousEmailAccountLinking: true,
    // }),

    CredentialsProvider({
      id: "credentials",
      name: "Credentials", // credentials provider signifie que les utilisateurs peuvent se connecter avec un email et un mot de passe, ou un code PIN.
      //  La logique de validation est définie dans la fonction authorize, qui interagit avec la base de données pour vérifier les informations d'identification fournies par l'utilisateur.
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await db.query.users.findFirst({
          where: and( 
            eq(users.email, credentials.email),
            eq(users.is_active, true)
          ),
        });

        if (!user || !user.password_hash) return null;

        const isValid = await bcrypt.compare(
          credentials.password,
          user.password_hash,
        );
        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email || undefined,
          name: user.user_name || undefined,
          role: user.role || undefined,
        };
      },
    }),
  ],

  callbacks: {
    // 1. Le callback jwt est appelé chaque fois qu'un token JWT est créé ou mis à jour. Il permet d'ajouter des informations personnalisées au token, comme l'ID de l'utilisateur et son rôle.
    // 2. Le callback session est appelé chaque fois qu'une session utilisateur est créée ou mise à jour. Il permet d'ajouter des informations personnalisées à la session, en utilisant les données du token JWT.
    async jwt({ token, user }) {
      // Première création du JWT après authentification.
      // user` est présent à la première exécution après login.

      // if (user) {
      //   token.id = user.id;
      //   token.role = user.role;
      // }
      const expiresAt = new Date(
        Date.now() + SESSION_MAX_AGE * 1000,
      );

      const metadata = await getClientMetadata();

      if (user && !token.sessionId) {
        const session = await createSession({
          userId: user.id,
          expiresAt: expiresAt,
          ipAddress: metadata.ipAddress,
          userAgent: metadata.userAgent,
          browser: metadata.browser,
          city: metadata.city,
          country: metadata.country,
          deviceType: metadata.deviceType,
          os: metadata.os,
        });
    
        token.id = user.id;
        token.role = user.role;
        token.sessionId = session.data;
      }
      return token;
    },

    // cette session est ajoutée à la session utilisateur de NextAuth, ce qui permet d'accéder facilement à l'ID et au rôle de l'utilisateur dans toute l'application.
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.sessionId = token.sessionId as string;
      }
      return session;
    },
  },

  pages: {
    // ce sont les pages personnalisées pour la connexion et les erreurs. 
    // Elles permettent de rediriger les utilisateurs vers des interfaces spécifiques, améliorant ainsi l'expérience utilisateur.
    signIn: "/",
    error: "/",
  },

  session: {
    // soit "jwt" pour gérer la session via des tokens JWT, soit "database" pour stocker la session dans la base de données. Ici, on utilise "jwt" pour les applications sans état côté serveur.
    strategy: "jwt", // jwt signifie que la session est gérée via des tokens JWT, ce qui est utile pour les applications sans état côté serveur, 
    // (sans état côté serveur, comme les applications Next.js utilisant l'API routes ou les fonctions serverless).
    maxAge: SESSION_MAX_AGE, // définit la durée de vie du token JWT avant qu'il n'expire et nécessite une nouvelle authentification.
  },

  secret: process.env.AUTH_SECRET, // clé secrète utilisée pour signer et vérifier les tokens JWT, assurant la sécurité de l'authentification.
};
