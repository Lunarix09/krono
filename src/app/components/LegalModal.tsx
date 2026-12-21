"use client";

import React from "react";
import { Cookie, FileText, ShieldCheck, X } from "lucide-react";
import Modal from "./Modal";
import type { LegalAgreementType, LegalDocument } from "@/content/legal";

const DOC_STYLES: Record<LegalAgreementType, { icon: React.ComponentType<{ size?: number; strokeWidth?: number }>; accent: string }> = {
     terms_of_service: { icon: FileText, accent: "bg-krono-emerald-500/20 text-krono-emerald-500" },
     privacy_policy: { icon: ShieldCheck, accent: "bg-krono-blue-500/20 text-krono-blue-500" },
     cookie_policy: { icon: Cookie, accent: "bg-krono-amber-400/20 text-krono-amber-400" },
};

export const LEGAL_CLOSE_CLASSNAME = "absolute top-3 right-3 z-10 flex items-center justify-center w-9 h-9 rounded-full bg-krono-navy-700/70 text-krono-gray-200 hover:text-krono-white hover:bg-krono-navy-700 cursor-pointer transition-colors";
export const LEGAL_PANEL_CLASSNAME = "w-[92vw] max-w-3xl h-[82vh] max-h-[760px] flex flex-col font-dm_sans text-krono-gray-200 bg-krono-navy-900 border border-krono-navy-700 rounded-2xl overflow-hidden shadow-2xl shadow-black/40";

interface LegalModalProps {
     /** Un seul document, ou plusieurs documents affichés à la suite. */
     document?: LegalDocument;
     documents?: LegalDocument[];
     /** Contenu du bouton qui ouvre le modal. Sans bouton, utilise isOpen. */
     buttonContent?: React.ReactNode;
     buttonClassName?: string;
     closeBtnClassName?: string;
     isOpen?: boolean;
     setIsOpen?: (isOpen: boolean) => void;
     /** Contenu fixe en bas du panneau (ex : bouton d'acceptation). */
     footer?: React.ReactNode;
     /** Titre personnalisé dans l'en-tête. */
     title?: string;
     closeOnBackdrop?: boolean;
     hideClose?: boolean;
}

export const LegalModal: React.FC<LegalModalProps> = ({
     document,
     documents,
     buttonContent,
     buttonClassName,
     closeBtnClassName,
     isOpen,
     setIsOpen,
     footer,
     title,
     closeOnBackdrop = true,
     hideClose = false,
}) => {
     const docs = documents ?? (document ? [document] : []);
     if (docs.length === 0) return null;

     const primary = docs[0];
     const { icon: Icon, accent } = DOC_STYLES[primary.type];
     const versions = Array.from(new Set(docs.map((doc) => doc.version))).join(" / ");
     const headerTitle = title ?? (docs.length === 1 ? primary.title : docs.map((doc) => doc.shortTitle).join(" & "));

     return (
          <Modal
               buttonContent={buttonContent}
               buttonClassName={buttonClassName}
               isOpen={isOpen}
               setIsOpen={setIsOpen}
               closeOnBackdrop={closeOnBackdrop}
               closeBtnClassName={closeBtnClassName ?? LEGAL_CLOSE_CLASSNAME}
               closeBtnContent={hideClose ? undefined : <X size={18} strokeWidth={2} />}
          >
               <div className={LEGAL_PANEL_CLASSNAME}>
                    <div className="shrink-0 flex items-start gap-3 p-5 pr-14 border-b border-krono-navy-700">
                         <div className={`shrink-0 p-2 rounded-xl ${accent}`}>
                              <Icon size={22} strokeWidth={2} />
                         </div>
                         <div className="flex flex-col gap-0.5">
                              <h2 className="text-[20px] font-medium font-bricolage_grotesque text-krono-white">{headerTitle}</h2>
                              <p className="text-[13px] text-krono-gray-500">
                                   Version {versions} · Dernière mise à jour : {primary.updatedAt}
                              </p>
                         </div>
                    </div>

                    <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-5 p-5">
                         {docs.map((doc) => (
                              <div key={doc.type} className="flex flex-col gap-5">
                                   {docs.length > 1 && (
                                        <h3 className="text-[18px] font-medium font-bricolage_grotesque text-krono-white border-l-2 border-krono-emerald-500 pl-3">
                                             {doc.title}
                                        </h3>
                                   )}
                                   {doc.sections.map((section) => (
                                        <section key={`${doc.type}-${section.title}`} className="flex flex-col gap-1.5">
                                             <h4 className="text-[17px] font-medium font-bricolage_grotesque text-krono-white">{section.title}</h4>
                                             {section.paragraphs.map((paragraph, i) => (
                                                  <p key={i} className="text-[15px] leading-relaxed text-krono-gray-200/90">{paragraph}</p>
                                             ))}
                                        </section>
                                   ))}
                              </div>
                         ))}
                    </div>

                    {footer && (
                         <div className="shrink-0 border-t border-krono-navy-700 bg-krono-navy-900/80 p-4 flex flex-col gap-3">
                              {footer}
                         </div>
                    )}
               </div>
          </Modal>
     );
};

export default LegalModal;
