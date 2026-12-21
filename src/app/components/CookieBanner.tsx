"use client";

import React from "react";
import { Cookie } from "lucide-react";
import LegalModal, { LEGAL_CLOSE_CLASSNAME } from "./LegalModal";
import {
     COOKIE_CONSENT_KEY,
     COOKIE_CONSENT_MAX_AGE,
     COOKIE_DOCUMENT,
     parseCookieConsent,
     type CookieConsent,
} from "@/content/legal";

const CookieBanner = () => {
     const [visible, setVisible] = React.useState(false);
     const [ready, setReady] = React.useState(false);

     React.useEffect(() => {
          const stored = parseCookieConsent(window.localStorage.getItem(COOKIE_CONSENT_KEY));
          if (!stored) {
               setVisible(true);
          }
          setReady(true);
     }, []);

     const saveChoice = async (analytics: boolean) => {
          const consent: CookieConsent = {
               version: COOKIE_DOCUMENT.version,
               necessary: true,
               analytics,
               date: new Date().toISOString(),
          };

          try {
               window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(consent));
               document.cookie = `${COOKIE_CONSENT_KEY}=${encodeURIComponent(JSON.stringify(consent))}; path=/; max-age=${COOKIE_CONSENT_MAX_AGE}; samesite=lax`;
          } catch {
               // Le stockage peut être bloqué : le choix vaut pour la visite en cours.
          }

          setVisible(false);
          window.dispatchEvent(new CustomEvent("krono:consent-updated", { detail: consent }));

          try {
               await fetch("/api/consent/cookie", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ analytics }),
               });
          } catch {
               // Pas connecté ou serveur indisponible : le choix reste dans le navigateur.
          }
     };

     if (!ready || !visible) return null;

     return (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[94vw] max-w-3xl">
               <div className="relative isolate flex flex-col md:flex-row md:items-center gap-4 p-4 rounded-2xl font-dm_sans text-krono-gray-200 border border-krono-white/12 bg-krono-navy-900/75 backdrop-blur-2xl shadow-2xl shadow-black/50 overflow-hidden">
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-krono-white/35 to-transparent" />
                    <div className="shrink-0 p-2 rounded-xl bg-krono-amber-400/20 text-krono-amber-400">
                         <Cookie size={22} strokeWidth={2} />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                         <div className="text-[15px] font-medium font-bricolage_grotesque text-krono-white">Cookies et mesure d&apos;audience</div>
                         <p className="text-[14px] leading-snug text-krono-gray-200/80">
                              Kröno utilise des cookies essentiels pour la session et la sécurité. Avec votre accord, nous pouvons aussi mesurer l&apos;audience pour améliorer le service.{" "}
                              <LegalModal
                                   document={COOKIE_DOCUMENT}
                                   closeBtnClassName={LEGAL_CLOSE_CLASSNAME}
                                   buttonClassName="inline"
                                   buttonContent={
                                        <span className="underline underline-offset-2 hover:text-krono-white cursor-pointer">En savoir plus</span>
                                   }
                              />
                         </p>
                    </div>

                    <div className="shrink-0 flex flex-row max-sm:flex-col items-center gap-2">
                         <button
                              type="button"
                              onClick={() => saveChoice(false)}
                              className="w-full sm:w-auto px-3 py-2 rounded-xl text-[14px] font-medium text-krono-gray-200 hover:text-krono-white border border-krono-white/15 hover:border-krono-white/30 bg-krono-white/5 hover:bg-krono-white/10 cursor-pointer transition-colors"
                         >
                              Essentiels seulement
                         </button>
                         <button
                              type="button"
                              onClick={() => saveChoice(true)}
                              className="button w-full sm:w-auto px-4 py-2 rounded-xl text-[14px] font-medium text-krono-white bg-krono-emerald-500/85 hover:bg-krono-emerald-500 cursor-pointer transition-colors"
                         >
                              Tout accepter
                         </button>
                    </div>
               </div>
          </div>
     );
};

export default CookieBanner;
