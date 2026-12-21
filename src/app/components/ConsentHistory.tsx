"use client";

import React from "react";
import { History } from "lucide-react";

type ConsentRow = {
     id: string;
     type: string;
     version: string;
     title: string;
     status: "accepted" | "rejected" | "revoked" | string;
     acceptedAt: string | null;
     revokedAt: string | null;
     createdAt: string;
     metadata: Record<string, unknown> | null;
};

const TYPE_LABELS: Record<string, string> = {
     terms_of_service: "Conditions générales d'utilisation",
     privacy_policy: "Politique de confidentialité",
     cookie_policy: "Cookies",
     ai_data_processing: "Traitement IA",
     marketplace_terms: "Conditions marketplace",
     other: "Autre",
};

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
     accepted: { label: "Accepté", className: "bg-krono-emerald-500/15 text-krono-emerald-600" },
     rejected: { label: "Refusé", className: "bg-krono-red-500/15 text-krono-red-500" },
     revoked: { label: "Retiré", className: "bg-krono-gray-500/20 text-krono-navy-700/70" },
};

function formatConsentDate(value: string | null) {
     if (!value) return "—";
     const date = new Date(value);
     if (Number.isNaN(date.getTime())) return "—";
     return date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

/* Historique des consentements de l'utilisateur connecté (CGU, confidentialité, cookies). */
const ConsentHistory: React.FC<{ className?: string }> = ({ className }) => {
     const [rows, setRows] = React.useState<ConsentRow[]>([]);
     const [loading, setLoading] = React.useState(true);
     const [error, setError] = React.useState<string | null>(null);

     const load = React.useCallback(async () => {
          try {
               const res = await fetch("/api/account/consents", { cache: "no-store" });
               if (!res.ok) {
                    const data = await res.json().catch(() => ({}));
                    throw new Error(data.error || "Historique indisponible.");
               }
               const data: { consents?: ConsentRow[] } = await res.json();
               setRows(Array.isArray(data.consents) ? data.consents : []);
               setError(null);
          } catch (err) {
               setError(err instanceof Error ? err.message : "Historique indisponible.");
          } finally {
               setLoading(false);
          }
     }, []);

     React.useEffect(() => {
          load();
          const onUpdate = () => load();
          window.addEventListener("krono:consent-updated", onUpdate);
          return () => window.removeEventListener("krono:consent-updated", onUpdate);
     }, [load]);

     return (
          <div className={`w-full flex flex-col gap-2 p-2 text-[16px] rounded-xl bg-krono-white/80 backdrop-blur-[2px] ${className ?? ""}`}>
               <div className="flex justify-start items-center gap-2 text-[17px] font-medium font-bricolage_grotesque">
                    <div className="p-1.5 bg-krono-violet-500/20 backdrop-blur-[1px] rounded-lg">
                         <History size={20} strokeWidth={2} />
                    </div>
                    Historique des consentements
               </div>

               {loading ? (
                    <p className="text-[15px] text-krono-navy-700/70">Chargement de l&apos;historique…</p>
               ) : error ? (
                    <p className="text-[15px] text-krono-navy-700/70">{error}</p>
               ) : rows.length === 0 ? (
                    <p className="text-[15px] text-krono-navy-700/70">
                         Aucun consentement enregistré pour le moment.
                    </p>
               ) : (
                    <ul className="flex flex-col divide-y divide-krono-navy-800/10">
                         {rows.map((row) => {
                              const status = STATUS_LABELS[row.status] ?? { label: row.status, className: "bg-krono-gray-500/20 text-krono-navy-700/70" };
                              const date = row.acceptedAt ?? row.createdAt;
                              const cookieChoice = row.type === "cookie_policy" && row.metadata && typeof row.metadata.analytics === "boolean"
                                   ? (row.metadata.analytics ? "Mesure d'audience acceptée" : "Essentiels seulement")
                                   : null;
                              return (
                                   <li key={row.id} className="flex flex-row max-[420px]:flex-col justify-between items-start gap-2 py-2 text-[15px]">
                                        <div className="flex flex-col gap-0.5 min-w-0">
                                             <span className="font-medium text-krono-navy-800/90">
                                                  {TYPE_LABELS[row.type] ?? row.title ?? row.type}
                                             </span>
                                             <span className="text-[13.5px] text-krono-navy-700/65">
                                                  Version {row.version} · {formatConsentDate(date)}
                                                  {cookieChoice ? ` · ${cookieChoice}` : ""}
                                             </span>
                                        </div>
                                        <span className={`shrink-0 px-2 py-0.5 rounded-full text-[12.5px] font-medium ${status.className}`}>
                                             {status.label}
                                        </span>
                                   </li>
                              );
                         })}
                    </ul>
               )}
          </div>
     );
};

export default ConsentHistory;
