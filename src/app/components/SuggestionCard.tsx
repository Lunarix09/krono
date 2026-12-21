import React from "react";
import { AISuggestion } from "../api/ai/recommendations/route";
import { ArrowRight, Code, Lightbulb, Maximize2, PencilLine, PencilSparkles, TrendingUp, X } from "lucide-react";
import Modal from "./Modal";

interface SuggestionCardProps {
     recommendation: AISuggestion,
     loading: boolean,
     onApply: () => void,
}

const SuggestionCard:React.FC<SuggestionCardProps> = ({
     recommendation : rec,
     loading,
     onApply,

}) => {
     const type = rec.targetType === "portfolio" ? "Portfolio" : rec.targetType === "profile" ? "Profil" : rec.targetType === "project" ? "Projet" : rec.targetType === "resource" ? "Ressource" : "CV";
     const field = rec.field === "headline" ? "Titre" : rec.field === "description" ? "Description" : rec.field === "availability" ? "Disponibilté" : rec.field === "link" ? "Lien" : rec.field === "skills" ? "Compétences" : rec.field === "summary" ? "Bio" : "Nom de ressource";
     
     const [openModals, setOpenModals] = React.useState<{[key: string]: boolean}>({});
     const sggRef = React.useRef<string>(crypto.randomUUID().trim())
     const sggId = sggRef.current;

     const recRef = React.useRef<HTMLDivElement>(null);
     const infoRef = React.useRef<HTMLDivElement>(null);
     const overlayRef = React.useRef<HTMLDivElement>(null);
     const applyBtnRef = React.useRef<HTMLButtonElement>(null);
     const btnsRef = React.useRef<HTMLDivElement>(null);

     React.useEffect(()=>{
          if (!recRef.current) return;

          const onHover = ()=>{
               const btns = btnsRef.current;
               btns?.firstElementChild?.classList.add("hidden");
               btns?.lastElementChild?.classList.remove("hidden");
               btns?.lastElementChild?.classList.add("slide-top");
               btns?.firstElementChild?.classList.remove("slide-bottom");

               const overlay = overlayRef.current;
               overlay?.classList.remove("hidden");
               overlay?.classList.add("absolute");
               overlay?.classList.add("slide-into-right");

               const btnApply = applyBtnRef.current;
               btnApply?.classList.remove("hidden");
               btnApply?.classList.add("flex");
               btnApply?.classList.add("slide-top");

               const info = infoRef.current;
               info?.classList.remove("hidden");
               info?.classList.add("flex");
               info?.classList.add("slide-bottom");
          };
          const onHoverOut = ()=>{
               const btns = btnsRef.current;
               btns?.firstElementChild?.classList.remove("hidden");
               btns?.lastElementChild?.classList.add("hidden");
               btns?.lastElementChild?.classList.remove("slide-top");
               btns?.firstElementChild?.classList.add("slide-bottom");
               
               const overlay = overlayRef.current;
               overlay?.classList.add("hidden");
               overlay?.classList.remove("absolute");
               overlay?.classList.remove("slide-into-right");

               const btnApply = applyBtnRef.current;
               btnApply?.classList.add("hidden");
               btnApply?.classList.remove("flex");
               btnApply?.classList.remove("slide-top");

               const info = infoRef.current;
               info?.classList.add("hidden");
               info?.classList.remove("flex");
               info?.classList.remove("slide-bottom");
          };

          recRef.current.addEventListener("mouseover", onHover);

          recRef.current.addEventListener("mouseleave", onHoverOut);

          return (()=>{
               recRef.current?.removeEventListener("mouseover", onHover);
               recRef.current?.removeEventListener("mouseover", onHoverOut);
          })
     },[])

     return (
          <div ref={recRef}
               className=" shrink-0 group/apply relative w-full flex flex-col justify-start items-center gap-1 p-1.5 rounded-lg bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 hover:-translate-y-0.75 transition-all duration-300 ease overflow-hidden isolate " 
          
          >
               <div className=" w-full flex justify-start items-start gap-3 text-start text-[13px] overflow-hidden z-10 " >
                    <div ref={btnsRef} className={` hover:scale-103 overflow-hidden rounded-lg transition-all duration-300 ease `}>
                         <div className={` p-1.5 text-krono-amber-400 bg-amber-400/25 rounded-lg transition-all duration-400 ease `}>
                              <TrendingUp size={20} strokeWidth={1.75} className=' ' />
                         </div>
                         
                         <Modal
                              buttonClassName={` hidden text-krono-white/75 bg-slate-400/80 hover:bg-slate-400 rounded-lg transition-all duration-400 ease `}
                              buttonContent={
                                   <div className={` w-full h-full p-1.5  `}
                                        onClick={()=>{
                                             setOpenModals(prev=>({...prev, [sggId]:true}))
                                        }}
                                   ><Code size={20} strokeWidth={2} className=' -rotate-45' /></div>
                              }
                              closeBtnClassName='absolute max-[485px]:top-1 top-3 max-[485px]:right-1 right-3 p-1.5 bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-gray-200/90 text-red-400/60 font-semibold rounded-lg cursor-pointer button'
                              closeBtnContent={
                                   <X size={18} strokeWidth={2} className='  ' />
                              }
                         >
                              <div className=' w-[60vw] h-[55vh] max-md:w-[90vw] max-mdh-[88vh] flex flex-col justify-start items-center gap-3 max-[485px]:gap-2 max-[485px]:px-2 max-[485px]:pb-2 max-[485px]:pt-4 p-4 bg-krono-navy-1000/10 backdrop-blur-sm text-krono-gray-200 border-[1.5px] border-krono-navy-700/90 rounded-2xl overflow-auto snap-y snap-mandatory ' >
                                   <div className=" w-full flex justify-start items-center gap-3 " >
                                        <div className={` p-2 text-krono-amber-400 bg-amber-400/25 rounded-lg transition-all duration-300 ease `}>
                                             <TrendingUp size={22} strokeWidth={2} className=' ' />
                                        </div>

                                        <div className={` justify-center items-center gap-2 text-[14px] textnowrap backdrop-blur-[3px] ${rec.importance === "high" ? "bg-red-500/50" : rec.importance === "medium" ? "bg-amber-300/50" : "bg-krono-emerald-500/40"} px-2 py-1 rounded-2xl shadow-xl z-10 `}>
                                             {type} • {rec.importance === "high" ? "Urgent" : rec.importance === "medium" ? "Moyenne" : "éditoriale"}
                                        </div>
                                   </div>  

                                   <div className=" w-full flex flex-col justify-start items-start gap-3 p-1.5 bg-krono-navy-700/50 rounded-xl " >
                                        <div className=" w-full text-[14px] text-krono-gray-500/90 tracking-wide uppercase " >
                                             Suggestion pour le champ: <span className=" text-krono-gray-500 text-[15px] " >{field}</span>
                                        </div>
                                        <div className=" w-full flex justify-start items-center gap-2.5 text-[15px] text-start font-normal " >
                                             <div className="p-1.5" ><PencilSparkles size={16} strokeWidth={1.5} className=" fill-current" /></div>
                                             <div>{rec.text}</div>
                                        </div>

                                        <div className=" w-full flex justify-start items-center gap-2.5 text-[15px] text-start text-krono-gray-500/90 " >
                                             <div className=" p-1.5" ><Lightbulb size={18} strokeWidth={2} className=" fill-amber-300 " /></div>
                                             <div>{rec.reason}</div>
                                        </div>

                                        <div className=" w-full flex justify-end items-center " >
                                        <button type="button"
                                             className={` flex justify-center items-center gap-2 p-1.5 backdrop-blur-[3px] bg-slate-400/45 rounded-lg text-[14px] text-center hover:text-amber-300 active:text-amber-300 button transition-all duration-200 ease cursor-pointer z-10 `}
                                             onClick={()=>{
                                                  onApply();
                                                  setOpenModals(prev=>({...prev, [sggId]:false}))
                                             }}
                                             disabled={loading}
                                        >
                                             Appliquer <ArrowRight size={20} strokeWidth={2} />
                                        </button>
                                        </div>
                                   </div>       
                              </div>
                         </Modal>
                    </div>

                    <div className={` text-[15px] text-start fontmedium `} >
                         {rec.text.length > 50 ? `${rec.text.slice(0, 50)}...` : rec.text}
                    </div>                                                                         
               </div>

               <div className=" w-full flex flex-col justify-start items-start z-10 " >
                    <div className={` text-[14px] text-start text-krono-gray-500/80 `} >
                         {rec.reason}
                    </div>
               </div>
               
               <div ref={infoRef} className={` hidden absolute top-1 right-4 justify-center items-center gap-2 text-[13px] textnowrap backdrop-blur-[3px] ${rec.importance === "high" ? "bg-red-500/50" : rec.importance === "medium" ? "bg-amber-300/50" : "bg-krono-emerald-500/40"} py-0.5 px-1.5 rounded-2xl shadow-xl z-10 `}>
                    {type} • {rec.importance === "high" ? "Urgent" : rec.importance === "medium" ? "Moyenne" : "éditoriale"}
               </div>
               
               <button type="button" ref={applyBtnRef}
                    className={` hidden absolute bottom-0.5 right-4 justify-center items-center gap-2 py-1 px-1.5 backdrop-blur-[3px] rounded-xl text-[14px] text-center hover:text-krono-amber-400 active:text-krono-amber-400 font-medium active:translate-y-1 duration-200 ease cursor-pointer z-10 `}
                    onClick={()=>{
                         onApply()
                    }}
                    disabled={loading}
               >
                    Appliquer <ArrowRight size={18} strokeWidth={2} />
               </button>

               <div ref={overlayRef} className={` hidden -bottom-20 -right-16 w-62 h-32 rounded-full blur-[48px] opacity0 bg-radial from-amber-400/60 to-transparent z-0 `} />
          </div>
     );
};

export default SuggestionCard;
