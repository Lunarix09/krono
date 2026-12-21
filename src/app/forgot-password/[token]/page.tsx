'use client'
import { useRouter, useParams } from 'next/navigation'
import { toast } from 'react-toastify'
import React from 'react';
import Wrapper from '@/app/components/Wrapper';
import { LockKeyhole } from 'lucide-react';

export default function Page() {
     const router = useRouter();
     const params = useParams();
     // useParams est un hook de Next.js qui permet de récupérer les paramètres dynamiques de l'URL. 
     // Ici, on récupère le token de réinitialisation qui a été envoyé dans l'email et qui est présent dans l'URL sous la forme /reset-password/[token].
     const token = params.token as string;

     const [password, setPassword] = React.useState<string>('');
     const [confirmPassword, setConfirmPassword] = React.useState<string>('');
     const [loading, setLoading] = React.useState<boolean>(false);
     
     const passWRef = React.useRef<HTMLInputElement>(null);
     const cPassWRef = React.useRef<HTMLInputElement>(null);

     const resetBorder = (ref: React.RefObject<HTMLInputElement | null>) => {
         ref.current?.classList.remove('border-red-400')
         ref.current?.classList.add('border-krono-navy-700/85')
       }
     
       const setErrorBorder = (ref: React.RefObject<HTMLInputElement | null>) => {
         ref.current?.classList.remove('border-krono-navy-700/85')
         ref.current?.classList.add('border-red-400')
       }

     const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
          e.preventDefault();

          if (password.length < 8) {          
               setErrorBorder(passWRef);
               setErrorBorder(cPassWRef);
               toast.error('Le mot de passe doit contenir au moins 8 caractères')
               return
          }

          if (password !== confirmPassword) {
               setErrorBorder(cPassWRef);
               toast.error('Les mots de passe ne correspondent pas')
               return
          }

          setLoading(true);

          try {
               const res = await fetch(`/api/auth/reset-password/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ token, password }),
               });

               setPassword("");
               setConfirmPassword("");

               const data = await res.json();

               if (!res.ok) {
                    throw new Error(data.error || 'Erreur')
               }

               toast.success('Mot de passe changé avec succès !');
               toast.warning('Connectez-vous maintenant!');
               
               router.push('/');

          } catch (error: any) {
               toast.error(error.message || 'Erreur lors de la réinitialisation');
               console.log('Reset password error:', error.details)
          } finally {
               setLoading(false)
          }
     }

     return (
          <Wrapper>
               <div className="flex flex-col justify-center items-center bg--krono-white/90 p-3 ">
                         
                    <div className="flex flex-col items-center justify-center gap-6 p-8 max-[425px]:p-5 w-[40vw] rounded-3xl md:max-[990px]:w-[58vw] max-md:min-[485px]:w-[70vw] max-[485px]:w-[95vw] bg-gray-100 shadow-xl shadow-black/20 font-dm_sans">
                         <form 
                              onSubmit={(e)=>{handleSubmit(e)}} 
                              className='relative grid grid-cols-2 gap-4 w-full ' >
                              <label 
                                   htmlFor="password"
                                   className='col-span-2 col-start-1 flex flex-col'>
                                   <div className=' flex flex-row text-[15px] text-krono-indigo-900/90 font-normal'><LockKeyhole size={18} strokeWidth={1.25} />&nbsp; Mot de passe <p className=' text-red-400 font-bold'>&nbsp; *</p> </div>
                                   <input 
                                        type="password" 
                                        name="password" 
                                        id='password'
                                        ref={passWRef}
                                        required
                                        placeholder='........'
                                        min={8}
                                        className='focus:border-krono-navy-700 focus:outline-0 text-[16px] text-krono-indigo-900 font-medium border-[1.8px] border-krono-navy-700/85 p-1.5 rounded-xl placeholder:text-[40px] '
                                        value={password}
                                        onChange={(e)=>{setPassword(e.target.value)}}
                                        onFocus={()=>{resetBorder(passWRef)}}
                                   />
                              </label>

                              <label 
                                   htmlFor="confirm_password"
                                   className='col-span-2 col-start-1 flex flex-col'>
                                   <div className=' flex flex-row text-[15px] text-krono-indigo-900/90 font-normal'><LockKeyhole size={18} strokeWidth={1.25} />&nbsp; Confirmer le mot de passe <p className=' text-red-400 font-bold'>&nbsp; *</p> </div>
                                   <input 
                                        type="password" 
                                        name="password" 
                                        id='confirm_password'
                                        ref={cPassWRef}
                                        required
                                        placeholder='........'
                                        min={8}
                                        className='focus:border-krono-navy-700 focus:outline-0 text-[16px] text-krono-indigo-900 font-medium border-[1.8px] border-krono-navy-700/85 p-1.5 rounded-xl placeholder:text-[40px]'
                                        value={confirmPassword}
                                        onChange={(e)=>{setConfirmPassword(e.target.value)}}
                                        onFocus={()=>{resetBorder(cPassWRef)}}
                                   />
                                   
                              </label>

                              <div className='col-span-2 col-start-1 flex flex-row items-center justify-center ' >
                                   <button type="submit" className='w-[60%] text-[16px] active:text-[19px] text-white bg-krono-indigo-900/85 p-2 mt-4 rounded-xl cursor-pointer border-2 border-transparent hover:border-krono-navy-700 hover:bg-krono-indigo-900 ' 
                                   >Sauvegarder</button>
                              </div>
                         </form>
                    </div>
               </div>               
          </Wrapper>
     )
}