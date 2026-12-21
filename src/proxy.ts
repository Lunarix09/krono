import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ============================================
  // ROUTES PUBLIQUES
  // ============================================
  const publicPaths = [
    "/",
    "/api/auth",
    "/about",
    "/contact-us",
    '/forgot-password', 
    '/reset-password',
    "/privacy-policy",
    "/api/portfolio/check-slug",
    "/api/contact",
    "/unauthorized",
  ];

  // Vérifier si c'est une route publique
  const isPublicPath = publicPaths.some((path) => pathname.startsWith(path));

  // Routes portfolio publiques (menu client)
  const isPortfolioPublicRoute = pathname.match(
    /^\/[a-z0-9-]+\/?(?:portfolio)?$/,
  );

  // Si route publique, laisser passer
  if (isPublicPath || isPortfolioPublicRoute) {
    return NextResponse.next();
  }

  // ============================================
  // VÉRIFIER AUTHENTIFICATION
  // ============================================
  try {
    // Récupérer le token JWT
    const token = await getToken({
      req: request,
      secret: process.env.AUTH_SECRET,
    });

    // Si pas de token = pas authentifié
    if (!token || !token.id || !token.role || !token.sessionId) {
      const signInUrl = new URL("/", request.url);
      signInUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(signInUrl);
    }

    // Récupérer le rôle depuis le token
    const role = token.role as string | undefined;

    // ============================================
    // PROTECTION PAR RÔLE - PAGES
    // ============================================

    // Dashboard User
    if (pathname.startsWith("/dashboard")) {
      if (role !== "krono_user") {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    }

    // ============================================
    // PROTECTION PAR RÔLE - API ROUTES
    // ============================================

    if (pathname.startsWith("/api/")) {
      // ===== API PUBLIQUES =====

      // Inscription restaurant
      if (pathname.startsWith("/app/register")) {
        return NextResponse.next();
      }

      // ===== API krono User UNIQUEMENT =====

      if (
        pathname.startsWith("/api/portfolio")
      ) {
        if (role !== "krono_user") {
          return NextResponse.json(
            { error: "Unauthorized - krono user role required" },
            { status: 403 },
          );
        }
      }

      if (
        pathname.startsWith("/api/cv")
      ) {
        if (role !== "krono_user") {
          return NextResponse.json(
            { error: "Unauthorized - krono user role required" },
            { status: 403 },
          );
        }
      }
    }

    // Si tout est OK, laisser passer
    return NextResponse.next();
  } catch (error) {
    console.error("Middleware error:", error);

    // En cas d'erreur, rediriger vers login par sécurité
    return NextResponse.redirect(new URL("/", request.url));
  }
}

export const config = {
  matcher: [
    /*
     * Match toutes les routes SAUF :
     * - _next/static (fichiers statiques)
     * - _next/image (optimisation d'images)
     * - favicon.ico
     * - fichiers avec extension (images, css, js, etc.)
     * - dossier public
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*|public).*)",
  ],
};
