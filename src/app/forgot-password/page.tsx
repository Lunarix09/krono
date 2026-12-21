'use client'
import React from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify'
import { boolean } from 'zod';
import Wrapper from '../components/Wrapper';

export default function Page() {
     const router = useRouter();
     const [email, setEmail] = React.useState<string>('');
     const [loading, setLoading] = React.useState<boolean>(false);
     const [sent, setSent] = React.useState<boolean>(false); 
     const emailRef = React.useRef<HTMLInputElement>(null);
     const btnQueryResetRef = React.useRef<HTMLButtonElement>(null);
     const [coolDown, setCoolDown] = React.useState<number>(30);
     const [verificationCode, setVerificationCode] = React.useState<string>('');

     const emailRegex= /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)([A-Za-z0-9_+\-])@([A-Za-z0-9][\w-]*\.)+[A-Za-z]{2,}$/;

     const validateEmail = (email: string): boolean => {
          return emailRegex.test(email)
     } 

     const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
          e.preventDefault();
          setLoading(true);

          try {
               if (!validateEmail(email)){
                    toast.error("Entrer un email valide.");
                    return
               };

               const loadingToast = toast.loading("Envoi...");

               const res = await fetch('/api/auth/forgot-password', {
                    method: 'POST', 
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email }),
               });

               const data = await res.json();

               if (!res.ok) {
                    toast.dismiss(loadingToast);
                    toast.error(data.error || "Erreur lors de l'envoi")
                    throw new Error(data.error || 'Erreur');
               }

               if (!data.success) {
                    toast.dismiss(loadingToast);
                    toast.warning(data.message || "vous n'est pas encore inscrit!")
                    router.push("/");
               }

               toast.dismiss(loadingToast);
               setSent(true);
               toast.success('Un code de vérification a été envoyé à votre address email!');

          } catch (error: any) {
               toast.error(error.message || 'Erreur lors de la demande');
          } finally {
               setLoading(false)
          }
     }

     const handleSubmitCode = async (e: React.SubmitEvent<HTMLFormElement>) => {
          e.preventDefault();
          setLoading(true);

          try {
               if (verificationCode.length < 1){
                    toast.error("Code trop court.");
                    return
               };

               const loadingToast = toast.loading("Envoi...");

               const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/auth/forgot-password`, {
                    method: 'POST', 
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, verificationCode }),
               });

               setVerificationCode("");

               const data = await res.json();

               if (!res.ok) {
                    toast.dismiss(loadingToast);
                    toast.error(data.error || "Erreur lors de l'envoi")
                    throw new Error(data.error || 'Erreur');
               }

               setEmail("");

               toast.dismiss(loadingToast);
               toast.success(data.message || "Code de vérification correct!");
               router.push(`${process.env.NEXT_PUBLIC_APP_URL}/forgot-password/${data.token}`)

          } catch (error: any) {
               toast.error(error.message || 'Erreur lors de la demande');
          } finally {
               setLoading(false)
          }
     }

     React.useEffect(()=>{
          if (sent && coolDown > 0) {
               const interval= setInterval(() => {
                    setCoolDown((coolDown)=> coolDown > 0 ? coolDown - 1 : 0)
               }, 1000);
               
               return () => clearInterval(interval);
          }
     }, [sent, coolDown]);

     return (
          <Wrapper>
               <div className=" h-[70vh] flex flex-col justify-center items-center text-krono-white bg-krono-white/20 p-3 ">
                    <div className='text-center my-2 text-2xl'>Mot de passe oublier?</div>     
                    <div className="flex flex-col items-center justify-center gap-6 p-8 max-[425px]:p-5 text-center mx-[10vw] w-[40vw] md:max-[990px]:w-[50vw] max-md:min-[485px]:w-[70vw] max-[485px]:w-[95vw] rounded-3xl bg-gray-100 shadow-xl shadow-black/20 ">
                         
                         {!sent 
                              ?<form 
                                   onSubmit={(e)=>{handleSubmit(e)}} 
                                   className='w-full relative grid grid-cols-1 gap-4 ' >
                                   <div className='text-2xl text-center text-krono-indigo-900 font-medium font-bricolage_grotesque '>
                                        Saissez votre address email.
                                   </div>
                                   
                                   <label 
                                        htmlFor="Email"
                                        className='flex flex-col'>
                                        <div className=' flex flex-row text-[15px] text-krono-indigo-900/95 font-normal'>Email<p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                        <input 
                                             type="text" 
                                             name="email" 
                                             id='Email'
                                             ref={emailRef}
                                             required
                                             placeholder='ex: user@domaine.com'
                                             className='focus:border-krono-navy-700 focus:outline-0 text-[16px] text-krono-indigo-900 font-medium border-[1.8px] p-1.5 rounded-xl'
                                             value={email}
                                             onChange={(e)=>{setEmail(e.target.value.trim()) }}
                                        />
                                   </label>
                                   
                                   <button 
                                        disabled={loading} 
                                        type="submit"
                                        ref={btnQueryResetRef} 
                                        className={`w-[50%] text-[18px] active:text-[20px] font-medium text-center text-krono-white bg-krono-navy-700/90 rounded-xl p-2 mx-auto cursor-pointer ${loading ? "cursor-not-allowed opacity-50" : "hover:bg-krono-navy-700"}`}>
                                        Envoyer
                                   </button>
                              </form>
                              
                              :<div className='flex flex-col items-center justify-center gap-5' >
                                   <div className='text-[22px] text-center text-krono-indigo-900 font-medium font-bricolage_grotesque '>Saissez le code de vérification envoyé à votre address email, pour continuer.</div>
                                   <form 
                                        onSubmit={(e)=>{handleSubmitCode(e)}} 
                                        className='relative grid grid-cols-1 gap-4 ' >
                                        <label 
                                             htmlFor="codeNumber"
                                             className='col-span-2 col-start-1 flex flex-col'>
                                             <div className=' flex flex-row text-[15px] text-krono-indigo-900/90 font-normal'>Code de vérification<p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                             <input 
                                                  type="text" 
                                                  id='codeNumber'
                                                  required
                                                  className='focus:border-krono-navy-700 focus:outline-0 text-[16px] text-krono-indigo-900 font-medium p-1.5 rounded-xl tracking-widest '
                                                  value={verificationCode}
                                                  onChange={(e)=>{setVerificationCode(e.target.value.trim())}}
                                             />
                                        </label>
                                        
                                        <button 
                                             disabled={loading} 
                                             type="submit"
                                             ref={btnQueryResetRef} 
                                             className={`w-[50%] text-[16px] active:text-[18px] font-medium text-center text-krono-white bg-krono-navy-700/90 hover:bg-krono-navy-700 rounded-xl py-2 px-0.5 mx-auto ${loading ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}>
                                             Véifier
                                        </button>
                                   
                                   </form> 
                                   
                                   <button 
                                        disabled={coolDown > 0}
                                        onClick={(e)=>{
                                             setCoolDown(30);
                                             handleSubmit(e);
                                        }}
                                        className={`my-3 text-[18px] font-normal text-center text-krono-indigo-900/90 hover:text-krono-indigo-900 hover:text-[19px] tracking-wider underline underline-offset-1 ${coolDown > 0 ? "cursor-not-allowed opacity-50" : " cursor-pointer"}`}>
                                        <div>Renvoyer ({sent && (coolDown)}s)</div>
                                   </button>
                              </div>
                         }
                         
                    </div>
               </div>
          </Wrapper>
     )
}