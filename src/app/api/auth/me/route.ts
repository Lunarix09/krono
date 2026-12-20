
import { requireKronoUserRole } from "@/utils/auths/auth";
import { NextResponse } from "next/server";

export async function GET() {
     const auth = await requireKronoUserRole();

     if (auth.status !== 200 || !auth.user || !auth.session) {
          return NextResponse.json(
               {
                    authenticated: false,
                    user: null,
                    session: null,
                    metadata: null,
                    error: auth.error,
               },
               {
                    status: auth.status,
               },
          );
     }

     return NextResponse.json({
          authenticated: true,
          user: auth.user,
          session: auth.session,
          metadata: auth.metadata,
     });
}