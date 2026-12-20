"use server";

import { db } from "@/db";
import { userAgreements, agreements } from "@/db/schema";
import { requireKronoUserRole } from "@/utils/auths/auth";
import { and, desc, eq } from "drizzle-orm";
import { AgreementStatus } from "./agreements";
import { headers } from "next/headers";

export async function getClientMetadata() {
     const headersList = await headers();

     const userAgent = headersList.get("user-agent");

     const forwardedFor = headersList.get("x-forwarded-for");
     const realIp = headersList.get("x-real-ip");

     const ipAddress = forwardedFor?.split(",")[0]?.trim() || realIp || null;

     return { ipAddress, userAgent, };
};

/* =========================================================
   GET USER AGREEMENTS
========================================================= */

export async function getUserAgreements(id?: string) {
     const { user, error } = await requireKronoUserRole();

     if (error || !user) {
          throw new Error(error || "Utilisateur non authentifié.");
     }

     try {
          const conditions = [
               eq(userAgreements.userId, user.id),
               eq(userAgreements.status, "accepted"),
          ];

          /* Si un ID est fourni, on retourne uniquement cet agreement. */
          if (id) {
               conditions.push(eq(userAgreements.id, id));
          }

          const result = await db
          .select({
               id: userAgreements.id,
               status: userAgreements.status,
               acceptedAt: userAgreements.acceptedAt,
               revokedAt: userAgreements.revokedAt,
               agreement: {
                    id: agreements.id,
                    type: agreements.type,
                    version: agreements.version,
                    title: agreements.title,
                    documentUrl: agreements.documentUrl,
                    contentHash: agreements.contentHash,
               },
          })
          .from(userAgreements)
          .innerJoin(agreements, 
               and(
                    eq(userAgreements.agreementId, agreements.id),
                    eq(agreements.isActive, true)
               )
          )
          .where(
               and(...conditions)
          )
          .orderBy(desc(userAgreements.createdAt));
          
          if (id) {
               return { data: result[0]};
          }

          return { data: result };
     } catch (error) {
          console.error("Error fetching user agreements:", error);

          throw new Error("Impossible de récupérer les accords utilisateur.");
     }
}

/* =========================================================
   ADD USER AGREEMENT
========================================================= */

export async function addUserAgreementById(id: string, status: AgreementStatus) {
     const { user, error } = await requireKronoUserRole();

     if (error || !user) {
          throw new Error(error || "Utilisateur non authentifié.");
     }

     try {
          const [existingAgreement] = await db
          .select()
          .from(agreements)
          .where(
               and(
                    eq(agreements.id, id)
               ),
          )
          .limit(1);

          if (!existingAgreement) {
               throw new Error("Accès refusé. Cet accord ne vous appartient pas.");
          }

          const { ipAddress, userAgent } = await getClientMetadata();

          const [addedAgreement] = await db
               .insert(userAgreements)
               .values({
                    userId: user.id,
                    agreementId: existingAgreement.id,
                    agreementVersion: existingAgreement.version,
                    status: status,
                    ipAddress: ipAddress,
                    userAgent: userAgent,
                    acceptedAt: new Date(),
               })
               .returning({
                    id: userAgreements.id
               });

          return { data: addedAgreement.id };
     } catch (error) {
          console.error("Error updating user agreement:", error);
          throw new Error(error instanceof Error ? error.message : "Impossible de mettre à jour l'accord utilisateur.");
     }
}
/* =========================================================
   UPDATE USER AGREEMENT
========================================================= */

export async function updateUserAgreementById(id: string, agree_status: AgreementStatus) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          const [existingAgreement] = await db
          .select({
               id: userAgreements.id,
               userId: userAgreements.userId,
               status: userAgreements.status
          })
          .from(userAgreements)
          .where(
               and(
                    eq(userAgreements.id, id),
                    eq(userAgreements.userId, user.id)
               ),
          )
          .limit(1);

          if (!existingAgreement) {
               throw new Error("Accès refusé. Cet accord ne vous appartient pas.");
          }

          /*
          * Désactivation/ou non de l'accord.
          *
          * On ne supprime pas la ligne :
          * l'historique reste conservé.
          */
          const [updatedAgreement] = await db
               .update(userAgreements)
               .set({
                    status: agree_status,
                    updatedAt: new Date(),
               })
               .where(
                    and(
                         eq(userAgreements.id, id),
                         eq(userAgreements.userId, user.id)
                    ),
               )
               .returning({
                    id: userAgreements.id
               });

          return { data: updatedAgreement };
     } catch (error) {
          console.error("Error updating user agreement:", error);
          throw new Error(error instanceof Error ? error.message : "Impossible de mettre à jour l'accord utilisateur.");
     }
}
