'use client'
import { useRouter, useParams } from 'next/navigation'
import { toast } from 'react-toastify'
import React from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft, CheckCircle2, Loader2, LockKeyhole } from 'lucide-react';
import Wrapper from '@/app/components/Wrapper';
import { PassWord } from '@/app/components/PassWord';
import { PasswordStrength } from '@/app/components/PasswordStrength';
import { evaluatePassword } from '@/utils/password';

const cardClass = "flex w-full max-w-md flex-col gap-5 rounded-3xl border border-krono-navy-700/10 bg-gray-100 p-8 shadow-xl shadow-black/30 max-[425px]:p-5";
const headingClass = "text-center font-bricolage_grotesque text-[22px] font-medium text-krono-indigo-900";
const subTextClass = "text-center text-[14px] leading-relaxed text-krono-indigo-900/70";
const inputClass = (hasError: boolean) =>
     `w-full rounded-xl border-[1.8px] bg-white p-2.5 pr-11 text-[16px] font-medium text-krono-indigo-900 outline-none transition placeholder:text-krono-indigo-900/35 disabled:cursor-not-allowed disabled:opacity-50 ${
          hasError
               ? "border-red-400 ring-2 ring-red-400/15"
               : "border-krono-navy-700/85 focus:border-krono-navy-700 focus:ring-2 focus:ring-krono-navy-700/15"
     }`;
const hideBtnClass = "absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center text-krono-indigo-900/45 transition-colors hover:text-krono-navy-700 cursor-pointer disabled:pointer-events-none disabled:opacity-40";
const buttonClass = "flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-krono-navy-700 px-4 py-2.5 text-[16px] font-medium text-white transition-colors duration-200 hover:bg-krono-navy-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50";
const linkClass = "inline-flex items-center justify-center gap-1.5 text-[14px] text-krono-indigo-900/70 transition-colors hover:text-krono-navy-700";

type LinkStatus = "checking" | "valid" | "invalid";

export default function Page() {
     const router = useRouter();
     const params = useParams();
     const token = params.token as string;

     const [status, setStatus] = React.useState<LinkStatus>("checking");
     const [linkError, setLinkError] = React.useState<string>("");
     const [maskedEmail, setMaskedEmail] = React.useState<string>("");

     const [password, setPassword] = React.useState<string>('');
     const [confirmPassword, setConfirmPassword] = React.useState<string>('');
     const [loading, setLoading] = React.useState<boolean>(false);
     const [passwordError, setPasswordError] = React.useState<boolean>(false);
     const [confirmError, setConfirmError] = React.useState<boolean>(false);

     const strength = evaluatePassword(password);
     const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
     const canSubmit = strength.valid && passwordsMatch && !loading;

     // Vérifie le lien dès l'ouverture de la page (token, expiration, email associé).
     React.useEffect(() => {
          let cancelled = false;

          const checkLink = async () => {
               setStatus("checking");
               setLinkError("");
               try {
                    const res = await fetch(`/api/auth/reset-password?token=${encodeURIComponent(token ?? "")}`);
                    const data = await res.json().catch(() => ({}));
                    if (cancelled) return;

                    if (!res.ok || !data.valid) {
                         setStatus("invalid");
                         setLinkError(data.error || "Ce lien de réinitialisation est invalide ou a expiré.");
                         return;
                    }

                    setMaskedEmail(data.email || "");
                    setStatus("valid");
               } catch (error) {
                    console.error("Reset link check error:", error);
                    if (!cancelled) {
                         setStatus("invalid");
                         setLinkError("Impossible de vérifier le lien pour le moment.");
                    }
               }
          };

          checkLink();
          return () => {
               cancelled = true;
          };
     }, [token]);

     const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          if (loading) return;

          if (!strength.valid) {
               setPasswordError(true);
               toast.error(`Mot de passe trop faible : ${strength.firstMissing}.`);
               return;
          }

          if (password !== confirmPassword) {
               setConfirmError(true);
               toast.error('Les mots de passe ne correspondent pas.');
               return;
          }

          setLoading(true);
          const loadingToast = toast.loading("Enregistrement du mot de passe...");

          try {
               const res = await fetch('/api/auth/reset-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ token, password }),
               });

               const data = await res.json().catch(() => ({}));

               if (!res.ok || !data.success) {
                    const message = data.error || 'Erreur lors de la réinitialisation.';
                    // Lien expiré ou invalide côté serveur : on affiche l'état « lien invalide ».
                    if (res.status === 400 || res.status === 404) {
                         setStatus("invalid");
                         setLinkError(message);
                    }
                    toast.update(loadingToast, {
                         render: message,
                         type: "error",
                         isLoading: false,
                         autoClose: 5000,
                         closeButton: true,
                    });
                    return;
               }

               setPassword("");
               setConfirmPassword("");
               toast.update(loadingToast, {
                    render: "Mot de passe changé avec succès !",
                    type: "success",
                    isLoading: false,
                    autoClose: 4000,
                    closeButton: true,
               });
               toast.warning("Connectez-vous maintenant avec votre nouveau mot de passe.");
               router.push('/');
          } catch (error) {
               console.error('Reset password error:', error);
               toast.update(loadingToast, {
                    render: "Erreur lors de la réinitialisation.",
                    type: "error",
                    isLoading: false,
                    autoClose: 5000,
                    closeButton: true,
               });
          } finally {
               setLoading(false);
          }
     }

     return (
          <Wrapper>
               <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-3 py-6 font-dm_sans">
                    <h1 className="text-center font-bricolage_grotesque text-3xl font-medium text-krono-white">
                         {status === "invalid" ? "Lien de réinitialisation" : "Nouveau mot de passe"}
                    </h1>

                    <div className={cardClass}>
                         {status === "checking" && (
                              <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                                   <Loader2 size={26} strokeWidth={1.8} className="animate-spin text-krono-navy-700" aria-hidden="true" />
                                   <div className={headingClass}>Vérification du lien...</div>
                                   <p className={subTextClass}>Un instant : nous contrôlons le lien et l&apos;email associé.</p>
                              </div>
                         )}

                         {status === "invalid" && (
                              <>
                                   <div className="flex flex-col items-center gap-3 text-center">
                                        <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-400/40 bg-red-400/10 text-krono-red-500">
                                             <AlertTriangle size={26} strokeWidth={1.7} aria-hidden="true" />
                                        </span>
                                        <h2 className={headingClass}>Ce lien n&apos;est pas valide</h2>
                                        <p className={subTextClass}>
                                             {linkError || "Ce lien de réinitialisation est invalide ou a expiré."}
                                        </p>
                                        <p className="text-[13px] leading-relaxed text-krono-indigo-900/60">
                                             Un lien ne sert qu&apos;une fois et expire après 1 heure. Demandez un nouveau code pour continuer.
                                        </p>
                                   </div>

                                   <Link href="/forgot-password" className={buttonClass}>
                                        Demander un nouveau code
                                   </Link>
                              </>
                         )}

                         {status === "valid" && (
                              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                                   <div className="flex flex-col gap-1.5">
                                        <h2 className={headingClass}>Choisissez un nouveau mot de passe.</h2>
                                        <p className={subTextClass}>
                                             Lien vérifié{maskedEmail ? (
                                                  <>
                                                       {" "}pour <span className="font-medium text-krono-indigo-900">{maskedEmail}</span>
                                                  </>
                                             ) : null}. N&apos;utilisez pas ce mot de passe ailleurs.
                                        </p>
                                   </div>

                                   <PassWord
                                        label="Nouveau mot de passe"
                                        placeholder="........"
                                        required
                                        id="password"
                                        value={password}
                                        onChange={(e) => {
                                             setPassword(e.target.value);
                                             if (passwordError) setPasswordError(false);
                                             if (confirmError) setConfirmError(false);
                                        }}
                                        loading={loading}
                                        labelClassName="flex w-full flex-col"
                                        legendClassName="mb-1.5 flex flex-row items-center gap-1.5"
                                        className={inputClass(passwordError)}
                                        hideBntClassName={hideBtnClass}
                                   />

                                   <PasswordStrength password={password} />

                                   <PassWord
                                        label="Confirmer le mot de passe"
                                        placeholder="........"
                                        required
                                        id="confirm_password"
                                        value={confirmPassword}
                                        onChange={(e) => {
                                             setConfirmPassword(e.target.value);
                                             if (confirmError) setConfirmError(false);
                                        }}
                                        loading={loading}
                                        labelClassName="flex w-full flex-col"
                                        legendClassName="mb-1.5 flex flex-row items-center gap-1.5"
                                        className={inputClass(confirmError || (confirmPassword.length > 0 && password !== confirmPassword))}
                                        hideBntClassName={hideBtnClass}
                                   />

                                   {confirmPassword.length > 0 && (
                                        <p className={`-mt-2 flex items-center gap-1.5 text-[13px] ${
                                             passwordsMatch ? "text-krono-emerald-600" : "text-krono-red-500"
                                        }`}>
                                             {passwordsMatch ? (
                                                  <>
                                                       <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />
                                                       Les mots de passe correspondent.
                                                  </>
                                             ) : (
                                                  <>
                                                       <AlertTriangle size={14} strokeWidth={2} aria-hidden="true" />
                                                       Les mots de passe ne correspondent pas encore.
                                                  </>
                                             )}
                                        </p>
                                   )}

                                   <button type="submit" disabled={!canSubmit} className={`${buttonClass} mt-1`}>
                                        {loading ? (
                                             <>
                                                  <Loader2 size={17} strokeWidth={2} className="animate-spin" aria-hidden="true" />
                                                  Enregistrement...
                                             </>
                                        ) : (
                                             <>
                                                  <LockKeyhole size={17} strokeWidth={1.8} aria-hidden="true" />
                                                  Sauvegarder
                                             </>
                                        )}
                                   </button>

                                   {!canSubmit && !loading && (
                                        <p className="-mt-1 text-center text-[13px] text-krono-indigo-900/60">
                                             {!strength.valid
                                                  ? `Encore un effort : ${strength.firstMissing?.toLowerCase()}.`
                                                  : "Confirmez le même mot de passe pour activer le bouton."}
                                        </p>
                                   )}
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
