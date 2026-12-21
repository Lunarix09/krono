"use client";

import React from "react";
import { CheckCircle2, Loader2, Mail, Send, X } from "lucide-react";
import Modal from "./Modal";
import Select from "./Select";
import { toast } from "react-toastify";
import { CONTACT_SUBJECTS } from "@/content/legal";

const MODAL_CLOSE_CLASSNAME = "absolute top-3 right-3 z-20 flex items-center justify-center w-9 h-9 rounded-full bg-krono-navy-700/70 text-krono-gray-200 hover:text-krono-white hover:bg-krono-navy-700 cursor-pointer transition-colors";
const FIELD_LABEL_CLASSNAME = "flex flex-col gap-1 text-[14px] text-krono-gray-200/80";
const FIELD_INPUT_CLASSNAME = "bg-krono-white/5 border-[1.5px] border-krono-white/12 rounded-xl p-2 text-[15px] text-krono-white placeholder:text-krono-gray-500/70 focus:border-krono-emerald-500/80 focus:bg-krono-white/8 focus:outline-0 transition-colors";
const EMAIL_REGEX = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)([A-Za-z0-9_+\-])@([A-Za-z0-9][\w-]*\.)+[A-Za-z]{2,}$/;

interface ContactModalProps {
     buttonContent?: React.ReactNode;
     buttonClassName?: string;
}

const ContactModal: React.FC<ContactModalProps> = ({ buttonContent, buttonClassName }) => {
     const [name, setName] = React.useState("");
     const [email, setEmail] = React.useState("");
     const [subject, setSubject] = React.useState(CONTACT_SUBJECTS[0]);
     const [message, setMessage] = React.useState("");
     const [website, setWebsite] = React.useState("");
     const [status, setStatus] = React.useState<"idle" | "sending" | "sent">("idle");

     const resetForm = () => {
          setName("");
          setEmail("");
          setSubject(CONTACT_SUBJECTS[0]);
          setMessage("");
          setWebsite("");
     };

     const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
          e.preventDefault();

          if (name.trim().length < 2) {
               toast.error("Entrez votre nom.");
               return;
          }
          if (!EMAIL_REGEX.test(email.trim())) {
               toast.error("Entrez une adresse email valide.");
               return;
          }
          if (message.trim().length < 10) {
               toast.error("Votre message doit contenir au moins 10 caractères.");
               return;
          }

          setStatus("sending");

          try {
               const res = await fetch("/api/contact", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                         name: name.trim(),
                         email: email.trim(),
                         subject,
                         message: message.trim(),
                         website,
                    }),
               });

               const data = await res.json().catch(() => ({}));

               if (!res.ok) {
                    throw new Error(data.error || "Impossible d'envoyer le message.");
               }

               resetForm();
               setStatus("sent");
               toast.success("Message envoyé. Nous vous répondrons rapidement.");
          } catch (error) {
               setStatus("idle");
               toast.error(error instanceof Error ? error.message : "Impossible d'envoyer le message.");
          }
     };

     return (
          <Modal
               buttonContent={buttonContent}
               buttonClassName={buttonClassName}
               closeBtnClassName={MODAL_CLOSE_CLASSNAME}
               closeBtnContent={<X size={18} strokeWidth={2} />}
          >
               <div className="relative isolate w-[92vw] max-w-xl max-h-[88vh] flex flex-col font-dm_sans text-krono-gray-200 rounded-3xl overflow-hidden border border-krono-white/12 bg-krono-navy-900/55 backdrop-blur-2xl shadow-2xl shadow-black/50">
                    {/* Reflets et halos du glass */}
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-krono-white/40 to-transparent" />
                    <div className="pointer-events-none absolute -top-24 -right-16 w-64 h-64 rounded-full bg-krono-amber-400/15 blur-3xl -z-10" />
                    <div className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-krono-emerald-500/15 blur-3xl -z-10" />
                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-size-[42px_42px] mask-[radial-gradient(ellipse_60%_60%_at_50%_0%,#000_85%,transparent_100%)] -z-10" />

                    <div className="shrink-0 flex items-start gap-3 p-5 pr-14 border-b border-krono-white/10">
                         <div className="shrink-0 p-2 rounded-xl bg-krono-amber-400/20 text-krono-amber-400 backdrop-blur-sm">
                              <Mail size={22} strokeWidth={2} />
                         </div>
                         <div className="flex flex-col gap-0.5">
                              <h2 className="text-[20px] font-medium font-bricolage_grotesque text-krono-white">Contact</h2>
                              <p className="text-[13px] text-krono-gray-200/70">Une question, un problème ou une idée ? Écrivez-nous.</p>
                         </div>
                    </div>

                    <div className="flex-1 min-h-0 overflow-y-auto p-5">
                         {status === "sent" ? (
                              <div className="flex flex-col items-center justify-center gap-4 text-center py-8">
                                   <div className="p-3 rounded-full bg-krono-emerald-500/20 text-krono-emerald-500">
                                        <CheckCircle2 size={34} strokeWidth={1.75} />
                                   </div>
                                   <div className="flex flex-col gap-1">
                                        <h3 className="text-[19px] font-medium font-bricolage_grotesque text-krono-white">Message envoyé</h3>
                                        <p className="text-[15px] text-krono-gray-200/80 max-w-sm">
                                             Merci, nous avons bien reçu votre message. Nous vous répondrons à l&apos;adresse indiquée.
                                        </p>
                                   </div>
                                   <button
                                        type="button"
                                        onClick={() => setStatus("idle")}
                                        className="mt-2 px-4 py-2 rounded-xl text-[14px] font-medium text-krono-white bg-krono-white/8 hover:bg-krono-white/12 border border-krono-white/12 cursor-pointer transition-colors"
                                   >
                                        Envoyer un autre message
                                   </button>
                              </div>
                         ) : (
                              <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
                                   <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-3">
                                        <label htmlFor="contact-name" className={FIELD_LABEL_CLASSNAME}>
                                             <span>Nom</span>
                                             <input
                                                  id="contact-name"
                                                  name="name"
                                                  type="text"
                                                  autoComplete="name"
                                                  placeholder="Votre nom"
                                                  value={name}
                                                  onChange={(e) => setName(e.target.value)}
                                                  disabled={status === "sending"}
                                                  className={FIELD_INPUT_CLASSNAME}
                                             />
                                        </label>

                                        <label htmlFor="contact-email" className={FIELD_LABEL_CLASSNAME}>
                                             <span>Email</span>
                                             <input
                                                  id="contact-email"
                                                  name="email"
                                                  type="email"
                                                  autoComplete="email"
                                                  placeholder="vous@exemple.com"
                                                  value={email}
                                                  onChange={(e) => setEmail(e.target.value.trim())}
                                                  disabled={status === "sending"}
                                                  className={FIELD_INPUT_CLASSNAME}
                                             />
                                        </label>
                                   </div>

                                   <div className={FIELD_LABEL_CLASSNAME}>
                                        <span>Sujet</span>
                                        <Select
                                             values={CONTACT_SUBJECTS}
                                             value={subject}
                                             onSelect={setSubject}
                                             dropdownClassName="w-full"
                                             triggerClassName="w-full flex justify-between items-center gap-2 bg-krono-white/5 border-[1.5px] border-krono-white/12 rounded-xl p-2 text-[15px] text-krono-white cursor-pointer"
                                             ulClassName="w-full left-0 bg-krono-navy-800/95 backdrop-blur-xl border-[1.5px] border-krono-white/12 rounded-xl p-1 shadow-xl shadow-black/40"
                                             liClassName="flex justify-between items-center px-2 py-1.5 rounded-lg text-krono-gray-200 hover:bg-krono-white/10 cursor-pointer"
                                             liSelectedClassName="flex justify-between items-center px-2 py-1.5 rounded-lg text-krono-white bg-krono-white/12 cursor-pointer"
                                        />
                                   </div>

                                   <label htmlFor="contact-message" className={FIELD_LABEL_CLASSNAME}>
                                        <span>Message</span>
                                        <textarea
                                             id="contact-message"
                                             name="message"
                                             rows={5}
                                             placeholder="Décrivez votre demande…"
                                             value={message}
                                             onChange={(e) => setMessage(e.target.value)}
                                             disabled={status === "sending"}
                                             className={`${FIELD_INPUT_CLASSNAME} resize-none`}
                                        />
                                   </label>

                                   {/* Champ piège anti-spam : invisible pour les humains */}
                                   <div className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
                                        <label htmlFor="contact-website">Site web</label>
                                        <input
                                             id="contact-website"
                                             name="website"
                                             type="text"
                                             tabIndex={-1}
                                             autoComplete="off"
                                             value={website}
                                             onChange={(e) => setWebsite(e.target.value)}
                                        />
                                   </div>

                                   <div className="flex flex-row max-sm:flex-col items-center justify-between gap-3 pt-1">
                                        <p className="text-[13px] leading-snug text-krono-gray-200/60">
                                             Vos informations servent uniquement à répondre à votre message.
                                        </p>
                                        <button
                                             type="submit"
                                             disabled={status === "sending"}
                                             className="button shrink-0 w-fit max-sm:w-full flex flex-row items-center justify-center gap-2 px-4 py-2 uppercase text-[15px] tracking-wider font-medium rounded-xl bg-krono-emerald-500/80 hover:bg-krono-emerald-500 text-krono-white cursor-pointer transition-all duration-200 disabled:opacity-60 disabled:pointer-events-none"
                                        >
                                             {status === "sending" ? "Envoi…" : "Envoyer"}
                                             {status === "sending"
                                                  ? <Loader2 size={17} strokeWidth={2} className="animate-spin" />
                                                  : <Send size={17} strokeWidth={2} />
                                             }
                                        </button>
                                   </div>
                              </form>
                         )}
                    </div>
               </div>
          </Modal>
     );
};

export default ContactModal;
