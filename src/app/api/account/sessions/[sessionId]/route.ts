
import { NextResponse } from "next/server";
import { revokeSession } from "@/utils/sessions/revoke-session";
import { requireKronoUserRole } from "@/utils/auths/auth";

interface RouteContext {
     params: Promise<{
          sessionId: string;
     }>;
}
// Révoque un session 
export async function DELETE(
     request: Request,
     { params }: RouteContext,
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
       
     if (error || !user || !session) {
          return NextResponse.json(
               { error: "Utilisateur non authentifié" },
               { status: 401 },
          );
     }

     const { sessionId } = await params;

     const revoked = await revokeSession(sessionId);

     if (!revoked) {
          return NextResponse.json(
               { error: "Session introuvable" },
               { status: 404 },
          );
     }

     return NextResponse.json(
          { success: true, }
     );
}