"use server"

import { db } from '@/db'
import { agreements, documents, spaces } from '@/db/schema'
import { eq, asc, desc, and, ilike, } from 'drizzle-orm'
import { requireKronoUserRole } from './auths/auth'

/* =========================================================
   Types
========================================================= */

export type AgreementType = | "terms" | "privacy" | "ai_data_processing";

export type AgreementStatus = | "accepted" | "revoked";

export async function getOfficialsAgreements() {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          const result = await db
          .select()
          .from(agreements)
          .where(
               eq(agreements.isActive, true)
          )
          .orderBy(
               desc(agreements.createdAt)
          );

     return { data: result };
     } catch (error) {
          console.error( "Error fetching agreements:", error );
          throw new Error( "Impossible de récupérer les accords de consentement." );
     }
}

export async function getOfficialAgreementById(
     agreementId: string
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          const [agreement] = await db
          .select()
          .from(agreements)
          .where(
               eq( agreements.id, agreementId)
          )
          .limit(1);

          if (!agreement) {
               throw new Error( "Accord de consentement introuvable." );
          }

          return { data: agreement };
     } catch (error) {
          console.error( "Error fetching agreement:", error);

          throw new Error(error instanceof Error ? error.message : "Impossible de récupérer l'accord de consentement.");
     }
}