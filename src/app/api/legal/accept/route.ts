import { NextResponse } from "next/server";
import { requireKronoUserRole } from "@/utils/auths/auth";
import { acceptDocumentsForUser, CONSENT_REQUIRED_DOCUMENTS, getLegalStatus } from "@/utils/legalConsent";

export async function POST() {
     try {
          const { user, session, error, status } = await requireKronoUserRole();

          if (error || !user || !session) {
               return NextResponse.json({ error: error || "Non authentifié" }, { status });
          }

          await acceptDocumentsForUser(user.id, CONSENT_REQUIRED_DOCUMENTS);
          const legalStatus = await getLegalStatus(user.id);

          return NextResponse.json({ success: true, ...legalStatus });
     } catch (error) {
          console.error("POST /api/legal/accept error:", error);
          return NextResponse.json(
               { error: "Impossible d'enregistrer votre accord. Réessayez." },
               { status: 500 },
          );
     }
}
