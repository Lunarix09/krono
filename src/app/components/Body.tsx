"use client"
import React from 'react'
import { ArrowRight, ChevronDown, Download, Globe, Layers3, Lock, Palette, Share2, Star, Stars, Zap } from "lucide-react";
import TextReveal from './TextReveal';
import DragAndDrop from './DragAndDrop';
import SignInUp from './SignInOrUp';
import Modal from './Modal';
import MouseHalo from './MouseHalo';

const Body = () => {
     const heroTextRef = React.useRef<HTMLDivElement>(null);
     const bannerRef1 = React.useRef<HTMLDivElement>(null);
     const bannerRef2 = React.useRef<HTMLDivElement>(null);
     const bouncerRef = React.useRef<HTMLDivElement>(null);
     const hrRef = React.useRef<HTMLDivElement>(null);
     const descriptionRef1 = React.useRef<HTMLDivElement>(null);
     const ctaRef1 = React.useRef<HTMLDivElement>(null);
     const haloRef1 = React.useRef<HTMLDivElement>(null);
     const haloRef2 = React.useRef<HTMLDivElement>(null);
     const sectionh1Ref1 = React.useRef<HTMLDivElement>(null);
     const sectionh1Ref2 = React.useRef<HTMLDivElement>(null);
     const sectionh1Ref3 = React.useRef<HTMLDivElement>(null);
     const sectionh1Ref4 = React.useRef<HTMLDivElement>(null);
     const cardRef1 = React.useRef<HTMLDivElement>(null);
     const cardRef2 = React.useRef<HTMLDivElement>(null);
     const cardRef3 = React.useRef<HTMLDivElement>(null);
     const cardRef4 = React.useRef<HTMLDivElement>(null);
     const cardRef5 = React.useRef<HTMLDivElement>(null);
     const cardRef6 = React.useRef<HTMLDivElement>(null);
     const cardRef7 = React.useRef<HTMLDivElement>(null);
     const cardRef8 = React.useRef<HTMLDivElement>(null);
     const cardRef9 = React.useRef<HTMLDivElement>(null);

     function useSlideInOnView(ref: React.RefObject<HTMLDivElement | null>, thr: number = 0.25, delay: number= 100, animationClass: string = "slide-top") {
          const element = ref.current;
          if (!element) return;

          const observer = new IntersectionObserver(([entry]) => {
               if (entry.isIntersecting && !element.classList.contains("animated")) {
                    setTimeout(() => {
                         element.classList.add(animationClass);
                    }, delay);
                    element.classList.add("animated");
                    observer.disconnect();
               }
               setTimeout(() => {
                    element.classList.remove("animated");
               }, 2000);
          },
          {
               threshold: thr,
          },
          );
          observer.observe(element);

          return () => observer.disconnect();
     };
     React.useEffect(()=>{
          // heroTextRef.current?.childNodes.forEach((e, i) =>{               
          //      setTimeout(() => {  
          //           (e as HTMLDivElement).classList.add("slide-top");                  
          //      }, (i+1)*300);                                          
          // }); 
          useSlideInOnView(bouncerRef, 0.35, 200);
          setTimeout(() => {  
               haloRef1.current?.classList.add("halo-reveale-scale");                  
          }, 10);          
          setTimeout(() => {                   
               bannerRef1.current?.classList.add("reveale-scale-x");                
               descriptionRef1.current?.classList.add("slide-top");                  
               ctaRef1.current?.classList.add("slide-bottom");  
               
          }, 200);   
          [sectionh1Ref1, sectionh1Ref2, sectionh1Ref3, sectionh1Ref4].forEach((ref, i) =>{               
               useSlideInOnView(ref, 0.55, 200)                                          
          }); 
          
          let thr = 0.0;
          for (const ref of [cardRef1, cardRef2, cardRef3, cardRef4, cardRef5, cardRef6, cardRef7, cardRef8, cardRef9]) {
               useSlideInOnView(ref, 0.25, thr);
               thr += 250;
          };
          
          useSlideInOnView(haloRef2, 0.15, 50, "halo-reveale-scale");
          // useSlideInOnView(hrRef, 0.35, 200, "reveale-scale-x");
          useSlideInOnView(bannerRef2, 0.35, 200, "reveale-scale-x");
     },[])

     return (
          <MouseHalo opacity={0.1} diameter={125} >
               <div className=" relative scroll-hihding w-full flex flex-col justify-center items-center gap-4 text-krono-gray-200/90 p-3 ">
                    <div className="absolute inset-0 h-full w-full bg-[linear-gradient(to_right,#55627034_1px,transparent_1px),linear-gradient(to_bottom,#55627034_1.3px,transparent_1.3px)] bg-size-[56px_56px] mask-[radial-gradient(ellipse_50%_90%_at_50%_50%,#000_88%,transparent_100%)] -z-50"/>
                    
                    {/* dot grid */}
                    {/* <div className="absolute inset-0 h-full w-full bg-[radial-gradient(#55627034_1.8px,transparent_1.8px)] bg-size-[22px_22px] mask-[radial-gradient(ellipse_50%_90%_at_50%_50%,#000_88%,transparent_100%)] -z-50"/> */}

                    {/* 25deg grid line */}
                    {/* <div className="absolute inset-0 h-full w-full bg-[repeating-linear-gradient(-25deg,#55627034_0px,#55627034_1px,transparent_1px,transparent_40px),repeating-linear-gradient(90deg,#55627034_0px,#55627034_1px,transparent_1px,transparent_40px)] -z-50"/> */}
                    
                    {/* Incline Grid Layer */}
                    {/* <div className="absolute inset-0 -skew-y-12 transform-gpu overflow-hidden">
                         <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px]"></div>
                    </div> */}

                    <div ref={haloRef1} className=" absolute top-[6%] left-1/2 -translate-x-1/2 w-[35%] max-[485]:w-[95%] h-120 rounded-full blur-[28px] opacity-0 -z-10 bg-radial from-krono-emerald-500 to-transparent " />
                    <div className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-[86%] max-[485]:w-full h-full rounded-full blur-[28px] opacity-25 -z-20 bg-radial from-gray-100/27 to-transparent " />
                    
                    <div ref={bannerRef1} className=" opacity-0 hover:-rotate-3 hover:scale-102 max-[485px]:w-[85vw] flex flex-row justify-center items-center gap-1.5 text-center text-[16px] mb-2 rounded-2xl p-1 bg-krono-emerald-600/40 transition-all duration-500 ease ">
                         <Zap size={20} strokeWidth={2} className=" text-amber-400" />
                         <div>Créer votre présence professionel en ligne</div>
                         <Zap size={20} strokeWidth={2} className=" text-amber-400" />
                    </div>

                    <div ref={heroTextRef} className="flex flex-col justify-center items-center gap-2.5 text-7xl max-[565px]:text-5xl max-[385px]:text-[40px] text-krono-white font-bold">
                         {/* <div className="text-center opacity-0 ">Votre portfolio</div>
                         <div className="text-center opacity-0 ">Votre CV</div>
                         <div className="text-center opacity-0 bg-linear-to-r from-krono-emerald-600 to-krono-emerald-500 bg-clip-text text-transparent ">Votre identité</div> */}

                         <TextReveal
                              text='Votre portfolio'
                              className=' text-center'
                              thr={1}
                         />
                         <TextReveal
                              text='Votre CV'
                              className=' text-center'
                              thr={1}
                         />
                         <TextReveal
                              text='Votre identité'
                              className=' text-center '
                              charClassName=' bg-linear-to-r from-krono-emerald-600 to-krono-emerald-500 bg-clip-text text-transparent '
                              thr={1}
                         />
                    </div>

                    <div ref={descriptionRef1} className=" opacity-0 text-[16px] text-center my-4 " >
                         Une plateforme moderne pour créer, personnaliser et partager votre portfolio et CV.
                         <br />Choisissez parmi 2 modèles et 3 thèmes pour vous démarquer.
                         
                    </div>

                    <div ref={ctaRef1} className=" opacity-0 transition-all duration-500 ease flex flex-row justify-center items-center gap-4">
                         <Modal
                              buttonClassName=''
                              buttonContent= {
                                   <button className=" get-started group/get-started active:translate-y-px shadow-md active:shadow-none shadow-black/15 flex flex-row justify-center items-center gap-0.5 p-2 border-[1.5px]border-r-krono-white hover:scale-104 text-krono-white hover:text-white rounded-xl cursor-pointer transition-all duration-300 ease-in-out ">
                                        <div>Essayez-maintenant</div>
                                        <ArrowRight size={20} strokeWidth={2} className=' group-hover/get-started:translate-x-2 transition-all duration-300 ease-cubic-bezier ' />
                                   </button>
                              }
                         >
                              <SignInUp isSignInExternal={false} />
                         </Modal>
                         
                         <button className=" active:translate-y-px shadow-md active:shadow-none shadow-black/15 p-2 bg-amber-400/50 border-[1.3px] border-transparent hover:border-amber-400 rounded-xl hover:scale-102 cursor-pointer transition-all duration-300 ease-in-out ">
                              Voir un modèle
                         </button>
                    </div>

                    <div ref={bouncerRef} className=" opacity-0 absolute top-[105%] left-1/2 -translate-x-1/2 flex flex-col justify-center items-center gap-2.5">
                         <div>Défiler</div>
                         <ChevronDown size={26} strokeWidth={1.75} className=" animate-bounce text-amber-400/80 " />
                    </div>

               </div>

               <div className=" relative scroll-hihding w-full flex flex-col justify-center items-center gap-4 text-krono-white text-[16px] mt-20 p-3 ">
               
                    <div className="flex flex-col justify-center items-center gap-4 ">
                         {/* <div className=" text-green-400 text-[18px] font-medium uppercase ">Aperçu</div> */}
                         <TextReveal
                              text='Aperçu'
                              className='text-reveal-x text-center '
                              charClassName='text-green-400 text-[24px] font-medium uppercase '
                              thr={0.6}
                              delay={80}
                         />

                         <div ref={sectionh1Ref1} className=" opacity-0 text-5xl max-[485px]:text-4xl text-center ">
                              Des designs qui se démarquent.
                         </div>

                         <div className=" text-krono-gray-200 mt-5 ">
                              text text text text text text
                         </div>
                    </div>
                    
                    <div className=" grid grid-cols-6 grid-rows-2 mt-12">

                    </div>
                    <div className="absolute inset-0 h-full w-full bg-[repeating-linear-gradient(-50deg,#55627034_0px,#55627034_1.6px,transparent_1.6px,transparent_40px)] -z-50"/>

               </div>

               <div id='features' className=" w-full scroll-hihding flex flex-col justify-center items-center gap-4 text-krono-white text-[16px] pt-20 p-3 ">
                    <div className=" flex flex-col justify-center items-center gap-4">
                         {/* <div className=" text-cyan-500 text-[18px] font-medium uppercase ">Fonctionnalités</div> */}
                         <TextReveal
                              text='Fonctionnalités'
                              className='text-reveal-x text-center '
                              charClassName='text-cyan-500 text-[24px] font-medium uppercase '
                              thr={0.6}
                              delay={80}
                         />

                         <div ref={sectionh1Ref2} className=" opacity-0 text-5xl max-[485px]:text-4xl text-center ">
                              Tout ce dont vous aurez besoin
                         </div>

                         <div className=" text-krono-gray-200 mt-5 text-center ">
                              Des outils puissants et intutif pour construire votre présence professionelle ligne.
                         </div>
                    </div>
                    
                    <div className=" w-[75vw] max-[485px]:w-[85vw] text-krono-gray-200 grid grid-cols-2 max-md:grid-cols-1 gap-5 mt-12">
                         <div ref={cardRef1} className=" group opacity-0 flex flex-col justify-center items-start gap-4 border border-krono-navy-700 bg-krono-indigo-900/75 hover:bg-krono-violet-500 hover:scale-101 p-4 rounded-2xl transition-all duration-300 ease ">
                              <div className=" group-hover:rotate-25 group-hover:shadow-[1px_0px_12px_#00000035] bg-krono-violet-500 rounded-xl p-1 transition-all duration-300 ease">
                                   <Palette size={30} strokeWidth={2} className=" " />
                              </div>

                              <div>
                                   2 Modèles en stock
                              </div>

                              <div>
                                   Des template modernes, minimaliste ou créatifs adaptés à différents secteurs prodessionels.
                              </div>
                         </div>

                         <div ref={cardRef2} className=" group opacity-0 flex flex-col justify-center items-start gap-4 border border-krono-navy-700 bg-krono-indigo-900/75 hover:bg-krono-blue-500 hover:scale-101 p-4 rounded-2xl transition-all duration-300 ease ">
                              <div className=" group-hover:rotate-25 group-hover:shadow-[1px_0px_12px_#00000035] bg-krono-blue-500 rounded-xl p-1 transition-all duration-300 ease">
                                   <Layers3 size={30} strokeWidth={2} className=" " />
                              </div>

                              <div>
                                   3 Thèmes couleurs
                              </div>

                              <div>
                                   Personnalisez votre identé visuelle avec des palettes de couleurs soigneseument conçues.
                              </div>
                         </div>

                         <div ref={cardRef3} className=" group opacity-0 flex flex-col justify-center items-start gap-4 border border-krono-navy-700 bg-krono-indigo-900/75 hover:bg-krono-rose-500 hover:scale-101 p-4 rounded-2xl transition-all duration-300 ease ">
                              <div className=" group-hover:rotate-25 group-hover:shadow-[1px_0px_12px_#00000035] bg-krono-rose-500 rounded-xl p-1 transition-all duration-300 ease">
                                   <Share2 size={30} strokeWidth={2} className=" " />
                              </div>

                              <div>
                                   Lien partageable
                              </div>

                              <div>
                                   Un lien unique pour partager votre portfolio et cv avec les recruteurs en un instant.
                              </div>
                         </div>

                         <div ref={cardRef4} className=" group opacity-0 flex flex-col justify-center items-start gap-4 border border-krono-navy-700 bg-krono-indigo-900/75 hover:bg-krono-orange-500 hover:scale-101 p-4 rounded-2xl transition-all duration-300 ease ">
                              <div className=" group-hover:rotate-25 group-hover:shadow-[1px_0px_12px_#00000035] bg-krono-orange-500 rounded-xl p-1 transition-all duration-300 ease">
                                   <Download size={30} strokeWidth={2} className=" " />
                              </div>

                              <div>
                                   Export PDF
                              </div>

                              <div>
                                   Télécharger votre CV au format PDF, prêt à envoyer pour vos candidatures.
                              </div>
                         </div>

                         <div ref={cardRef5} className=" group opacity-0 flex flex-col justify-center items-start gap-4 border border-krono-navy-700 bg-krono-indigo-900/75 hover:bg-krono-emerald-500 hover:scale-101 p-4 rounded-2xl transition-all duration-300 ease ">
                              <div className=" group-hover:rotate-25 group-hover:shadow-[1px_0px_12px_#00000035] bg-krono-emerald-500 rounded-xl p-1 transition-all duration-300 ease">
                                   <Globe size={30} strokeWidth={2} className=" " />
                              </div>

                              <div>
                                   Portfolio public
                              </div>

                              <div>
                                   Votre portfolio est accessible en ligne 24h/24 depuis n'importe quel appareil.
                              </div>
                         </div>

                         <div ref={cardRef6} className=" group opacity-0 flex flex-col justify-center items-start gap-4 border border-krono-navy-700 bg-krono-indigo-900/75 hover:bg-krono-blue-700 hover:scale-101 p-4 rounded-2xl transition-all duration-300 ease ">
                              <div className=" group-hover:rotate-25 group-hover:shadow-[1px_0px_12px_#00000035] bg-krono-blue-700 rounded-xl p-1 transition-all duration-300 ease">
                                   <Lock size={30} strokeWidth={2} className=" " />
                              </div>

                              <div>
                                   Données sécurisées
                              </div>

                              <div>
                                   Vos inormations sont stockées de manières sécurisée et en vous en gardez le control total.
                              </div>
                         </div>
                    </div>
               </div>

               <div className=" relative scroll-hihding w-full flex flex-col justify-center items-center gap-14 text-krono-white text-[16px] py-20 px-3 ">
               
                    <div className="flex flex-col justify-center items-center gap-4 ">
                         <TextReveal
                              text='Processus'
                              className='text-reveal-x text-center '
                              charClassName='text-pink-400 text-[24px] font-medium uppercase '
                              thr={0.6}
                              delay={80}
                         />

                         <div ref={sectionh1Ref3} className=" opacity-0 text-5xl max-[485px]:text-4xl text-center ">
                              3 étapes, c'est tout.
                         </div>
                    </div>
               
                    <div className=" relative grid grid-cols-3 max-md:grid-cols-1 gap-4 justify-center items-center mt12">
                         {/* <div ref={hrRef} className=" absolute opacity-0 top-[6vh] max-md:top-[3vh] left-[13vw] w-[65vw] h-0.5 max-md:w-0.5 max-md:h-[75%] max-md:left-0 bg-linear max-md:-translatex-1/2 text-transparent bg-linear-to-r max-md:bg-linear-to-b from-violet-400 via-krono-rose-500 to-krono-emerald-500 -z-20 " /> */}

                         <div ref={cardRef7} className=" opacity-0 w-[85%] max-md:w-full flex flex-col justify-center items-center gap-4 text-krono-white text-[16px] ">
                              <div className=" flex bg-linear-to-br from-blue-400 to-violet-400 w-15 h-15 text-center text-xl font-medium align-middle justify-center items-center p-2 rounded-xl  ">
                                   <div>01</div>
                              </div>

                              <div className=" text-[18px] font-medium text-center">Créer votre compte</div>

                              <div className=" text-krono-gray-500 text-center">
                                   Inscrivez-vous rapidement en quelques secondes.
                              </div>
                         </div>
                         
                         <div ref={cardRef8} className=" opacity-0 w-[85%] max-[485px]:w-full flex flex-col justify-center items-center gap-4 text-krono-white text-[16px] ">
                              <div className=" flex bg-linear-to-br from-krono-rose-500 to-krono-red-500 w-15 h-15 text-center text-xl font-medium align-middle justify-center items-center p-2 rounded-xl  ">
                                   <div>02</div>
                              </div>

                              <div className=" text-[18px] font-medium text-center ">Personnaliser</div>

                              <div className=" text-krono-gray-500 text-center">
                                   Choisissez votre modèle, thème et enregistrez vos infos.
                              </div>
                         </div>

                         <div ref={cardRef9} className=" opacity-0 w-[85%] max-[485px]:w-full flex flex-col justify-center items-center gap-4 text-krono-white text-[16px] ">
                              <div className=" flex bg-linear-to-br from-krono-emerald-500 to-krono-emerald-600 w-15 h-15 text-center text-xl font-medium align-middle justify-center items-center p-2 rounded-xl  ">
                                   <div>03</div>
                              </div>

                              <div className=" text-[18px] font-medium text-center ">Partger</div>

                              <div className=" text-krono-gray-500 text-center">
                                   Envoyer un lien unique aux recruteurs du monde entier.
                              </div>

                         </div>
                    </div>

                    <div className="absolute inset-0 h-full w-full bg-[radial-gradient(#55627034_1.8px,transparent_1.8px)] bg-size-[18px_18px] mask-[radial-gradient(ellipse_50%_95%_at_50%_50%,#000_88%,transparent_100%)]  -z-50"/>
               </div>

               <div className="relative scroll-hihding w-full flex flex-col justify-center items-center gap-9 py-25 text-krono-white pt-20 p-3 ">
                    <div ref={bannerRef2} className=" slide-top flex flex-row justify-center items-center gap-1.5 text-center text-[16px] hover:-rotate-6 rounded-2xl p-1 bg-orange-400/35 border border-orange-400/75 animate-bounce transition-all duration-300 ease ">
                         <Star size={20} strokeWidth={2} className=" text-amber-400" />
                         <div>Près à vous démarquer?</div>
                         <Star size={20} strokeWidth={2} className=" text-amber-400" />
                    </div>

                    <div className="flex flex-row max-md:flex-col justify-center items-center gap-2.5 text-6xl max-md:min-[385px]:text-5xl max-[385px]:text-[42px] font-bold">
                         <div ref={sectionh1Ref4} className=" opacity-0 text-center ">Votre Carrière mérite </div>
                         <TextReveal
                              text='le meilleur'
                              className='text-reveal text-center '
                              charClassName=' bg-linear-to-r from-krono-emerald-600 to-krono-emerald-500 bg-clip-text text-transparent '
                              thr={1}
                         />
                         {/* <div className="text-center bg-linear-to-r from-krono-emerald-600 to-krono-emerald-500 bg-clip-text text-transparent ">le meilleur</div> */}
                    </div>

                    <div className=' text-krono-gray-200 text-[16px] text-center ' >Rejoignez Kröno, pour une nouvelle aventure!</div>

                    <button className=" active:translate-y-px shadow-md active:shadow-none shadow-black/15 flex flex-row justify-center items-center gap-0.5 align-middle hover:gap-1 py-2 px-3 hover:scale-102 rounded-2xl bg-linear-to-r from-green-600 to-green-500 cursor-pointer  mt-3 ">
                         <Stars size={20} strokeWidth={2} />
                         <div>Créer mon portfolio maintenant!</div>
                         <ArrowRight size={20} strokeWidth={2.75} />
                    </button>


                    <div ref={haloRef2} className=" absolute top-0 left-0 w-full h-full inset-0 bg-linear-to-r from-krono-violet-500 via-krono-emerald-500 to-krono-blue-500 blur-[28px] opacity-0 -z-20 " />
                    <div className="absolute inset-0 h-full w-full bg-[radial-gradient(#55627034_1.8px,transparent_1.8px)] bg-size-[22px_22px] mask-[radial-gradient(ellipse_50%_90%_at_50%_50%,#000_88%,transparent_100%)] -z-50"/>               

               </div>
          </MouseHalo >
     )
}

export default Body
