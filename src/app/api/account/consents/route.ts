import { NextResponse } from "next/server";
import { requireKronoUserRole } from "@/utils/auths/auth";
import { getConsentHistory } from "@/utils/legalConsent";

export async function GET() {
     try {
          const { user, session, error, status } = await requireKronoUserRole();

          if (error || !user || !session) {
               return NextResponse.json({ error: error || "Non authentifié" }, { status });
          }

          const consents = await getConsentHistory(user.id);
          return NextResponse.json({ consents });
     } catch (error) {
          console.error("GET /api/account/consents error:", error);
          return NextResponse.json({ error: "Historique indisponible." }, { status: 500 });
     }
}
