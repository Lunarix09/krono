'use client'
import React from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify'
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Loader2, Mail, RotateCw, ShieldCheck } from 'lucide-react';
import Wrapper from '../components/Wrapper';
import { OTG } from '../components/OTG';
import { RESET_CODE_LENGTH } from '@/utils/password';

const emailRegex = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+.-]*)([A-Za-z0-9_+-])@([A-Za-z0-9][\w-]*\.)+[A-Za-z]{2,}$/;

const cardClass = "flex w-full max-w-md flex-col gap-5 rounded-3xl border border-krono-navy-700/10 bg-gray-100 p-8 shadow-xl shadow-black/30 max-[425px]:p-5";
const headingClass = "text-center font-bricolage_grotesque text-[22px] font-medium text-krono-indigo-900";
const subTextClass = "text-center text-[14px] leading-relaxed text-krono-indigo-900/70";
const labelClass = "mb-1.5 flex items-center gap-1.5 text-[15px] font-normal text-krono-indigo-900/90";
const inputClass = "w-full rounded-xl border-[1.8px] border-krono-navy-700/85 bg-white p-2.5 text-[16px] font-medium text-krono-indigo-900 outline-none transition placeholder:text-krono-indigo-900/35 focus:border-krono-navy-700 focus:ring-2 focus:ring-krono-navy-700/15 disabled:cursor-not-allowed disabled:opacity-50";
const buttonClass = "flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-krono-navy-700 px-4 py-2.5 text-[16px] font-medium text-white transition-colors duration-200 hover:bg-krono-navy-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50";
const linkClass = "inline-flex items-center justify-center gap-1.5 text-[14px] text-krono-indigo-900/70 transition-colors hover:text-krono-navy-700";

export default function Page() {
     const router = useRouter();
     const [email, setEmail] = React.useState<string>('');
     const [loading, setLoading] = React.useState<boolean>(false);
     const [sent, setSent] = React.useState<boolean>(false);
     const [coolDown, setCoolDown] = React.useState<number>(0);
     const [verificationCode, setVerificationCode] = React.useState<string>('');
     const [codeError, setCodeError] = React.useState<boolean>(false);

     const validateEmail = (value: string): boolean => emailRegex.test(value);

     // Envoie (ou renvoie) le code de vérification par email.
     const requestCode = async (): Promise<boolean> => {
          if (!validateEmail(email)) {
               toast.error("Entrez une adresse email valide.");
               return false;
          }

          const loadingToast = toast.loading("Envoi du code...");
          try {
               const res = await fetch('/api/auth/forgot-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email }),
               });

               const data = await res.json().catch(() => ({}));

               if (!res.ok || !data.success) {
                    toast.update(loadingToast, {
                         render: data.error || data.message || "Erreur lors de l'envoi.",
                         type: "error",
                         isLoading: false,
                         autoClose: 5000,
                         closeButton: true,
                    });
                    return false;
               }

               setVerificationCode("");
               setCodeError(false);
               setSent(true);
               setCoolDown(30);
               toast.update(loadingToast, {
                    render: "Code envoyé ! Vérifiez votre boîte email.",
                    type: "success",
                    isLoading: false,
                    autoClose: 4000,
                    closeButton: true,
               });
               return true;
          } catch (error) {
               console.error("Forgot password error:", error);
               toast.update(loadingToast, {
                    render: "Impossible d'envoyer le code pour le moment.",
                    type: "error",
                    isLoading: false,
                    autoClose: 5000,
                    closeButton: true,
               });
               return false;
          }
     }

     const handleRequestCode = async (e: React.FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          if (loading) return;
          setLoading(true);
          try {
               await requestCode();
          } finally {
               setLoading(false);
          }
     }

     const handleResend = async () => {
          if (loading || coolDown > 0) return;
          setLoading(true);
          try {
               await requestCode();
          } finally {
               setLoading(false);
          }
     }

     const handleSubmitCode = async (e: React.FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          if (loading) return;

          if (verificationCode.length !== RESET_CODE_LENGTH) {
               setCodeError(true);
               toast.error(`Entrez les ${RESET_CODE_LENGTH} caractères du code.`);
               return;
          }

          setLoading(true);
          const loadingToast = toast.loading("Vérification du code...");

          try {
               const res = await fetch('/api/auth/forgot-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, verificationCode }),
               });

               const data = await res.json().catch(() => ({}));

               if (!res.ok || !data.success || !data.token) {
                    setCodeError(true);
                    setVerificationCode("");
                    toast.update(loadingToast, {
                         render: data.error || "Code de vérification incorrect ou expiré.",
                         type: "error",
                         isLoading: false,
                         autoClose: 5000,
                         closeButton: true,
                    });
                    return;
               }

               setCodeError(false);
               toast.update(loadingToast, {
                    render: data.message || "Code vérifié !",
                    type: "success",
                    isLoading: false,
                    autoClose: 2500,
                    closeButton: true,
               });
               router.push(`/forgot-password/${encodeURIComponent(data.token)}`);
          } catch (error) {
               console.error("Verification code error:", error);
               toast.update(loadingToast, {
                    render: "Impossible de vérifier le code pour le moment.",
                    type: "error",
                    isLoading: false,
                    autoClose: 5000,
                    closeButton: true,
               });
          } finally {
               setLoading(false);
          }
     }

     React.useEffect(() => {
          if (coolDown <= 0) return;
          const interval = setInterval(() => {
               setCoolDown((current) => (current > 0 ? current - 1 : 0));
          }, 1000);
          return () => clearInterval(interval);
     }, [coolDown > 0]);

     return (
          <Wrapper>
               <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-3 py-6 font-dm_sans">
                    <h1 className="text-center font-bricolage_grotesque text-3xl font-medium text-krono-white">
                         Mot de passe oublié ?
                    </h1>

                    <div className={cardClass}>
                         {!sent ? (
                              <form onSubmit={handleRequestCode} noValidate className="flex flex-col gap-4">
                                   <div className="flex flex-col gap-1.5">
                                        <h2 className={headingClass}>Saisissez votre adresse email.</h2>
                                        <p className={subTextClass}>
                                             Nous vous envoyons un code à {RESET_CODE_LENGTH} caractères, valable 1 heure.
                                        </p>
                                   </div>

                                   <label htmlFor="Email" className="flex flex-col">
                                        <span className={labelClass}>
                                             <Mail size={16} strokeWidth={1.5} aria-hidden="true" />
                                             Email <span className="font-bold text-red-400">*</span>
                                        </span>
                                        <input
                                             type="email"
                                             name="email"
                                             id="Email"
                                             required
                                             autoComplete="email"
                                             autoFocus
                                             placeholder="ex: user@domaine.com"
                                             className={inputClass}
                                             value={email}
                                             onChange={(e) => setEmail(e.target.value.trim())}
                                             disabled={loading}
                                        />
                                   </label>

                                   <button type="submit" disabled={loading} className={`${buttonClass} mt-2`}>
                                        {loading ? (
                                             <>
                                                  <Loader2 size={17} strokeWidth={2} className="animate-spin" aria-hidden="true" />
                                                  Envoi en cours...
                                             </>
                                        ) : (
                                             <>
                                                  Envoyer
                                                  <ArrowRight size={17} strokeWidth={2} aria-hidden="true" />
                                             </>
                                        )}
                                   </button>

                                   <p className="flex items-start gap-2 text-[13px] leading-relaxed text-krono-indigo-900/65">
                                        <ShieldCheck size={15} strokeWidth={1.7} className="mt-0.5 shrink-0 text-krono-emerald-600" aria-hidden="true" />
                                        Le code expire après 1 heure. Aucun mot de passe n&apos;est demandé ici.
                                   </p>
                              </form>
                         ) : (
                              <form onSubmit={handleSubmitCode} noValidate className="flex flex-col gap-4">
                                   <div className="flex flex-col gap-1.5">
                                        <h2 className={headingClass}>Saisissez le code de vérification.</h2>
                                        <p className={subTextClass}>
                                             Code envoyé à{" "}
                                             <span className="font-medium text-krono-indigo-900">{email}</span>.
                                        </p>
                                   </div>

                                   <div className="flex flex-col gap-2">
                                        <span className="text-center text-[15px] font-normal text-krono-indigo-900/90">
                                             Code de vérification <span className="font-bold text-red-400">*</span>
                                        </span>
                                        <OTG
                                             otgLength={RESET_CODE_LENGTH}
                                             value={verificationCode}
                                             onChange={(code) => {
                                                  setVerificationCode(code);
                                                  if (codeError) setCodeError(false);
                                             }}
                                             disabled={loading}
                                             loading={loading}
                                             error={codeError}
                                             autoFocus
                                             id="codeNumber"
                                             label="Code de vérification"
                                        />
                                        <span className={`text-center text-[13px] ${codeError ? "text-krono-red-500" : "text-krono-indigo-900/60"}`}>
                                             {codeError
                                                  ? "Le code ne correspond pas ou a expiré. Vérifiez-le ou demandez-en un nouveau."
                                                  : `${verificationCode.length}/${RESET_CODE_LENGTH} caractères saisis. Vous pouvez coller le code.`}
                                        </span>
                                   </div>

                                   <button
                                        type="submit"
                                        disabled={loading || verificationCode.length !== RESET_CODE_LENGTH}
                                        className={`${buttonClass} mt-1`}
                                   >
                                        {loading ? (
                                             <>
                                                  <Loader2 size={17} strokeWidth={2} className="animate-spin" aria-hidden="true" />
                                                  Vérification...
                                             </>
                                        ) : (
                                             "Vérifier le code"
                                        )}
                                   </button>

                                   <div className="flex flex-col items-center gap-2 text-[13.5px]">
                                        <button
                                             type="button"
                                             disabled={coolDown > 0 || loading}
                                             onClick={handleResend}
                                             className={`inline-flex items-center gap-1.5 transition-colors duration-200 ${
                                                  coolDown > 0 || loading
                                                       ? "cursor-not-allowed text-krono-indigo-900/35"
                                                       : "cursor-pointer text-krono-indigo-900/75 hover:text-krono-navy-700"
                                             }`}
                                        >
                                             <RotateCw size={14} strokeWidth={1.8} aria-hidden="true" />
                                             {coolDown > 0 ? `Renvoyer le code (${coolDown}s)` : "Renvoyer le code"}
                                        </button>
                                        <button
                                             type="button"
                                             disabled={loading}
                                             onClick={() => {
                                                  setSent(false);
                                                  setVerificationCode("");
                                                  setCodeError(false);
                                                  setCoolDown(0);
                                             }}
                                             className="cursor-pointer text-krono-indigo-900/60 underline underline-offset-4 transition-colors hover:text-krono-navy-700 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                             Utiliser une autre adresse email
                                        </button>
                                   </div>
                              </form>
                         )}

                         <Link href="/" className={`${linkClass} border-t border-krono-navy-700/10 pt-4`}>
                              <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" />
                              Retour à la connexion
                         </Link>
                    </div>
               </div>
          </Wrapper>
     )
}
