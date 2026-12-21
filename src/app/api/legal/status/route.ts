import { NextResponse } from "next/server";
import { requireKronoUserRole } from "@/utils/auths/auth";
import { getLegalStatus } from "@/utils/legalConsent";

export async function GET() {
     try {
          const { user, session, error, status } = await requireKronoUserRole();

          if (error || !user || !session) {
               return NextResponse.json({ error: error || "Non authentifié" }, { status });
          }

          const legalStatus = await getLegalStatus(user.id);
          return NextResponse.json(legalStatus);
     } catch (error) {
          console.error("GET /api/legal/status error:", error);
          return NextResponse.json({ error: "Erreur interne du serveur" }, { status: 500 });
     }
}
