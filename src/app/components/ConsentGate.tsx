"use client";

import React from "react";
import { LogOut, ShieldCheck } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { toast } from "react-toastify";
import { Checkbox } from "./Checkbox";
import LegalModal from "./LegalModal";
import { PRIVACY_DOCUMENT, TERMS_DOCUMENT } from "@/content/legal";

/* Vérifie que l'utilisateur connecté a accepté la version en cours des CGU
   et de la politique de confidentialité. Sinon, il doit accepter pour continuer. */
const ConsentGate = () => {
     // useSession ne redirige pas les visiteurs non connectés (contrairement à useAuth).
     const { status } = useSession();
     const [open, setOpen] = React.useState(false);
     const [checked, setChecked] = React.useState(false);
     const [saving, setSaving] = React.useState(false);
     const [checking, setChecking] = React.useState(false);

     const checkStatus = React.useCallback(async () => {
          if (status !== "authenticated") {
               setOpen(false);
               return;
          }

          setChecking(true);
          try {
               const res = await fetch("/api/legal/status", { cache: "no-store" });
               if (!res.ok) return;
               const data: { needsAcceptance?: boolean } = await res.json();
               if (data.needsAcceptance) {
                    setChecked(false);
                    setOpen(true);
               }
          } catch {
               // On ne bloque pas la navigation si la vérification échoue.
          } finally {
               setChecking(false);
          }
     }, [status]);

     React.useEffect(() => {
          checkStatus();
     }, [checkStatus]);

     const handleAccept = async () => {
          if (!checked || saving) return;
          setSaving(true);
          try {
               const res = await fetch("/api/legal/accept", { method: "POST" });
               const data = await res.json().catch(() => ({}));
               if (!res.ok) {
                    throw new Error(data.error || "Impossible d'enregistrer votre accord.");
               }
               setOpen(false);
               toast.success("Merci, votre accord est enregistré.");
               window.dispatchEvent(new CustomEvent("krono:consent-updated"));
          } catch (error) {
               toast.error(error instanceof Error ? error.message : "Impossible d'enregistrer votre accord.");
          } finally {
               setSaving(false);
          }
     };

     if (checking && !open) return null;

     return (
          <LegalModal
               documents={[TERMS_DOCUMENT, PRIVACY_DOCUMENT]}
               title="Mise à jour de nos conditions"
               isOpen={open}
               setIsOpen={setOpen}
               closeOnBackdrop={false}
               hideClose
               footer={
                    <>
                         <p className="text-[13px] leading-snug text-krono-gray-200/70">
                              Ces documents ont été mis à jour. Pour continuer à utiliser Kröno, merci de les lire et de les accepter.
                         </p>
                         <label className="flex items-start gap-2.5 text-[14px] text-krono-gray-200 cursor-pointer">
                              <span className="mt-0.5">
                                   <Checkbox
                                        check={checked}
                                        onCheck={setChecked}
                                        checkedClassName="bg-krono-emerald-500 border-krono-emerald-500"
                                        unCheckClassName="bg-transparent border-krono-gray-500/60"
                                   />
                              </span>
                              <span>
                                   J&apos;ai lu et j&apos;accepte les conditions générales d&apos;utilisation et la politique de confidentialité.
                              </span>
                         </label>
                         <div className="flex flex-row max-sm:flex-col items-center justify-between gap-3">
                              <button
                                   type="button"
                                   onClick={() => signOut({ callbackUrl: "/" })}
                                   className="flex flex-row items-center gap-1.5 text-[14px] text-krono-gray-200/80 hover:text-krono-white cursor-pointer transition-colors"
                              >
                                   <LogOut size={16} strokeWidth={2} />
                                   Se déconnecter
                              </button>
                              <button
                                   type="button"
                                   onClick={handleAccept}
                                   disabled={!checked || saving}
                                   className="button w-fit max-sm:w-full flex flex-row items-center justify-center gap-2 px-4 py-2 rounded-xl text-[15px] font-medium text-krono-white bg-krono-emerald-500/85 hover:bg-krono-emerald-500 cursor-pointer transition-colors disabled:opacity-45 disabled:pointer-events-none"
                              >
                                   <ShieldCheck size={17} strokeWidth={2} />
                                   {saving ? "Enregistrement…" : "J'accepte"}
                              </button>
                         </div>
                    </>
               }
          />
     );
};

export default ConsentGate;
