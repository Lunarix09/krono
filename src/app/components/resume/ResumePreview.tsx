"use client";

import React from "react";
import { Check, Copy, Download, FileText, Link2, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { ResumeRenderer, type ResumeData } from "./ResumeRenderer";
import { countResumePages, generateResumePdf } from "@/utils/resumePdf";

interface ResumePreviewProps {
     data: ResumeData;
     documentId?: string;
     className?: string;
}

type PdfLinkInfo = {
     url: string;
     token?: string;
     fileName?: string;
     pageCount?: number;
     viewsCount?: number;
};

/* Aperçu du CV avec le modèle et le thème choisis.
   Affiche aussi le nombre de pages et génère le PDF texte stocké en base. */
const ResumePreview: React.FC<ResumePreviewProps> = ({ data, documentId, className }) => {
     const resumeRef = React.useRef<HTMLDivElement | null>(null);
     const [pages, setPages] = React.useState<number | null>(null);
     const [busy, setBusy] = React.useState(false);
     const [info, setInfo] = React.useState<PdfLinkInfo | null>(null);
     const [copied, setCopied] = React.useState(false);

     const dataKey = JSON.stringify(data);

     React.useEffect(() => {
          let cancelled = false;
          setPages(null);
          const timer = setTimeout(async () => {
               try {
                    const parsed = JSON.parse(dataKey) as ResumeData;
                    const count = await countResumePages(parsed);
                    if (!cancelled) setPages(count);
               } catch {
                    if (!cancelled) setPages(1);
               }
          }, 350);
          return () => {
               cancelled = true;
               clearTimeout(timer);
          };
     }, [dataKey]);

     React.useEffect(() => {
          if (!documentId) {
               setInfo(null);
               return;
          }
          let cancelled = false;
          (async () => {
               try {
                    const res = await fetch(`/api/documents/pdf?documentId=${encodeURIComponent(documentId)}`, { cache: "no-store" });
                    if (!res.ok) return;
                    const result = await res.json();
                    if (!cancelled && result?.url) setInfo(result);
               } catch {
                    // Pas de PDF existant : rien à afficher.
               }
          })();
          return () => {
               cancelled = true;
          };
     }, [documentId]);

     const linkUrl = info?.url
          ? typeof window !== "undefined"
               ? `${window.location.origin}${info.url}`
               : info.url
          : "";

     const handleDownload = async () => {
          if (!documentId) {
               toast.info("Le PDF et le lien recruteur seront générés à la création du CV.");
               return;
          }
          if (busy) return;
          setBusy(true);
          try {
               const current = JSON.parse(dataKey) as ResumeData;
               const { blob, fileName, pageCount } = await generateResumePdf(current);

               const form = new FormData();
               form.append("file", blob, fileName);
               form.append("documentId", documentId);
               form.append("pageCount", String(pageCount));

               const res = await fetch("/api/documents/pdf", { method: "POST", body: form });
               const result = await res.json().catch(() => ({}));
               if (!res.ok) {
                    throw new Error(result.error || "Impossible d'enregistrer le PDF.");
               }

               setInfo(result);

               const objectUrl = URL.createObjectURL(blob);
               const anchor = document.createElement("a");
               anchor.href = objectUrl;
               anchor.download = fileName;
               document.body.appendChild(anchor);
               anchor.click();
               anchor.remove();
               setTimeout(() => URL.revokeObjectURL(objectUrl), 2000);

               toast.success("PDF généré, enregistré et téléchargé.");
          } catch (error) {
               toast.error(error instanceof Error ? error.message : "Erreur lors de la génération du PDF.");
          } finally {
               setBusy(false);
          }
     };

     const handleCopyLink = async () => {
          if (!linkUrl) return;
          try {
               await navigator.clipboard.writeText(linkUrl);
               setCopied(true);
               toast.success("Lien recruteur copié.");
               setTimeout(() => setCopied(false), 2000);
          } catch {
               toast.error("Impossible de copier le lien.");
          }
     };

     return (
          <div className={`w-full flex flex-col gap-3 ${className ?? ""}`}>
               <div className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-3 p-2.5 rounded-2xl bg-krono-navy-700/62 border-[1.3px] border-krono-navy-700/90">
                    <div className="flex items-center gap-2">
                         <div className="p-2 rounded-lg bg-cyan-400/25 text-cyan-400">
                              <FileText size={18} strokeWidth={1.5} />
                         </div>
                         <div>
                              <div className="text-[15px] font-medium text-krono-white">Aperçu du CV</div>
                              <div className="text-[13px] text-krono-gray-200/70">
                                   {pages === null ? "Calcul du nombre de pages…" : `Ce CV occupe ${pages} page${pages > 1 ? "s" : ""}.`}
                              </div>
                         </div>
                    </div>

                    <button
                         type="button"
                         onClick={handleDownload}
                         disabled={busy || !documentId}
                         title={documentId ? "Génère le PDF texte, l'enregistre et le télécharge" : "Disponible après la création du CV"}
                         className="w-full md:w-fit flex justify-center items-center gap-2 text-[14px] font-medium px-3 py-2 rounded-xl bg-green-300/25 hover:bg-green-400/40 border-[1.3px] border-transparent hover:border-green-400/80 text-green-300 hover:text-white cursor-pointer button disabled:opacity-50 disabled:pointer-events-none"
                    >
                         {busy ? <Loader2 size={17} className="animate-spin" /> : <Download size={17} strokeWidth={1.8} />}
                         {busy ? "Génération…" : "Télécharger le PDF"}
                    </button>
               </div>

               {info?.url && (
                    <div className="w-full flex flex-col md:flex-row md:items-center gap-2 p-2.5 rounded-2xl bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700/90 text-[13px]">
                         <div className="flex items-center gap-2 text-krono-gray-200/80 shrink-0">
                              <Link2 size={16} strokeWidth={1.8} /> Lien recruteur :
                         </div>
                         <code className="min-w-0 flex-1 truncate text-cyan-300/90 select-all">{linkUrl}</code>
                         <div className="flex items-center gap-2 shrink-0">
                              <span className="text-krono-gray-200/60">
                                   {info.viewsCount ?? 0} consultation{(info.viewsCount ?? 0) > 1 ? "s" : ""}
                              </span>
                              <button
                                   type="button"
                                   onClick={handleCopyLink}
                                   className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-cyan-400/15 hover:bg-cyan-400/25 text-cyan-300 border-[1.3px] border-cyan-400/40 cursor-pointer button"
                              >
                                   {copied ? <Check size={15} /> : <Copy size={15} />}
                                   {copied ? "Copié" : "Copier"}
                              </button>
                         </div>
                    </div>
               )}

               <div className="w-full flex justify-center bg-krono-navy-1000/40 rounded-2xl p-2 md:p-4 overflow-auto">
                    <div className="w-full max-w-[820px] flex flex-col items-center gap-3">
                         <ResumeRenderer data={data} ref={resumeRef} isEditing={true} />
                    </div>
               </div>
          </div>
     );
};

export default ResumePreview;
