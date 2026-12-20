
import { NextResponse } from "next/server";
import { requireKronoUserRole } from "@/utils/auths/auth";
import { getAllSessions } from "@/utils/sessions/get-all-sessions";

export interface UserSession {
     isCurrent: boolean;
     id: string;
     deviceType: string | null;
     browser: string | null;
     os: string | null;
     country: string | null;
     city: string | null;
     createdAt: Date;
     lastActiveAt: Date;
     expiresAt: Date;
}

// récupération de toutes les sessions du user
export async function GET() {
     try {
          const { user, session, metadata, error, status } = await requireKronoUserRole();
  
          if (error || !user || !session) {
               return NextResponse.json(
                    { error: error },
                    { status: status },
               );
          }

          // const now = new Date();

          const userSessions = await getAllSessions().then(resp=> resp.data)
          const returnSessions:UserSession[] = userSessions.map((session) => ({
               ...session,
               isCurrent: session.id === user.sessionId,
          }))

          return NextResponse.json({
               sessions: returnSessions,
          });

     } catch (error) {
          console.error("GET /api/account/sessions error:\n", error, );

          return NextResponse.json(
               { error: "Erreur interne du serveur" },
               { status: 500 },
          );
     }
}