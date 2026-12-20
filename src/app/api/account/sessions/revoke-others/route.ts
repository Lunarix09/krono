
import { requireKronoUserRole } from "@/utils/auths/auth";
import { revokeOthersSessions } from "@/utils/sessions/revoke-others-sessions";
import { NextResponse } from "next/server";


export async function POST() {
     try {
          const { user, session, metadata, error, status } = await requireKronoUserRole();
  
          if (error || !user || !session) {
               return NextResponse.json(
                    { error: error },
                    { status: status },
               );
          }

          await revokeOthersSessions();

          return NextResponse.json({
               success: true,
          });

     } catch (error) {
          console.error("POST /api/account/sessions/revoke-others error:\n", error, );

          return NextResponse.json(
               { error: "Erreur interne du serveur" },
               { status: 500 },
          );
     }
}