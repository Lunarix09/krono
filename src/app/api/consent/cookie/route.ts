import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireKronoUserRole } from "@/utils/auths/auth";
import { acceptDocumentsForUser } from "@/utils/legalConsent";
import { COOKIE_DOCUMENT } from "@/content/legal";

const cookieConsentSchema = z.object({
     analytics: z.boolean(),
});

/* Enregistre le choix cookies dans l'historique de l'utilisateur connecté.
   Pour un visiteur non connecté, le choix reste dans son navigateur. */
export async function POST(request: NextRequest) {
     try {
          const body = await request.json().catch(() => null);
          const parsed = cookieConsentSchema.safeParse(body);
          if (!parsed.success) {
               return NextResponse.json({ error: "Données invalides." }, { status: 400 });
          }

          const { user, session, error } = await requireKronoUserRole();
          if (error || !user || !session) {
               return NextResponse.json({ success: true, stored: false });
          }

          await acceptDocumentsForUser(user.id, [COOKIE_DOCUMENT], {
               analytics: parsed.data.analytics,
               source: "cookie_banner",
          });

          return NextResponse.json({ success: true, stored: true });
     } catch (error) {
          console.error("POST /api/consent/cookie error:", error);
          return NextResponse.json({ success: true, stored: false });
     }
}
