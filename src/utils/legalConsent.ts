import "server-only";

import { db } from "@/db";
import { agreements, userAgreements } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { LEGAL_DOCUMENTS, type LegalDocument } from "@/content/legal";

/* Documents qui demandent une acceptation active de l'utilisateur.
   La politique cookies est gérée par le bandeau cookies. */
export const CONSENT_REQUIRED_DOCUMENTS: LegalDocument[] = [
     LEGAL_DOCUMENTS.terms_of_service,
     LEGAL_DOCUMENTS.privacy_policy,
];

function cleanIpAddress(raw: string | null | undefined): string | null {
     if (!raw) return null;
     const ip = raw.split(",")[0]?.trim().replace(/^::ffff:/, "");
     if (!ip) return null;
     const isIpv4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(ip);
     const isIpv6 = /^[0-9a-fA-F:]+$/.test(ip) && ip.includes(":");
     return isIpv4 || isIpv6 ? ip : null;
}

export async function getClientInfo() {
     const headersList = await headers();
     const forwardedFor = headersList.get("x-forwarded-for");
     const realIp = headersList.get("x-real-ip");
     return {
          ipAddress: cleanIpAddress(forwardedFor || realIp),
          userAgent: headersList.get("user-agent"),
     };
}

/* Crée la ligne de version si elle n'existe pas et s'assure qu'elle est active. */
export async function ensureAgreement(doc: LegalDocument) {
     await db
          .insert(agreements)
          .values({
               type: doc.type,
               version: doc.version,
               title: doc.title,
               effectiveAt: new Date(),
               isActive: true,
          })
          .onConflictDoNothing({ target: [agreements.type, agreements.version] });

     const [row] = await db
          .select()
          .from(agreements)
          .where(and(eq(agreements.type, doc.type), eq(agreements.version, doc.version)))
          .limit(1);

     if (row && !row.isActive) {
          await db
               .update(agreements)
               .set({ isActive: true, updatedAt: new Date() })
               .where(eq(agreements.id, row.id));
     }

     return row;
}

export async function acceptDocumentsForUser(
     userId: string,
     docs: LegalDocument[],
     metaData: Record<string, unknown> = {},
) {
     const { ipAddress, userAgent } = await getClientInfo();

     for (const doc of docs) {
          const agreement = await ensureAgreement(doc);
          if (!agreement) continue;

          await db.insert(userAgreements).values({
               userId,
               agreementId: agreement.id,
               agreementVersion: doc.version,
               status: "accepted",
               acceptedAt: new Date(),
               ipAddress,
               userAgent,
               meta_data: metaData,
          });
     }
}

export type LegalStatus = {
     accepted: Record<string, boolean>;
     required: { type: string; version: string; title: string }[];
     needsAcceptance: boolean;
};

export async function getLegalStatus(userId: string): Promise<LegalStatus> {
     const accepted: Record<string, boolean> = {};
     const required: LegalStatus["required"] = [];

     for (const doc of CONSENT_REQUIRED_DOCUMENTS) {
          const [row] = await db
               .select({ id: userAgreements.id })
               .from(userAgreements)
               .innerJoin(agreements, eq(userAgreements.agreementId, agreements.id))
               .where(
                    and(
                         eq(userAgreements.userId, userId),
                         eq(userAgreements.status, "accepted"),
                         eq(agreements.type, doc.type),
                         eq(agreements.version, doc.version),
                    ),
               )
               .limit(1);

          const isAccepted = Boolean(row);
          accepted[doc.type] = isAccepted;
          if (!isAccepted) {
               required.push({ type: doc.type, version: doc.version, title: doc.title });
          }
     }

     return { accepted, required, needsAcceptance: required.length > 0 };
}

export async function getConsentHistory(userId: string) {
     return db
          .select({
               id: userAgreements.id,
               type: agreements.type,
               version: userAgreements.agreementVersion,
               title: agreements.title,
               status: userAgreements.status,
               acceptedAt: userAgreements.acceptedAt,
               revokedAt: userAgreements.revokedAt,
               createdAt: userAgreements.createdAt,
               metadata: userAgreements.meta_data,
          })
          .from(userAgreements)
          .innerJoin(agreements, eq(userAgreements.agreementId, agreements.id))
          .where(eq(userAgreements.userId, userId))
          .orderBy(desc(userAgreements.createdAt))
          .limit(100);
}
