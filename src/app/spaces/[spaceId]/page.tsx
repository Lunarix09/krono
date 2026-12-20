"use client";

import Image from "next/image";
import Link from 'next/link';
import Circle from '@/app/components/Circle';
import Charts from '@/app/components/Dashboard/Charts';
import DotsBackground from '@/app/components/DotsBackground';
import Modal from '@/app/components/Modal';
import Project from '@/app/components/Project/Project';
import SideBar from '@/app/components/SideBar';
import { useAuth } from '@/hooks/useAuth';
import { getAwardsById } from '@/utils/awards';
import { deleteDocumentById, duplicateResumeById, getMainResumeById, getPortfolioById, getResumesById, ResumeData, updatePortfolioById, updateResumeById } from '@/utils/docs';
import { getEducationsById } from '@/utils/educations';
import { getExperiencesById } from '@/utils/experiences';
import { getInterestsById } from '@/utils/interests';
import { getLanguagesByUserId } from '@/utils/languages';
import { duplicateProfilById, getProfilById, ProfilData, updateProfilById } from '@/utils/profil';
import { getProjectsById, projectData, updateProjectById } from '@/utils/projects';
import { getProjectAssetsById } from '@/utils/projects_assets';
import { getSkillsById } from '@/utils/skills';
import { deleteSpaceById, getSpacesById, updateSpaceById } from '@/utils/spaces';
import { getColorTheme, getTemplate } from '@/utils/styles';
import { Activity, ArrowDownToLine, ArrowRight, ArrowUpRightFromSquare, Astroid, Award, Briefcase, BriefcaseBusiness, ChartColumn, Check, CloudUpload, Drama, Eye, Feather, File, FileText, Flag, FolderOpen, Globe, Goal, GraduationCap, Handshake, Heart, ImageIcon, ImagePlus, List, Loader, Loader2, MousePointer, Network, Pencil, PencilLine, Pin, Plus, RefreshCcw, Save, Search, Settings2, Sparkle, Sparkles, Speech, Tag, TimerReset, Trash, TrendingUp, User, User2, WandSparkles, Wrench, X, Zap } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import React from 'react';
import { toast } from 'react-toastify';
import { ApplicationData, createApplicationById, getApplicationsById } from "@/utils/applications";
import { ApplyDocData, getApplyDocsById, updateApplyDocById } from "@/utils/apply-docs";
import { getAiConversationsById } from "@/utils/ai-conversations";
import { getAiGenerationsById, updateAiGenerationById } from "@/utils/ai-generations";
import FabVertical from "@/app/components/FabVertical";
import Select from "@/app/components/Select";
import DragAndDrop from "@/app/components/DragAndDrop";
import { StructuredJobContext } from "@/utils/ai/job-context/schema";
import { AIGenerationSuccess, AISuggestion, AssistRequest } from "@/app/api/ai/assist/route";
import Aura from "@/app/components/Aura";
import { resume } from "react-dom/server";
import { addUserAgreementById, getUserAgreements } from "@/utils/userAgreements";
import { Filling } from "@/app/components/Filling";
import SuggestionCard from "@/app/components/SuggestionCard";
import { AgreementStatus, getOfficialAgreementById, getOfficialsAgreements } from "@/utils/agreements";
import { formatDate } from "@/hooks/formatDate";
import { getEngagementsById } from "@/utils/engagements";
import { getReferencesById } from "@/utils/references";
import NetworkGrow from "@/app/components/NetworkGrow";


interface InfosData {
     name:string, 
     goal:string, 
     occupation?:string,
     domains?:string[],
     portfolio_id?:string,  
     profil_id?:string,  
     resume_id?:string,
     meta_data?: Record<string, any> 
}

export interface AIGroupedSuggestions {
     profile: AISuggestion[];
     resume: AISuggestion[];
     portfolio: AISuggestion[];
     project: AISuggestion[];
     resource: AISuggestion[];
     total: number
}
export type RecommendationItem = AISuggestion & {
     generationId: string;
     suggestionIndex: number;
};

const fmtDate = (d: Date | null | undefined): string | undefined =>{
     const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
     
     if (!d) return undefined;

     const date = typeof d === "string" ? new Date(d) : d;
     if (Number.isNaN(date.getTime())) return undefined;

     return capitalize(date.toLocaleDateString("fr-FR", {day: "numeric", month: "long", year: "numeric" }));   
}
const fmtMonth = (d: Date | null | undefined): string | undefined =>{
     const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
     
     if (!d) return undefined;

     const date = typeof d === "string" ? new Date(d) : d;
     if (Number.isNaN(date.getTime())) return undefined;

     return capitalize(date.toLocaleDateString("fr-FR", {month: "long", year: "numeric" }));   
}

export function groupAISuggestions(
     result: {
          suggestions?: AISuggestion[];
     }
): AIGroupedSuggestions {
     const grouped: AIGroupedSuggestions = {
          profile: [],
          resume: [],
          portfolio: [],
          project: [],
          resource: [],
          total: 0,
     };

     const suggestions = result.suggestions ?? [];

     for (const suggestion of suggestions) {
          switch (suggestion.targetType) {
               case "profile":
                    grouped.profile.push(suggestion);
                    break;

               case "resume":
                    grouped.resume.push(suggestion);
                    break;

               case "portfolio":
                    grouped.portfolio.push(suggestion);
                    break;

               case "project":
                    grouped.project.push(suggestion);
                    break;

               case "resource":
                    grouped.resource.push(suggestion);
                    break;
          }
     }

     grouped.total = suggestions.length;

     return grouped;
};

const CreateApplicationComponent = ({agId, buttonContent, modal_key, resumes, openModals, setOpenModals, loading, setLoading, createApplication, aiDataProcessing}:{agId:string, buttonContent?: React.ReactNode, modal_key: string, resumes:Record<string, any>[], openModals:{[key: string]: boolean} , setOpenModals:React.Dispatch<React.SetStateAction<{[key: string]: boolean}>>, loading:boolean, setLoading:React.Dispatch<React.SetStateAction<boolean>>, createApplication: (agId:string, status:AgreementStatus, resume: Record<string, any>, app: Record<string, string>, doc: File) => Promise<void>, aiDataProcessing:boolean}) => {
     const [app, setApp] = React.useState<Record<string, string>>({company:"", position:"", detail:""});
     const [resumeId, setResumeId] = React.useState<string>("");
     const [agreed, setAgreed] = React.useState<boolean>(aiDataProcessing);
     const [doc, setDoc] = React.useState<File[]>([]);
     const handleClose = ()=>{
          setApp({company:"", position:"", detail:""});
          setResumeId("");
          setAgreed(false);        
          setDoc([]);
          setOpenModals(prev=>Object.keys(prev).reduce((acc, key) => ({ ...acc, [`${key}`]:false }), {}));
     };
     
     React.useEffect(()=>{
          if (resumes.length > 0) {
               setResumeId(resumes.find(r=> r?.is_main_resume === true)?.id || "");
          }
     }, [resumes])
     
     return (
          <Modal 
               buttonClassName=''
               buttonContent ={
                    buttonContent
                    ? buttonContent
                    :<button type="button"
                         className=" p-2 bg-amber-200/30 text-amber-200/80 rounded-lg cursor-pointer button " 
                         onClick={()=>{
                                   
                         }}
                    >
                         <Feather size={20} strokeWidth={1.5} />
                    </button> 
                                                                
               }
               modalBackgroundActions={handleClose}
               isOpen={openModals[`${modal_key}`] || false}
               setIsOpen={(isOpen) => {
                    setOpenModals(prev => ({...prev, [`${modal_key}`]: isOpen}));
               }}
          >
               <div className=' w-[65vw] h-[75vh] max-md:w-[93vw] max-md:h-[70vh] flex flex-col justify-start items-center gap-3 p-3 bg-krono-950/10 backdrop-blur-sm text-krono-10 border-[1.5px] border-krono-700/90 rounded-2xl overflow-auto scroll-auto snap-y snap-mandatory'
                    // style={{scrollbarWidth: "none"}}
               >
                    <div className=' w-full flex justify-start items-start gap-2 '>
                         <div className=" flex justify-center items-center backdrop-blur-[3px] p-2 rounded-lg border-[1.5px] border-krono-700/90 " >
                              <Feather size={20} strokeWidth={1.5} className=" text-amber-200/75 " />
                         </div>

                         <div>
                              <div className=" text-[18px] text-start font-normal">Nouvelle candidature</div>
                              <div className=" text-start text-krono-600/90 text-[16px]" >
                                   Préparer votre candidature à partir d'une opportunité
                              </div>
                         </div>
                    </div>

                    <form
                         onSubmit={(e)=>{
                              e.preventDefault();

                              if (resumeId === "") {
                                   toast.error("Sélectionner un cv de référence");
                                   return;
                              }

                              if (!agreed) {
                                   toast.error("Veuillez accepter le traitement de vos données par l'IA");
                                   return;
                              }

                              try {
                                   setLoading(true)
                                   createApplication(agId, "accepted", resumes.find(r => r.id === resumeId)!, app, doc[0]);                                   
                              } catch (error) {
                                   console.error("Erreur lors de la création de la candidature :", error);
                                   toast.error("Erreur lors de la création de la candidature");
                              } finally {
                                   setLoading(false);
                                   handleClose()
                              }
                         }}
                         className='relative w-full hfull justify-start items-start grid md:grid-cols-2 max-md:grid-cols-1 gap-5 text-[16px] '
                         style={{scrollbarWidth: "none"}}
                    > 
                         <div className=" w-full col-span-1 md:col-span-2 flex justify-start items-center gap-3 " >
                              <div className=" flex justify-center items-center text-[16px] text-krono-600 text-center font-medium w-7 h-7 p-1 rounded-full bg-krono-700/90 " >
                                   01
                              </div>
                              <div className=" text-[16px] ">
                                   Opportunité
                              </div>
                         </div>

                         <DragAndDrop
                              className=' md:col-span-2 w-full text-[14px] font-medium w[15vw] h-fit h[10.5rem] bg-krono-700/40 p-2 lex flex-col items-center justify-center gap-4 border-[1.5px] border-dashed border-krono-600/10 rounded-xl cursor-pointer hover:border-krono-600/30 transition-all duration-300 ease '
                              id='doc'
                              multiple={false}
                              // pdf, doc, docx, 
                              accept=".pdf, .doc, .docx, image/*"
                              maxSize={5}
                              maxItems={1}
                              onFilesSelected={(docs:File[])=>{
                                   setDoc([...docs]);
                              }}
                              filesSelected={doc} 
                              content={
                                   <div className=" w-full flex flex-col justify-center items-center gap-4 " >
                                        {doc.length > 0 
                                             ?(                          
                                             <div className=" w-full flex flex-row flex-wrap justify-center items-center gap-2 ">
                                                  {doc.map((file: File, index: number) => (
                                                  <div key={`${file.name}_${index}`} className=" flex flex-row justify-center items-center gap-1.5 text-start text-[13px] bg-krono-700/50 border-[1.3px] border-krono-700 rounded-full px-2 py-1 ">
                                                       <div>{file.name.length > 24 ? `${file.name.slice(0, 16)}...` : file.name}</div>
                                                       
                                                       <button type='button' className=' text-red-300/90 hover:text-red-400 bg-krono-925/60 red-500/40 rounded-full cursor-pointer hover:scale-108 hover:rotate-90 transition-all duration-250 ease '
                                                            onClick={(e)=>{
                                                                 setDoc(prev=> Array.isArray(prev) ? [...prev.filter((doc: File) => doc.name !== file.name)] : [] );
                                                            }} 
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       >
                                                            <X size={20} strokeWidth={2} />
                                                       </button>
                                                  </div>
                                                  ))}
                                             </div>
                                             )
                                             :(
                                             <div className=' wfull flex flex-row justify-center items-center textkrono-0/60 textamber-400/75 bg-krono-700/80 rounded-lg p-2 ' >
                                                  <File size={22} strokeWidth={1.5} />
                                             </div>
                                             )
                                        }
                                        <div className=" flex flex-row justify-center items-center gap-2 " >
                                             <CloudUpload size={24} strokeWidth={1.75} />
                                             <div className=' text-[14px] font-medium underline underline-offset-4 ' >
                                                  Importer l'appel à candidature / l'offre
                                             </div>
                                        </div>

                                        <div className=" text-[14px] text-krono-600/90 text-center font-medium p-1 " >
                                            .pdf, .doc, .docx, ou image • 5 Mb max
                                        </div>
                                   </div>
                              }   
                              disabled={loading}                  
                         />
                         {/* <div className={` md:col-span-1 md:col-start-2 flex flex-col justify-start items-center gap-2 ${doc?.length > 0 ? "border-krono-700/95" : "border-krono-700/55"} border-[1.3px] bg-krono-700/40 rounded-2xl p-2 `}>
                              <div className='w-full flex flex-col gap-3 justify-start items-center ' >
                                   <div className={` w-full text-start ${doc?.length > 0 ? "text-amber-400/90" : "text-amber-400/50"} text-[14px] font-medium uppercase `}>
                                        Offre
                                   </div>
                                   {doc.length > 0 
                                        ?(                          
                                        <div className=" w-full flex flex-row flex-wrap justify-start items-center gap-2 ">
                                             {doc.map((file: File, index: number) => (
                                             <div key={`${file.name}_${index}`} className=" flex flex-row justify-center items-center gap-1.5 text-start text-[13px] bg-krono-700/50 border-[1.3px] border-krono-700 rounded-full px-2 py-1 ">
                                                  <div>{file.name.length > 24 ? `${file.name.slice(0, 16)}...` : file.name}</div>
                                                  
                                                  <button type='button' className=' text-red-300/90 hover:text-red-400 bg-krono-925/60 red-500/40 rounded-full cursor-pointer hover:scale-108 hover:rotate-90 transition-all duration-250 ease '
                                                       onClick={(e)=>{
                                                            setDoc(prev=> Array.isArray(prev) ? [...prev.filter((doc: File) => doc.name !== file.name)] : [] );
                                                       }} 
                                                       disabled={loading}
                                                       style={
                                                            loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                       }
                                                  >
                                                       <X size={20} strokeWidth={2} />
                                                  </button>
                                             </div>
                                             ))}
                                        </div>
                                        )
                                        :(
                                        <div className=' wfull flex flex-row justify-center items-center textkrono-0/60 textamber-400/75 bg-krono-700/80 rounded-lg p-2 ' >
                                             <File size={22} strokeWidth={1.5} />
                                        </div>
                                        )
                                   }
                              </div>
                         </div> */}

                         <div className=" w-full md:col-span-2 flex justify-between items-center gap-2 text-[14px] " >
                              <div className=" wfull h-[1.3px] bg-krono-600/90 rounded-2xl " />
                              <div className=" w-[60%] text-center " >Vous pouvez aussi renseignez les informations manuellement</div>
                              <div className=" wfull h-[1.3px] bg-krono-600/90 rounded-2xl " />
                         </div>

                         <label htmlFor='company' 
                              className=' md:col-span-1 h-full w-full flex flex-col justify-between bg-krono-700/40 border-[1.3px] border-krono-700/95 rounded-xl p-2 '>
                              <div className=' flex pl-1 mb-0.5 text-[14px] tracking-wider '>Entreprise/Structure</div>
                              <input 
                                   type='company' 
                                   id='company' 
                                   placeholder='Stripe'
                                   className=' w-full focus:border-krono-700/95 focus:outline-0 bg-krono-750/30 border-[1.8px] border-krono-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                   value={app.name || ""}
                                   onChange={(e) => {
                                        setApp(prev=>({...prev, ["name"]:e.target.value}));
                                   }} 
                                   disabled={loading}
                                   style={
                                        loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                   } 
                              />
                         </label>  
                         
                         <label htmlFor='position' 
                              className=' md:col-span-1 w-full h-full flex flex-col justify-between gap-4 bg-krono-700/40 border-[1.3px] border-krono-700/95 rounded-xl p-2 '>
                              <div className=' flex pl-1 text-[13px] uppercase tracking-widest '>Poste/Domaine</div>
                              
                              <input 
                                   type='position' 
                                   id='position' 
                                   placeholder='Stagiaire en... | Ingénieur... | Chercheur en... | Dev...'
                                   className=' w-full text-[15px] bg-krono-750/20 font-medium focus:border-krono-700/95 focus:outline-0 border-[1.8px] border-krono-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                   required
                                   value={app.position || ""}
                                   onChange={(e) => {
                                        setApp(prev=>({...prev, ["position"]:e.target.value}));
                                   }} 
                                   disabled={loading}
                                   style={
                                        loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                   }
                              />
                         </label>
                              
                         <label htmlFor='detail' 
                              className=' md:col-span-2 w-full max-h-[12rem] flex flex-col bg-krono-700/40 border-[1.3px] border-krono-700/95 rounded-xl p-2 ' 
                         >
                              <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '>Infos supplémentaires</div>
                              <textarea 
                                   // type='detail' 
                                   id='detail'
                                   placeholder='Cette opportunité permettra...'
                                   className=' w-full focus:border-krono-700/95 focus:outline-0 bg-krono-750/20 border-[1.8px] border-krono-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                   value={app.detail || ""}
                                   onChange={(e) => {
                                        setApp(prev=>({...prev, ["detail"]:e.target.value}));
                                   }} 
                                   disabled={loading}
                                   style={
                                        loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                   }
                              />
                         </label> 

                         <div className=" w-full col-span-1 md:col-span-2 flex justify-start items-center gap-3 " >
                              <div className=" flex justify-center items-center text-[16px] text-krono-600 text-center font-medium w-7 h-7 p-1 rounded-full bg-krono-700/90 " >
                                   02
                              </div>
                              <div className=" text-[16px] ">
                                   CV à adapter
                              </div>
                         </div>

                         <Select 
                              values={[...resumes.map(r=> `${r.resume_title} ${r.is_main_resume ? "principal" : "adapté"}`)]}
                              value={(() => {
                              const selected = resumes.find((r) => r.id === resumeId);
                              return selected
                                   ? `${selected.resume_title} ${selected.is_main_resume ? "principal" : "adapté"}`
                                   : "Sélectionner un CV de référence";
                              })()}
                              onSelect={(selected)=>{
                                   setResumeId((resumes.find(r=> selected === `${r.resume_title} ${r.is_main_resume ? "principal" : "adapté"}`))?.id);
                              }}
                              dropdownClassName={"w-[18rem]max-md: w-full col-span-1 md:col-span-2 flex flex-row justify-center items-center "}
                              triggerClassName={" w-full flex flex-row justify-between items-center gap-2 text-[15px] bg-amber-200/30 border[1.5px] borderkrono-200/90 p-1.5 rounded-lg cursor-pointer transition duration-300 ease"}
                              ulClassName={"slide-bottom h-[9rem] top-full w-full flex flex-col gap-1 bg-krono-700/95 rounded-lg shadow-black/35 shadow-[0_5px_12px_-1px] shadowlg p-1 overflow-y-auto scroll-auto scrollbar-thin scrollbar-thumb-krono-600/50 scrollbar-track-krono-700/50 "}
                              liClassName={" w-full justify-between bg-krono-750/30 p-1.5 text-[12px] hover:bg-amber-200/25 rounded-lg transition duration-300 esae "}
                              liSelectedClassName={" w-full justify-between bg-amber-200/30 p-1.5 text-[13px] rounded-lg transition duration-300 esae "}
                         />

                         <div className=" w-full col-span-1 md:col-span-2 flex flex-col gap-4 p-2 rounded-xl bg-krono-700/40 backdrop-blur-[2px] border-[1.3px] border-krono-700/90 text-krono-600 " >
                              <div className=" w-full flex justify-start items-start gap-2.5 text-[16px] font-medium ">
                                   <div className="" ><WandSparkles size={20} strokeWidth={1.5} className=" " /></div>
                                   

                                   <div>Votre CV sera dupliqué et adapter à cette opportunité.</div>
                              </div>

                              
                              {/* Demande de l'accord de l'utilisateur avant d'envoyer ses informations à l'IA */}
                              <div className=" w-full flex flex-col justify-start items-start gap-2 text-[14px] text-krono-600/90 " >
                                   <div className=" textstart text-justify " >
                                        Pour adapter votre CV à cette opportunité, Kröno enverra les informations de l'offre et de votre CV à notre moteur d'IA.
                                        <br />
                                        Vos données seront traitées de manière sécurisée et confidentielle, conformément à notre 
                                        <Link href="/privacy-policy" target="_blank" className=" text-amber-200/90 hover:underline underline-offset-2 transition-all duration-300 ease " >
                                             politique de données par IA
                                        </Link>.
                                        <br />
                                        Vous pouvez révoquer votre consentement à tout moment via les paramètres de votre compte.
                                   </div>

                                   <label htmlFor="ai_data_processing"
                                        className=" group/agree w-full flex justify-start items-start gap-4 cursor-pointer bg-krono-700/55 rounded-xl p-2 hover:bg-krono-700/80 transition-all duration-300 ease "
                                   >
                                        <input type="checkbox" 
                                             name="ai_data_processing" 
                                             id="ai_data_processing"
                                             required
                                             className=" w-5 h-5 p-0.5 accent-amber-200/90 rounded-lg cursor-pointer group-hover/agree:scale-110 transition-all duration-300 ease "
                                             checked={agreed}
                                             disabled={loading}
                                             onChange={(e) => setAgreed(e.target.checked)}
                                        />

                                        <div className=" text-[16px] text-justify font-normal tracking-wide " >
                                             J'accepte que certaines de mes données soient traitées par le moteur d'IA de Kröno pour adapter mon CV à cette opportunité.
                                        </div>
                                   </label>
                              </div>

                         </div>
                         
                         <div className=' self-end md:col-span-2 md:col-start-1 flex flex-row justify-end items-center gap-4 text-[14px] font-semibold mt3 '>
                              <button type='button' className=' bg-red-500/15 hover:bg-red-500/30 border-[1.3px]border-transparenthover:border-red-500/75 hover:text-white text-red-400/60 py-2 px-4 rounded-xl cursor-pointer button ' 
                                   onClick={()=>{
                                        handleClose();
                                   }}
                                   disabled={loading}
                                   style={
                                        loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                   }
                              >Annuler</button>
               
                              <button type="submit" 
                                   className=" w[65%] flex justify-center items-center gap-2 bg-green-300/25 hover:bg-green-300/35 text-green-500 hover:text-white py-2 px-4 rounded-xl cursor-pointer button "
                                   disabled={loading}
                                   style={
                                        loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                   }
                              >
                                   <Save size={18} strokeWidth={1.3} /> Créer cette candidature
                              </button>
                         </div>  
                    </form> 
               </div>
          </Modal>
     )
};

const page = () => {
     const { user, isAuthenticated, isLoading, role } = useAuth();
     const router = useRouter();
     const currentSpaceId = useParams().spaceId as string;

     const [loading, setLoading] = React.useState<boolean>(false);
     const [spaceSection, setSpaceSection] = React.useState<string>("overview");
     const [subSection, setSubSection] = React.useState<string>("applications");
     const [openDeleteModal, setOpenDeleteModal] = React.useState<boolean>(false);
     const [openModals, setOpenModals] = React.useState<{[key: string]: boolean}>({});

     const [infos, setInfos] = React.useState<InfosData>({} as InfosData);
     const [currentDomain, setCurrentDomain]= React.useState<string>("");
     const [projectSearch, SetProjectSearch] = React.useState<string>("");
     const [applicationSearch, SetApplicationSearch] = React.useState<string>("");
     const [appsTag, SetAppsTag] = React.useState<string>("");

     const [recommendationTag, setRecommendationTag] = React.useState<string>("");

     const handleSettingsClose = () =>{
          setInfos({["name"]:space.name, ["goal"]:space.goal || "", ["occupation"]:space.occupation || "", ["domains"]:space.domains || [], ["portfolio_id"]:space.portfolio_id || undefined, ["profil_id"]:space.profil_id || undefined, ["resume_id"]:space.resume_id || undefined, ["meta_data"]:space.meta_data || {}});
          // setInfos({} as InfosData);
     }

     const generateSlug = (title: string) => {
          return title
               .toLowerCase()
               .trim()
               .replace(/[^a-z0-9]+/g, '-') // Remplace les caractères non alphanumériques par des tirets
               .replace(/^-+|-+$/g, ''); // Supprime les tirets au début et à la fin
     }     
     const checkSlugExists = async (slug: string) => {
          const existingPortfolios = await getPortfolioById(user!.id);
          return existingPortfolios.data?.slug === slug;
     };
     
     const [space, setSpace] = React.useState<Record<string, any>>({})
     const getSpace = async () =>{
          let resp;
          resp = await getSpacesById(currentSpaceId, undefined);
          const currentSpace = Array.isArray(resp.data) ? resp.data[0] : resp.data;
          setSpace(currentSpace);
          setInfos({...infos, ["name"]:currentSpace.name, ["goal"]:currentSpace.goal || "", ["occupation"]:currentSpace.occupation || "", ["domains"]:currentSpace.domains || [], ["portfolio_id"]:currentSpace.portfolio_id || undefined, ["profil_id"]:currentSpace.profil_id || undefined, ["resume_id"]:currentSpace.resume_id || undefined, ["meta_data"]:currentSpace.meta_data || {}});
          return currentSpace;
     };
     const updateSpace = async (id:string) => {
          try {
               setLoading(true);
               const loadingToast = toast.loading("Mise à jour en cours...");

               const resp = await updateSpaceById(id, infos);
               
               toast.dismiss(loadingToast);
               toast.success("Mise à jour réussie!");
          } catch {
               toast.error("Erreur lors de la mise à jour!")
          }finally {
               getSpace();
               setLoading(false);
          }          
     };
     const deleteSpace = async (id:string) => {
          try {
               setLoading(true);
               const loadingToast = toast.loading("Suppression en cours...");

               const resp = await deleteSpaceById(id);
               
               toast.dismiss(loadingToast);
               toast.success("Suppression réussie!");
               // router.push("/dashboard");
          } catch {
               toast.error("Erreur lors de la suppression!")
          }finally {
               getProfil();
               getSkills();
               getProjects();
               getPortfolio();
               setLoading(false);
          }          
     };

     const [filteredApplications, setFilteredApplications] = React.useState<Record<string, any>[]>([]);
     const [applications, setApplications] = React.useState<Record<string, any>[]>([]);
     const getApplications = async (appId?:string) => {
          let resp;
          if(!appId){
               resp = await getApplicationsById(currentSpaceId)
          }else{
               resp = await getApplicationsById(currentSpaceId, appId)
          };
          setApplications(resp.data);
          return resp.data
     };
     const updateApplyDoc = async (adId:string, newAppDoc:File) => {
          const appToast = toast.loading("Traitement en cours...")
          try{
               // 1. créer apply doc et un job context

               const formData = new FormData();
               formData.append("file", newAppDoc);
               formData.append("spId", currentSpaceId);

               const response = await fetch(
                    "/api/ai/apply-docs", 
                    {
                         method: "POST",
                         body: formData,
                    }
               );

               const data: {
                    success?: boolean;
                    applyDoc?: {
                         id: string;
                         fileUrl: string;
                         extractedText: string;
                         structuredJobContext: StructuredJobContext;
                         createdAt: string;
                    };
                    error?: string;
               } = await response.json();

               if (!response.ok) {
                    throw new Error(data.error || "Echec lors du chargement du document de l'offre !");
               }

               if (!data.success || !data.applyDoc) {
                    throw new Error("Le document de l'offre n'a pas pu etre chargé.");
               }

               const applyDoc = data.applyDoc;

               // 2. update notre apply doc
               const applyDocData:ApplyDocData = {
                    space_id: currentSpaceId,
                    file_url: applyDoc.fileUrl,
                    extracted_text: applyDoc.extractedText,
                    structured_job_context: applyDoc.structuredJobContext,
               };
               const resp = await updateApplyDocById(adId, applyDocData) ;
               toast.update(appToast, {
                    render: "Document de candidature mis à jour",
                    type: "success",
                    isLoading: false,
                    autoClose: 3000
               })
               return resp.data
          } catch (error: unknown) {
               const message = error instanceof Error
               ? error.message
               : "Erreur lors de la mise à jour du document de candidature";
               
               toast.update(appToast, {
                    render: message ,
                    type: "error",
                    isLoading: false,
                    autoClose: 3000
               })
          }
     };

     // const [appplyDocs, setAppplyDocs] = React.useState<Record<string, any>[]>([]);
     // const getAppplyDocs = async (adId?:string) => {
     //      let resp;
     //      if(!adId){
     //           resp = await getApplyDocsById(currentSpaceId)
     //      }else{
     //           resp = await getApplyDocsById(currentSpaceId, adId)
     //      };
     //      setAppplyDocs(resp.data);
     //      return resp.data
     // };

     const [aiConversations, setAiConversations] = React.useState<Record<string, any>[]>([]);
     const getAiConversations = async (aCId?:string) => {
          let resp;
          if(!aCId){
               resp = await getAiConversationsById(currentSpaceId, undefined)
          }else{
               resp = await getAiConversationsById(currentSpaceId, aCId)
          };
          setAiConversations(resp.data);
          return resp.data
     };

     const [aiGenerations, setAiGenerations] = React.useState<Record<string, any>[]>([]);
     const getAiGenerations = async (aGId?:string) => {
          let resp;
          if(!aGId){
               resp = await getAiGenerationsById(currentSpaceId, undefined)
          }else{
               resp = await getAiGenerationsById(currentSpaceId, aGId)
          };
          setAiGenerations(resp.data);
          return resp.data
     };

     const [filteredProjects, setFilteredProjects] = React.useState<Record<string, any>[]>([]);
     const [projects, setProjects] = React.useState<Record<string, any>[]>([]);
     const getProjects = async (pjtsId?:string[]) => {
          let resp;
          if(!pjtsId){
               resp = await getProjectsById()
          }else{
               if (!Array.isArray(pjtsId)) return [];
               
               resp = await getProjectsById(pjtsId)
          };
          setProjects(resp.data);
          const r = [...resp.data.map((p)=> ({id: p.id, coverImageId:p.coverImageId || "", galleryImagesId:[...(p.galleryImagesId || [])], docsSupId:[...(p.docsSupId || [])]}) )] ;
          return r
     };

     const [projectAssets, setProjectAssets] = React.useState<Record<string, any>[]>([]);
     const getProjectAssets = async (ids?:string[]) => {
          if (!Array.isArray(ids)) return;

          const resp = await getProjectAssetsById(ids);
          setProjectAssets(resp.data);
     };

     const [existingInterests, setExistingInterests] = React.useState<Record<string, any>[]>([]);
     const getInterests = async (ids?:string[]) => {
          if (!Array.isArray(ids)) return;

          const resp = await getInterestsById(ids);
          setExistingInterests(resp.data);
     }

     const [existingLanguages, setExistingLanguages] = React.useState<Record<string, any>[]>([]);
     const getLanguages = async (ids:string[]) => {
          const resp = await getLanguagesByUserId(ids);
          setExistingLanguages(resp.data);
     }

     const [existingXPs, setExistingXPs] = React.useState<Record<string, any>[]>([]);
     const getXPs = async (ids?:string[]) => {
          if (!Array.isArray(ids)) return;
          
          const resp = await getExperiencesById(ids);
          setExistingXPs(resp.data);
     }

     const [existingAwards, setExistingAwards] = React.useState<Record<string, any>[]>([]);
     const getAwards = async (ids?:string[]) => {
          if (!Array.isArray(ids)) return;

          const resp = await getAwardsById(ids);
          setExistingAwards(resp.data);
     }

     const [existingEducation, setExistingEducation] = React.useState<Record<string, any>[]>([]);
     const getEducation = async (ids?:string[]) => {
          if (!Array.isArray(ids)) return;

          const resp = await getEducationsById(ids);
          setExistingEducation(resp.data);
     }

     const [existingProfil, setExistingProfil] = React.useState<Record<string, any>>({});
     const getProfil = async () => {
          const resp = await getProfilById(currentSpaceId);
          setExistingProfil(Array.isArray(resp.data) ? resp.data[0] : resp.data);
          return Array.isArray(resp.data) ? resp.data[0]?.id : resp.data?.id; 
     }

     const [existingSkills, setExistingSkills] = React.useState<Record<string, any>[]>([]);
     const getSkills = async (skillsId?: string[]) => {
          if (!Array.isArray(skillsId)) return;

          const resp = await getSkillsById(skillsId);
          setExistingSkills(resp.data);
     };

     const [existingReferences, setExistingReferences] = React.useState<Record<string, any>[]>([]);
     const getReferences = async (ids?:string[]) => {
          if (!Array.isArray(ids)) return;

          const resp = await getReferencesById(ids);
          setExistingReferences(resp.data);
     }; 

     const [existingEngagements, setExistingEngagements] = React.useState<Record<string, any>[]>([]);
     const getEngagements = async (engsId?: string[]) => {
          if (!Array.isArray(engsId)) return;

          const resp = await getEngagementsById(engsId);
          setExistingEngagements(resp.data);
     };

     const [template, setTemplate] = React.useState<Record<string, any>[]>([]);
     const [colorTheme, setColorTheme] = React.useState<Record<string, any>[]>([]);
     const getTemplateColorTheme = async () => {
          const respTemplate = await getTemplate();
          setTemplate(respTemplate);
          const respColorTheme = await getColorTheme();
          setColorTheme(respColorTheme);
     };

     const [portfolio, setPortfolio] = React.useState<Record<string, any>>({});
     const getPortfolio = async () =>{
          const resp = await getPortfolioById(currentSpaceId);
          setPortfolio(resp.data && resp.data);
          return resp.data?.id;
     };

     const [resume, setResume] = React.useState<Record<string, any>>({});
     const getResume = async () =>{
          const resp = await getMainResumeById(currentSpaceId);
          setResume(resp.data && resp.data);
          return resp.data?.id
     };   

     const [tailoredResumes, setTailoredResumes] = React.useState<Record<string, any>[]>([]);
     const getTailoredResumes = async () =>{
          const resp = await getResumesById(currentSpaceId);
          setTailoredResumes([...(resp.data ? resp.data : []).filter(d=>!d.is_main_resume)]);
          return [...(resp.data ? resp.data : []).map(r=> r?.id)]
     };     

     const [aiRecommendation, setAiRecommendation] = React.useState<RecommendationItem[]>([]);
     const [tagedAiRecommendation, setTagedAiRecommendation] = React.useState<RecommendationItem[]>([]);
     const [totalApplied, setTotalApplied] = React.useState<number>(0);

     const [activities, setActivities] = React.useState<Record<string, any>[]>([]);
     
     const [agreements, setAgreements] = React.useState<Record<string, any>[]>([]);
     const getAgreements = async (id?:string) =>{
          if (!id) {
               const resp = await getOfficialsAgreements();
               setAgreements(Array.isArray(resp.data) ? resp.data : [resp.data]);
          } else{
               const resp = await getOfficialAgreementById(id);
               setAgreements(Array.isArray(resp.data) ? resp.data : [resp.data]);
          }
     };
     const [userAgreements, setUserAgreements] = React.useState<Record<string, any>[]>([]);
     const getCurrentAgreements = async (id?:string) =>{
          if (!id) {
               const resp = await getUserAgreements();
               setUserAgreements(Array.isArray(resp.data) ? resp.data : [resp.data]);
          } else{
               const resp = await getUserAgreements(id);
               setUserAgreements(Array.isArray(resp.data) ? resp.data : [resp.data]);
          }
     };

     const profilCompletePercentage = (profil:Record<string, any>) => {
     // on va calculer le pourcentage de complétion du profil en fonction des champs remplis
          const percent = Math.round(
               (
                    (profil?.last_name && profil?.first_name ? 0.1 : 0) +
                    (profil?.headline ? 0.1 : 0) +
                    (profil?.bio ? 0.1 : 0) + 
                    (profil?.location ? 0.1 : 0) + 
                    (profil?.website ? 0.1 : 0.05) + 
                    (profil?.email ? 0.1 : 0) +
                    (profil?.phone ? 0.1 : 0) +
                    // (profil?.avatarId ? 0.05 : 0) 
                    // + 0.1 +
                    (JSON.stringify(profil?.social_links) !== JSON.stringify({}) ? 0.2 : 0.05) + 
                    (profil?.availability ? 0.1 : 0.05)
               ) * 100          
          );
          return percent
     };     
     const portfolioCompletePercentage = (portfolio:Record<string, any>) => {
     // on va calculer le pourcentage de complétion du profil en fonction des champs remplis
          const percent = Math.round(
               (
                    (portfolio?.title ? 0.1 : 0) +
                    (portfolio?.description ? 0.1 : 0.05) +
                    (portfolio?.profil_Id ? 0.1 : 0) + 
                    (portfolio?.template_id ? 0.1 : 0) + 
                    (portfolio?.theme_id ? 0.1 : 0.05) + 
                    (portfolio?.meta_data?.skillsId?.length > 0 ? 0.1 : 0) +
                    (portfolio?.meta_data?.projectsId?.length > 0 ? 0.1 : 0) +
                    // (profil?.avatarId ? 0.05 : 0) 
                    0.3
               ) * 100          
          );
          return percent
     };     
     const resumeCompletePercentage = (resume:Record<string, any>) => {
     // on va calculer le pourcentage de complétion du profil en fonction des champs remplis
          const percent = Math.round(
               (
                    (resume?.title ? 0.1 : 0) +
                    (resume?.description ? 0.1 : 0.05) +
                    (resume?.profil_Id ? 0.1 : 0) + 
                    (resume?.template_id ? 0.1 : 0) + 
                    (resume?.theme_id ? 0.1 : 0.05) + 
                    (resume?.meta_data?.skillsId?.length > 0 ? 0.1 : 0) +
                    (resume?.meta_data?.projectsId?.length > 0 ? 0.1 : 0.05) +
                    (resume?.meta_data?.languagesId?.length > 0 ? 0.1 : 0) +
                    (resume?.meta_data?.experiencesId?.length > 0 ? 0.1 : 0.05) +
                    (resume?.meta_data?.educatiionsId?.length > 0 ? 0.1 : 0)
               ) * 100          
          );
          return percent
     };

     const resumeDetails = (resumes:Record<string, any>[], profils: Record<string, any>[], 
          existingAwards: Record<string, any>[], existingSkills: Record<string, any>[], 
          projects: Record<string, any>[], existingInterests: Record<string, any>[], existingEducation: Record<string, any>[], existingXPs: Record<string, any>[]
     ) => {
          const resumesDetails:Record<string, any>[] = [];

          const toRecordArray = (value: unknown): Record<string, any>[] => Array.isArray(value)
               ? value.filter((item): item is Record<string, any> => typeof item === "object" && item !== null)
               : [];
          
          for (const selectedResume of resumes) {
               const selectedProfil = profils.find((pf: Record<string, any>) => pf?.id === selectedResume?.profil_id) ?? profils[0] ?? {};

               const resume_meta_data = selectedResume?.meta_data && typeof selectedResume?.meta_data === "object"
                    ? selectedResume.meta_data
                    : {};

               const awardsIds = Array.isArray(resume_meta_data.awardsId) ? resume_meta_data.awardsId : [];
               const skillsIds = Array.isArray(resume_meta_data.skillsId) ? resume_meta_data.skillsId : [];
               const projectsIds = Array.isArray(resume_meta_data.projectsId) ? resume_meta_data.projectsId : [];
               const interestsIds = Array.isArray(resume_meta_data.interestsId) ? resume_meta_data.interestsId : [];
               const educationsIds = Array.isArray(resume_meta_data.educationsId) ? resume_meta_data.educationsId : [];
               const experiencesIds = Array.isArray(resume_meta_data.experiencesId) ? resume_meta_data.experiencesId : [];
               
               const selectedAwards = toRecordArray(existingAwards).filter(s=> awardsIds.some((id:string)=>id === s.id));  
               const selectedSkills = toRecordArray(existingSkills).filter(s=> skillsIds.some((id:string)=>id === s.id));  
               const selectedProjects = toRecordArray(projects).filter(s=> projectsIds.some((id:string)=>id === s.id));  
               const selectedInterests = toRecordArray(existingInterests).filter(s=> interestsIds.some((id:string)=>id === s.id));  
               const selectedEducations = toRecordArray(existingEducation).filter(s=> educationsIds.some((id:string)=>id === s.id));  
               const selectedXPs = toRecordArray(existingXPs).filter(s=> experiencesIds.some((id:string)=>id === s.id));  

               if (selectedResume && JSON.stringify(selectedResume) !== "{}") {
                    resumesDetails.push({
                         id:selectedResume?.id,
                         is_main_resume: selectedResume?.is_main_resume ?? false,
                         resume_title: selectedResume?.title || "",
                         summary: selectedResume?.description ?? selectedProfil?.bio ?? "",
                         availability: selectedProfil?.availability ?? "",
                         profil_headline: selectedProfil?.headline || "",
                         headline_level: selectedProfil?.level,
                         website: selectedProfil?.website,
                         links: {...(selectedProfil?.social_links || {})},
                         skills: selectedSkills?.map((skill) => ({
                              id: skill.id,
                              name: skill.name ?? "",
                              level: skill.level ?? "",
                              category: skill.category ?? "",
                              features: skill.features ?? "",
                         })),

                         experiences: selectedXPs?.map((xp) => ({
                              id: xp.id,
                              title: xp.title ?? "",
                              company: xp.company ?? "",
                              location: xp.location ?? "",
                              start_date: xp.start_date ?? null,
                              end_date: xp.end_date ?? null,
                              description: xp.description ?? "",
                              is_current: Boolean(xp.is_current),
                         })),

                         educations: selectedEducations?.map((edu) => ({
                              id: edu.id,
                              school: edu.school ?? "",
                              degree: edu.degree ?? "",
                              college: edu.college ?? "",
                              location: edu.location ?? "",
                              obtaining_year: edu.obtaining_year ?? null,
                              is_certification: Boolean(edu.is_certification),
                         })),

                         languages: existingLanguages?.flatMap((entry) =>
                              Array.isArray(entry?.meta_data) ? entry.meta_data : []
                         ),

                         awards: selectedAwards?.map((award) => ({
                              id: award.id,
                              title: award.title ?? "",
                              issuer: award.issuer ?? "",
                              obtaining_date: award.obtaining_date ?? null,
                              description: award.description ?? "",
                              url: award.url ?? "",
                         })),

                         projects: selectedProjects?.map((project) => ({
                              id: project.id,
                              title: project.title ?? "",
                              description: project.description ?? "",
                              link: project.link ?? "",
                              skills: Array.isArray(project.skills) ? project.skills : [],
                              period: project.period ?? "",
                              start_date: project.start_date ?? null,
                              end_date: project.end_date ?? null,
                         })),

                         interests: selectedInterests?.flatMap((entry) =>
                              Array.isArray(entry?.meta_data) ? entry.meta_data : []
                         ),
                    })
               }
          }

          return resumesDetails;
     };
     const removePairKV = (keys:string[], objt:Record<string, any>):Record<string, any> =>{
          const keysToRemove = [...keys] as const;

          for (const key of keysToRemove) {
               if (key in objt) {
                    delete objt[key];
               }
          }
          return objt
     };     
     const createApplication = async (agId:string, status: AgreementStatus, resume:Record<string, any>, app: Record<string, string>, doc:File) => {
          const createLoad = toast.loading("Enregistrement de la distinction...");

          try {
               // 1. créer apply doc et un job context, aussi ajouter le consentement en db

               // Aggreement
               await addUserAgreementById(agId, status)

               // doc et context
               
               const formData = new FormData();
               formData.append("file", doc);
               formData.append("spId", currentSpaceId);

               const response = await fetch(
                    `/api/ai/apply-docs`, 
                    {
                         method: "POST",
                         body: formData,
                    }
               );

               const data: {
                    success?: boolean;
                    applyDoc?: {
                         id: string;
                         fileUrl: string;
                         extractedText: string;
                         structuredJobContext: StructuredJobContext;
                         createdAt: string;
                    };
                    error?: string;
               } = await response.json();

               if (!response.ok) {
                    throw new Error(data.error || "Failed to upload apply document");
               }

               if (!data.success || !data.applyDoc) {
                    throw new Error("The apply document was not created.");
               }

               const applyDoc = data.applyDoc;

               // 2. crée application
               const applicationData:ApplicationData = {
                    apply_doc_id:applyDoc.id,
                    company: applyDoc.structuredJobContext.company?.name || "" ,
                    position: applyDoc.structuredJobContext.role.title,
                    status: "draft",
               };

               const application = await createApplicationById(currentSpaceId, applicationData);

               // 3. adapter ce cv avec api/ai/genearate
               //  puis créer aiGeneration
               // utiliser output de generation dans cv et autres adapté(s)

               const data_2:AssistRequest = {
                    spaceId: currentSpaceId, 
                    task: "tailor", 
                    targetTitle: resume.resume_title || `${app.position} at ${app.company}`,
                    targetType: "resume", 
                    targetId: resume.id || "", 
                    input: {
                         company: app.company || "",
                         position: app.position || "",
                         additionnal_detail: app.detail || "",
                         structuredJobContext: applyDoc.structuredJobContext,
                         resume: resume || {}
                    }
               };

               const resp = await fetch(
                    "/api/ai/assist", 
                    {
                         method: "POST",
                         headers: {
                              "Content-Type": "application/json",
                         },
                         body: JSON.stringify(data_2),
                    }
               );

               const genData:AIGenerationSuccess = await resp.json();

               if (!resp.ok) {
                    throw new Error((genData as { error?: string }).error || "Erreur lors de la génération IA.");
               }

               const suggestions = groupAISuggestions(genData.result);

               // Traget CV
               const targetResume = [resume].find((r:Record<string, any>)=> r.id === resume.id) || resume ;

               // 4. dupliquer son profil et appliquer les suggestions
               const targetProfil = [existingProfil].find((r:Record<string, any>)=> r.id === targetResume.profil_id) || existingProfil ;
               const cloneP = await duplicateProfilById(currentSpaceId, targetProfil.id).then(d=>d.data) ;
               
               const tlrP = removePairKV(
                    ["id", "created_at", "user_id", "space_id", "updated_at" ],
                    { ...(cloneP as Record<string, any>) }
               ) as ProfilData;
               tlrP.availability = suggestions.profile.find(s=> s.field === "availability")?.text || cloneP.availability || undefined;
               tlrP.bio = suggestions.profile.find(s=> s.field === "summary")?.text || cloneP.bio || "";
               tlrP.headline = suggestions.profile.find(s=> s.field === "headline")?.text || cloneP.headline || "";
               await updateProfilById(cloneP.id, tlrP);

               // 5. appliquer les suggestions de descriion aux projets
               const targetProjects = projects.filter(p=> targetResume.meta_data.projectsId.some((id:string) => id === p.id));
               const tlrPjts = targetProjects
               .filter(p=> suggestions.project.some(pj=> pj.targetTitle === p.title))
               .map(p=>
                    removePairKV(
                         ["id", "user_id", "created_at", "updated_at" ],
                         { ...(p as Record<string, any>) }
                    ) as projectData
               );

               tlrPjts.map((p, i) => 
                    p.description = suggestions.project.find(pjt=> pjt.targetTitle === p.title 
                    && pjt.field === "description")?.text || p.description
               );

               await Promise.all(tlrPjts.map((p, i)=>
                    updateProjectById(targetProjects[i].id, p)
               ));

               // 6. dupliquer son cv
               
               const cloneR = await duplicateResumeById(currentSpaceId, targetResume.id) ;
               
               const tlrResume = removePairKV(
                    ["id", "user_id", "space_id", "type", "created_at", "updated_at", "downloads_count", "views_count" ],
                    { ...(targetResume as Record<string, any>) }
               ) as ResumeData ;
               tlrResume.title = suggestions.resume.find(s=> s.field === "title")?.text || tlrResume.title  || "CV adapté";
               tlrResume.slug = generateSlug(tlrResume.title);
               tlrResume.description = suggestions.resume.find(s=> s.field === "description")?.text || tlrResume.description;
               tlrResume.is_main_resume = false;
               tlrResume.is_published = false;
               tlrResume.meta_data = tlrResume.meta_data || {};
               tlrResume.profil_Id = cloneP.id || tlrResume.profil_Id;
               await updateResumeById(cloneR.data, tlrResume);

               // 7. mettre à jour le space
               const sp_meta_data:Record<string, any>= space?.meta_data && typeof space.meta_data === "object"
                    ? (space.meta_data as Record<string, any>)
                    : {};
               sp_meta_data.applyDocsId= [applyDoc.id, ...(sp_meta_data.applyDocsId || [])];
               sp_meta_data.applicationsId= [application.data, ...(sp_meta_data.applicationsId || [])];
               await updateSpaceById(space.id, {name:space.name, goal:space.goal, occupation:space.occupation, domains:space.domains, profil_id:space.profil_id, portfolio_id:space.portfolio_id, resume_id: space.resume_id, meta_data:data})
               
               toast.update(createLoad, { 
                    render: "Candidature ajoutée", 
                    type: "success", 
                    isLoading: false, 
                    autoClose: 3000 
               });
          } catch (error) {
               toast.update(createLoad, { 
                    render: "Une erreur est survenue", 
                    type: "error", 
                    isLoading: false, 
                    autoClose: 3000 
               });
          } finally {
               await getSpace();
               await getApplications();
               await getTailoredResumes();
          }          
     };

     const applyAISuggestion = async (
          id:string,
          suggestion: AISuggestion,
          idx:number
     ) => {
          const loadingToast = toast.loading("Application de la suggestion...");
          
          try {
               if (!suggestion.text.trim()) {
                    throw new Error("La suggestion est vide.");
               }
          
               const targetId = suggestion.targetId;
          
               if (!targetId) {
                    throw new Error( "Cette suggestion ne possède pas d'identifiant de cible." );
               }
          
               switch (suggestion.targetType) {
                    case "profile": {
                         const payload: Partial<ProfilData> = {};
               
                         if (suggestion.field === "headline") {
                              payload.headline = suggestion.text;
                         } else if (suggestion.field === "summary") {
                              payload.bio = suggestion.text;
                         } else if (suggestion.field === "availability") {
                              payload.availability = suggestion.text;
                         } else {
                              throw new Error( `Le champ ${suggestion.field} n'est pas valide pour un profil.` );
                         }
               
                         await updateProfilById(targetId, payload);
                         break;
                    }
               
                    case "project": {
                         const project = projects.find((item) => item.id === targetId);
               
                         if (!project) {
                              throw new Error("Projet introuvable.");
                         }
               
                         const payload: Partial<projectData> = {
                              title: project.title ?? "",
                              description: project.description ?? "",
                              skills: Array.isArray(project.skills) ? project.skills : [],
                         };
               
                         if (suggestion.field === "title") {
                              payload.title = suggestion.text;
                         } else if (suggestion.field === "description") {
                              payload.description = suggestion.text;
                         }  else if (suggestion.field === "skills") {
                              let skills: unknown;
                    
                              try {
                                   // skills = JSON.parse(suggestion.text);
                                   const parsed: unknown = JSON.parse(suggestion.text);

                                   if (
                                        !Array.isArray(parsed) ||
                                        !parsed.every((skill): skill is string => typeof skill === "string")
                                   ) {
                                        throw new Error();
                                   }

                                   skills = parsed;
                              } catch {
                                   throw new Error("La suggestion de compétences doit être un tableau JSON.");
                              }
                    
                              if (!Array.isArray(skills) || !skills.every((skill) => typeof skill === "string") ){
                                   throw new Error("Format de compétences invalide.");
                              }
               
                              payload.skills = skills;
                         } else {
                              throw new Error(`Le champ ${suggestion.field} n'est pas valide pour un projet.`);
                         }
               
                         await updateProjectById(targetId, payload);
                         break;
                    }
          
                    case "resume": {
                         if (suggestion.field !== "title" && suggestion.field !== "summary") {
                              throw new Error(`Le champ ${suggestion.field} n'est pas modifiable.`);
                         }
               
                         await updateResumeById(targetId, 
                              {...(suggestion.field === "title"
                              ? { title: suggestion.text }
                              : { description: suggestion.text }),
                              }
                         );
               
                         break;
                    }
               
                    case "portfolio": {
                         if ( suggestion.field !== "description" && suggestion.field !== "link" ) {
                              throw new Error(`Le champ ${suggestion.field} n'est pas disponible pour un portfolio.`);
                         }
               
                         await updatePortfolioById(targetId, 
                              {...(suggestion.field === "description" && { description: suggestion.text }), }
                         );
               
                         break;
                    }
               
                    case "resource":
                         throw new Error( "Les ressources ne possèdent pas encore de table de destination." );
               }

               await updateAiGenerationById(id, {space_id:currentSpaceId, conversation_id:undefined, meta_data:{idx:idx, applied:true}},)
          
               toast.update(loadingToast, {
                    render: "Suggestion appliquée",
                    type: "success",
                    isLoading: false,
                    autoClose: 2500,
               });          
               
               const metaData = space?.meta_data ?? {};
               const [portfolioData, resumeData, profilData, projectsData,
                    tailoredResumesData, aiGenerationsData
               ] = await Promise.all([
                    getPortfolio(),
                    getResume(),
                    getProfil(),
                    // getInterests(metaData.interestsId ?? []),
                    getProjects(metaData.projectsId ?? []),
                    getTailoredResumes(),
                    getAiGenerations()
               ]);

               const ids = [
                    profilData,
                    portfolioData,
                    resumeData,
                    ...(tailoredResumesData || []),
                    ...(metaData.projectsId ?? []), 
                    ...(metaData.interestsId ?? []), 
                    ...(metaData.experiencesId ?? []), 
                    ...(metaData.awardsId ?? []),
                    ...(metaData.educationsId ?? []),
                    ...(metaData.skillsId ?? [])
               ].filter((id): id is string => Boolean(id));
               
               const sugs:RecommendationItem[] = aiGenerationsData.flatMap((aigen) => {
                    if (aigen.task !== "recommendation") {
                         return [];
                    }
               
                    const generationSuggestions = Array.isArray(aigen.output?.suggestions)
                         ? aigen.output.suggestions
                         : [];
               
                    const pendingSuggestions = generationSuggestions
                    .map((suggestion: AISuggestion, suggestionIndex: number) => (
                         { suggestion, suggestionIndex, }
                    ))
                    .filter( ({ suggestion }) =>
                         Boolean(suggestion.targetId) &&
                         ids.includes(suggestion.targetId!) &&
                         suggestion.applied !== true
                    );
               
                    if (pendingSuggestions.length === 0) {
                         return [];
                    }
               
                    return pendingSuggestions.map(({ suggestion, suggestionIndex }) => ({
                         ...suggestion,
                         generationId: aigen.id,
                         suggestionIndex,
                    }));
               });

               setAiRecommendation(sugs);

          } catch (error) {
               console.error("applyAISuggestion error:", error);
          
               toast.update(loadingToast, {
                    render: "Une erreur est survenue lors de l'application de la suggestion.",
                    type: "error",
                    isLoading: false,
                    autoClose: 3500,
               });
          }
     };

     const handleApplicationSearch = (search:string, isTag?:true) => {
          setLoading(true);
          if (search) {
               if (isTag) {
                    setFilteredApplications([...applications.filter((app:Record<string, any>)=> 
                         app.status.toLowerCase().includes(search.toLocaleLowerCase()) 
                    )]) 
               } else {
                    setFilteredApplications([...applications.filter((app:Record<string, any>)=> 
                         app.position.toLowerCase().includes(search.toLocaleLowerCase()) 
                         || app.company.toLowerCase().includes(search.toLocaleLowerCase()) 
                    )]) 
                    
               }
               
          } else if (user?.id)  {
               setApplications(applications);  // Recharger si recherche vide
          }
          setLoading(false);
     };
     const handleRecommendationsSearch = (search:string) => {
          setLoading(true);
          if (search) {
               setTagedAiRecommendation([...aiRecommendation.filter((r)=> 
                    r.importance.toLowerCase().includes(search.toLocaleLowerCase()) 
               )])
          } else if (user?.id)  {
               setTagedAiRecommendation(aiRecommendation);  // Recharger si recherche vide
          }
          setLoading(false);
     };
     const handleProjectSearch = (search:string) => {
          setLoading(true);
          if (search) {
               setFilteredProjects([...projects.filter((p:Record<string, any>)=> p.title.toLowerCase().includes(search.toLocaleLowerCase()))])
          } else if (user?.id)  {
               setFilteredProjects(projects);  // Recharger si recherche vide
          }
          setLoading(false);
     }
     const deleteProject = async (id:string) => {
          setLoading(true);
          const load = toast.loading("Suppression en cours...");
          try {
               const data:Record<string, any>=
                    space?.meta_data && typeof space.meta_data === "object"
                         ? (space.meta_data as Record<string, any>)
                         : {};
               data.projectsId= (data.projectsId as string[]).filter(pId=> pId !== id);
               await updateSpaceById(space.id, {name:space.name, goal:space.goal, occupation:space.occupation, domains:space.domains, profil_id:space.profil_id, portfolio_id:space.portfolio_id, resume_id: space.resume_id, meta_data:data})
               toast.update(load, {
                    render: "Project retiré",
                    type: "success",
                    isLoading: false,
                    autoClose: 3000,
               }) 
          } catch (e) {
               toast.update(load, {
                    render: "Erreur lors de la suppression",
                    type: "error",
                    isLoading: false,
                    autoClose: 3000,
               });
               console.error(e);
          } finally {
               getSpace();
               setOpenModals(prev => Object.keys(prev).reduce((acc, key) => ({ ...acc, [key]: false }), {}));
               setLoading(false);
          } 
     };
     
     const deleteResume = async (id:string) => {
          setLoading(true);
          const loadingToast = toast.loading("Suppression en cours...");
          
          try {                
               await updateSpaceById(currentSpaceId, {name:space.name, goal:space.goal || undefined, occupation:space.occcupation || undefined, domains:space.domains || undefined, profil_id:space.profil_id || undefined, portfolio_id:space.portfolio_id, resume_id:undefined, meta_data:space.meta_data || undefined });
               
               const resp = await deleteDocumentById(id);          
               
               toast.update(loadingToast, {
                    render: "CV supprimé!",
                    type: "success",
                    isLoading: false,
                    autoClose: 3000,
               });
          } catch (error) {
               console.error("Error deleting resume: \n", error);
               toast.update(loadingToast, {
                    render: "Erreur lors de la suppression!",
                    type: "error",
                    isLoading: false,
                    autoClose: 3000,
               });
          }finally {
               getResume();
               setOpenModals(prev=>Object.keys(prev).reduce((acc, key) => ({ ...acc, [key]: false }), {}));
               setLoading(false);
          }          
     };
     const deletePortfolio = async (id:string) => {
          setLoading(true);
          const loadingToast = toast.loading("Suppression en cours...");
          
          try {
               await updateSpaceById(currentSpaceId, {name:space.name, goal:space.goal || undefined, occupation:space.occupation || undefined, domains:space.domains || undefined, profil_id:space.profil_id || undefined, portfolio_id:undefined, resume_id:space.resume_id || undefined, meta_data:space.meta_data || undefined });
               
               const resp = await deleteDocumentById(id);
                              
               toast.update(loadingToast, {
                    render: "Portfolio supprimé",
                    type: "success",
                    isLoading: false,
                    autoClose: 3000,
               });
          } catch (e) {
               toast.update(loadingToast, {
                    render: "Erreur lors de la suppression!",
                    type: "error",
                    isLoading: false,
                    autoClose: 3000,
               });
               console.error("Erreur lors de la suppression!", e)
          }finally {
               getPortfolio();
               setOpenModals(prev=>Object.keys(prev).reduce((acc, key) => ({ ...acc, [key]: false }), {}));
               setLoading(false);
          }
          
     };
     
     React.useEffect(() => {          
          if (!user?.id) return;

          const load_data = async () => {
               setLoading(true);
               try {
                    const spaceData = await getSpace();
                    const metaData = spaceData?.meta_data ?? {};

                    const [portfolioData, resumeData, profilData, skillsData, educationData, 
                         awardsData, experiencesData, languagesData, interestsData, projectsData,
                         engagementsData, referencesData, applicationsData, aiGenerationsData, agreementsData, 
                         currentAgreementsData, tailoredResumesData, colorThemestemplatesData
                    ] = await Promise.all([
                         getPortfolio(),
                         getResume(),
                         getProfil(),
                         getSkills(metaData.skillsId ?? []),
                         getEducation(metaData.educationsId ?? []),
                         getAwards(metaData.awardsId ?? []),
                         getXPs(metaData.experiencesId ?? []),
                         getLanguages(metaData?.languagesId ?? []),
                         getInterests(metaData.interestsId ?? []),
                         getProjects(metaData.projectsId ?? []),
                         getEngagements(metaData.engagementsId ?? []),
                         getReferences(metaData.referencesId ?? []),
                         getApplications(),
                         getAiGenerations(),
                         getAgreements(),
                         getCurrentAgreements(),
                         getTailoredResumes(),
                         getTemplateColorTheme(),
                    ]);

                    const assetIds = projectsData.flatMap(prj=> [
                         ...(prj.galleryImagesId || []).map(id=> id),
                         ...(prj.docsSupId || []).map(id=> id),
                         prj.coverImageId || "",
                    ]);
                    await getProjectAssets(assetIds);

                    const ids = [
                         profilData,
                         portfolioData,
                         resumeData,
                         ...(tailoredResumesData || []),
                         ...(metaData.projectsId ?? []), 
                         ...(metaData.interestsId ?? []), 
                         ...(metaData.experiencesId ?? []), 
                         ...(metaData.awardsId ?? []),
                         ...(metaData.educationsId ?? []),
                         ...(metaData.skillsId ?? []),
                         ...(metaData.engagementsId ?? []),
                    ].filter((id): id is string => Boolean(id));
                    
                    const sugs:RecommendationItem[] = aiGenerationsData.flatMap((aigen) => {
                         if (aigen.task !== "recommendation") {
                              return [];
                         }
                    
                         const generationSuggestions = Array.isArray(aigen.output?.suggestions)
                              ? aigen.output.suggestions
                              : [];
                    
                         const pendingSuggestions = generationSuggestions
                         .map((suggestion: AISuggestion, suggestionIndex: number) => (
                              { suggestion, suggestionIndex, }
                         ))
                         .filter( ({ suggestion }) =>
                              Boolean(suggestion.targetId) &&
                              ids.includes(suggestion.targetId!) &&
                              suggestion.applied !== true
                         );
                    
                         if (pendingSuggestions.length === 0) {
                              return [];
                         }
                    
                         return pendingSuggestions.map(({ suggestion, suggestionIndex }) => ({
                              ...suggestion,
                              generationId: aigen.id,
                              suggestionIndex,
                         }));
                    });

                    setAiRecommendation(sugs);
               
               } catch (error) {
                    toast.error("Erreur de chargement initial");
                    console.error("Erreur de chargement initial :", error);
               } finally {
                    setLoading(false);
               }
          };

          load_data();
     },[user?.id, currentSpaceId]);

     React.useEffect(() => {
          setLoading(true);
          if (!projectSearch) {
               setFilteredProjects(projects);
          }
          if (!applicationSearch) {
               setFilteredApplications(applications);
          }
          if (!recommendationTag) {
               setTagedAiRecommendation(aiRecommendation);
          }
          if (aiRecommendation && (aiRecommendation.length > 0) ) {
               const t = aiRecommendation.filter(ar=> ar.applied === true)?.length || 0;
               setTotalApplied(t);
          }
          setLoading(false);
     }, [projects, projectSearch, applications, applicationSearch, aiRecommendation, recommendationTag]);
     
     // Mettre à jour les activités quand les données changent
     React.useEffect(() => {
          const proj: Record<string, any>[] = projects.map((project) => ({ ...project, type: "project" }));
          const awd: Record<string, any>[] = existingAwards.map((award) => ({ ...award, type: "award" }));
          const edu: Record<string, any>[] = existingEducation.map((education) => ({ ...education, type: "education" }));
          const int: Record<string, any>[] = existingInterests.map((interest) => ({ ...interest, type: "interest" }));
          const lng: Record<string, any>[] = existingLanguages.map((language) => ({ ...language, type: "language" }));
          const skl: Record<string, any>[] = existingSkills.map((skill) => ({ ...skill, type: "skill" }));
          const xp: Record<string, any>[] = existingXPs.map((experience) => ({ ...experience, type: "xp" }));
          const app: Record<string, any>[] = applications.map((app) => ({ ...app, type: "application" }));
          const engs: Record<string, any>[] = existingEngagements.map((eng) => ({ ...eng, type: "engagement" }));
          const refs: Record<string, any>[] = existingReferences.map((ref) => ({ ...ref, type: "reference" }));
          const sps: Record<string, any>[] = [{...space, type: "space" }];
          const pf: Record<string, any>[] = existingProfil && JSON.stringify(existingProfil) !== "{}" ? [{...existingProfil, type: "profil" }] : [];
          const ptf: Record<string, any>[] = portfolio && JSON.stringify(portfolio) !== "{}" ? [{...portfolio, type: "portfolio" }] : [];
          const rs: Record<string, any>[] = resume && JSON.stringify(resume) !== "{}" ? [{...resume, type: "resume" }] : [];

          const allActivities = [
               ...(proj || []), 
               ...(awd || []), 
               ...(edu || []),
               ...(int || []),
               ...(lng || []),
               ...(skl || []),
               ...(xp || []),
               ...(app || []),
               ...(pf || []),
               ...(ptf || []),
               ...(rs || []),
               ...(sps || []),
               ...(engs || []),
               ...(refs || []),
          ].sort((a, b) => new Date(b?.updated_at).getTime() - new Date(a?.updated_at).getTime())
          // .filter(item => Object.keys(item).length > 0);  // Filtre les objets vides
          ;

          setActivities(allActivities || []);
     },[projects, portfolio, resume, existingAwards, existingEducation, existingInterests, existingLanguages, existingSkills, existingXPs, existingProfil, applications]);
     const testSuggestion: RecommendationItem = {
          targetId: "9172131d-be19-455c-948c-1d99b0afb6df",
          targetType: "profile",
          field: "headline",
          text: "Engineer profile updated",
          reason: "It is coherent",
          importance: "high",
          applied: false,
          generationId: "gen-123",
          suggestionIndex: 0
     };

     if (loading || isLoading) {
          return (
               <div className=' w-full h-[100vh] flex justify-center items-center p-2 ' >
                    <Loader2 size={36} strokeWidth={2} className=' text-krono-100/90 animate-spin transition-all duration-300 ease ' />
               </div>
          )
     }

     return (
          <div className='theme_1 relative w-full flex flex-row items-stretch gap-0 bgkrono-1000 min-hscreen' >
               {/* <div className="absolute inset-0 h-full w-full bg-[linear-gradient(to_right,#55627034_1px,transparent_1px),linear-gradient(to_bottom,#55627034_1px,transparent_1px)] bg-size-[56px_56px] mask[radial-gradient(ellipse_50%_90%_at_50%_50%,#000_88%,transparent_100%)] -z-50"/> */}
               {/* <div className="absolute inset-0 h-full w-full bg-[radial-gradient(#55627034_2px,transparent_2px)] bg-size-[22px_22px] mask-[radial-gradient(ellipse_50%_90%_at_50%_50%,#000_88%,transparent_100%)] -z-50"/>  */}
          
               {/* Sidebar */}
               <SideBar 
                    currentSection={"spaces"} 
                    currentSpace={currentSpaceId}
                    ContainerClassName=" z-20"
                    SBclassName='' 
               />

               <DotsBackground effect="repel" radius={118} force={8} className=" inset-0 h-full w-full">
                    <div className=' w-full h-screen flex flex-col justify-start items-center gap-8 min-[485px]:max-[960px]:p-4 p-3 text-gray-50/90 textkrono-10 overflow-auto scroll-auto  ' >
                         <div className=' relative shrink-0 w-full flex flex-col justify-center items-start gap-2.5 p-3 bg-linear-to-br from-krono-925/50 to-krono-200/35 rounded-2xl ' >
                              <div className=' text-[13px] font-medium text-krono-600 ' >
                                   ESPACE • {space?.name}
                              </div>

                              <div className=' relative w-full pl-2 flex flex-col gap-2 text-[14px] '>
                                   <div className=' relative w-fit flex justify-start items-start gap-2 z-10 ' >
                                        {/* <Orbit size={32} strokeWidth={1.75} className=' text-krono-250/85' />  */}
                                        <span className=" text-[28px] font-semibold font-bricolage_grotesque " >{space?.name}</span>
                                        
                                        <div className={` absolute -top-1 -right-4 flex flex-col justify-center items-center gap-2 `} 
                                             onMouseEnter={(e)=>{
                                                  (e.currentTarget.firstChild as HTMLDivElement).classList.remove("hidden");
                                                  (e.currentTarget.firstChild as HTMLDivElement).classList.add("slide-top")
                                             }}
                                             onMouseLeave={(e)=>{
                                                  (e.currentTarget.firstChild as HTMLDivElement).classList.add("hidden");
                                                  (e.currentTarget.firstChild as HTMLDivElement).classList.remove("slide-top")
                                             }}
                                        >
                                             <div className={` hidden absolute top-[-160%] left-1/2 -translatey-1/2 -translate-x-1/2 px-1.5 py-px mb-1 rounded-2xl text-[12px] font-medium border-[1.3px] ${space ? "bg-krono-200/25 border-krono-200/65 text-krono-200/85" : "bg-amber-400/20 border-amber-400/80 text-amber-400/80" } transition-all duration-150 ease-out `} >
                                                  courrant
                                             </div>
                                             <div className={` w-3 h-3 flex justify-center items-center rounded-full ${space ? "bg-krono-200/80" : "bg-amber-400/80" }`}>
                                                  {/* <span className={` w-4 h-4 rounded-full transition-all duration-600 ease animate-pulse z-0 ${space ? "bg-krono-200/80" : "bg-amber-400/80" }`} /> */}
                                                  <span className={` w-3 h-3 rounded-full transition-all duration-600 ease animate-ping z-10 ${space ? "bg-krono-200/80" : "bg-amber-400/80" }`} />
                                             </div>
                                        </div>
                                   </div>

                                   {space.occupation !== "" && (
                                        <div className=' w-full flex items-start gap-2 text-start z-10 ' >
                                             <Wrench size={18} strokeWidth={1.5} className=' text-krono-100/90' />
                                             {space.occupation}
                                        </div>
                                   )}

                                   <div className=' w-full flex justify-start items-start gap-2.5 text-start line-clamp-3 z-10 '>
                                        <Tag size={18} strokeWidth={1.5} className=' text-krono-400/80' />
                                        {space.domains?.map((d:string, idx:number)=>(
                                             <div key={`do_${d}_${idx}`} >{`${d} •`}</div>
                                        ))}
                                   </div>

                                   <div className=' w-full flex justify-start items-start gap-3 text-start z-10 '>
                                        <div className=" p-0.5 ">
                                             <Flag size={18} strokeWidth={1.5} className=' text-amber-400/75' />
                                        </div>
                                        
                                        <span className=" line-clamp-2 ">{space?.goal}</span>
                                   </div>
                                   
                                   <div className=' text-[13px] font-medium text-krono-600 z-10 ' >
                                        Dernière mise à jour: {fmtDate(space.updated_at)}
                                   </div>

                                   <div className=' w-fit absolute top-1/2 -translate-y-1/2 right-2 p-2 bgkrono-200/25 text-krono-200/75 rounded-lg z-20 '
                                        
                                   >
                                        <Drama size={150} strokeWidth={0.75} className=" opacity-60 max-md:opacity-40 z-0 transition-all duration-300 ease" />
                                   </div>
                              </div>

                              <div className=' relative flex flex-row flex-wrap justify-start items-center gap-2 p-1 rounded-3xl border-[1.3px]border-krono-700/90 bg-gray-700/70 overflow-hidden isolate ' >
                                   <button type="button" className={` shrink-0 flex gap-1 justify-center items-center text-[14px] px-2 py-1.5 border[1.3px] bgkrono-700/70 transition-all duration-250 ease active:translate-y-1 ${spaceSection === "overview" ? "shadow-[inset_-1px_1.5px_1px_rgba(255,255,255,0.3),inset_1px_-3px_2px_rgba(0,0,0,0.5)] border-cyan-400/85text-cyan-400/85 bg-slate-700/70" : " bg-krono-200/18 backdrop-blur-lg"} rounded-3xl cursor-pointer z-10 `} 
                                        onClick={(e)=>{
                                             e.preventDefault();
                                             setSpaceSection("overview");
                                        }}
                                        disabled={loading}
                                        style={
                                             loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                        }
                                   >
                                        <List size={16} strokeWidth={1.5} />
                                        <div>Détails</div> 
                                   </button>
                                   <button type="button" className={` shrink-0 flex gap-1 justify-center items-center text-[14px] px-2 py-1.5 border[1.3px] bgkrono-700/70 transition-all duration-250 ease active:translate-y-1 ${spaceSection === "creation" ? "shadow-[inset_-1px_1.5px_1px_rgba(255,255,255,0.3),inset_1px_-3px_2px_rgba(0,0,0,0.5)] border-cyan-400/85text-cyan-400/85 bg-slate-700/70" : " bg-krono-200/18 backdrop-blur-lg"} rounded-3xl cursor-pointer z-10 `} 
                                        onClick={(e)=>{
                                             e.preventDefault();
                                             setSpaceSection("creation");
                                        }}
                                        disabled={loading}
                                        style={
                                             loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                        }
                                   >
                                        <Briefcase size={16} strokeWidth={1.6} />
                                        <div>Créations</div>
                                   </button>
                                   <button type="button" className={` shrink-0 flex gap-1 justify-center items-center text-[14px] px-2 py-1.5 border[1.3px] bgkrono-700/70 transition-all duration-250 ease active:translate-y-1 ${spaceSection === "settings" ? "shadow-[inset_-1px_1.5px_1px_rgba(255,255,255,0.3),inset_1px_-3px_2px_rgba(0,0,0,0.5)] border-cyan-400/85text-cyan-400/85 bg-slate-700/70" : " bg-krono-200/18 backdrop-blur-lg"} rounded-3xl cursor-pointer z-10 `} 
                                        onClick={(e)=>{
                                             e.preventDefault();
                                             setSpaceSection("settings");
                                        }}
                                        disabled={loading}
                                        style={
                                             loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                        }
                                   >
                                        <Settings2 size={16} strokeWidth={1.6} className=' max[485px]:hidden' />
                                        <div className=' max-[485px]:hidden'>Paramètres</div>
                                        {/* <div className=' min-[485px]:hidden' >•••</div> */}
                                   </button> 

                                   <div className=" absolute top-px left-1 w-10 h-26 rounded-full blur-[28px] opacity0 bg-radial from-krono-200/80 to-transparent z-0 " />
                                   <div className=" absolute -bottom-25 -right-18 w-62 h-32 rounded-full blur-[46px] opacity0 bg-radial from-krono-200/85 to-transparent z-0 " />                                           
                              </div>
                         </div>

                         {!loading && spaceSection === "overview" && (
                              <div className=' shrink-0 w-full flex flex-col justify-start items-center gap-4 p-3 max-md:p-2 text-[16px] bg-krono-750/60 border-[1.3px] border-krono-700/90 rounded-2xl ' >
                                   <div className=' flex gap-2 items-center w-full text-start text-[15px] uppercase tracking-wider ' >
                                        <div className=" bg-krono-200/30 rounded-lg p-2 " >
                                             <ChartColumn size={16} strokeWidth={1.5} className=' text-krono-200/85' />
                                        </div>
                                        Stats rapides
                                   </div>

                                   <div className=' w-full grid md:grid-cols-4 gap-4 min-[485px]:max-md:grid-cols-2 max-[485px]:grid-cols-1 max-[1050px]:md:grid-cols-[2fr_1.5fr] max-[1050px]:md:grid-rows-2 justify-center items-center '>
                                        <div className=' w[25vw] max-md:min-[485px]w-[47vw] max-[485px]:w-full shrink-0 relative h-[10rem] flex flex-col justify-start items-start gap-2 bg-krono-750/60 backdropblur-md bgkrono-900/35 border-[1.3px]border-krono-700 rounded-2xl p-2 overflow-hidden isolate '>
                                             <div className=' w-full flex flex-row items-center justify-start gap-3 z-10 '>
                                                  <div className='backdrop-blur-xs bg-violet-400/20 bgkrono-700 p-1 rounded-lg z-10'>
                                                       <Eye size={28} strokeWidth={1.5} className='' />
                                                  </div>                                             
                                                  <div className=' '>
                                                       Total des Visites
                                                  </div>
                                             </div>

                                             <div className=' w-full h-full flex flex-row justify-between items-center gap-3 p-1.5 z-10 ' >
                                                  <div className=' h-full flex flex-col justify-between items-center gap-2 '>
                                                       <div className=' w-full text-center text-2xl font-bold tracking-wider'>
                                                            1820
                                                       </div>
                                   
                                                       <div className=' w-full flex flex-row justify-start items-center gap-2 text-[14px] '>
                                                            <div className=' font-medium text-krono-200 '>
                                                                 +2%
                                                            </div>
                                                            <div>
                                                                 ce mois
                                                            </div>
                                                       </div>                         
                                                  </div>
                                                  
                                                  <Charts 
                                                       data={[
                                                            {"date":"2026-03-01", "income":50000},
                                                            {"date":"2026-03-02", "income":49000},
                                                            {"date":"2026-03-03", "income":66000},
                                                            {"date":"2026-03-04", "income":16000},
                                                            {"date":"2026-03-05", "income":93000},
                                                            {"date":"2026-03-06", "income":70000},
                                                            {"date":"2026-03-07", "income":89000},
                                                       ]}
                                                       type='area'
                                                       className='w-[55%] h-full pt5 z-10 '
                                                       lineStrokeColor="#a684ff"
                                                       lineStrokeWidth={2}
                                                  />
                                             </div>

                                             <div className=" absolute top-px left-1 w-10 h-26 rounded-full blur-[28px] opacity0 bg-radial from-violet-400/80 to-transparent z-0 " />
                                             <div className=" absolute -bottom-20 -right-16 w-62 h-32 rounded-full blur-[46px] opacity0 bg-radial from-violet-500/85 to-transparent z-0 " />
                                        </div>
                              
                                        <div className=' w[25vw] max-md:min-[485px]w-[47vw] max-[485px]:w-full shrink-0 relative h-[10rem] flex flex-col justify-start items-start gap-2 bg-krono-750/60 bgkrono-900/35 backdropblur-[1px] border-[1.3px]border-krono-700 rounded-2xl p-2 overflow-hidden isolate '>
                                             <div className=' w-full flex flex-row items-center justify-start gap-3 z-10 '>
                                                  <div className='backdrop-blur-xs bg-teal-500/25 bgkrono-700 p-1 rounded-lg z-10 ' >
                                                       <MousePointer size={28} strokeWidth={1.5} className='' />
                                                  </div>
                                                  <div className=' text-[14px] '>
                                                       Temps moyen passé
                                                  </div>
                                             </div>
                              
                                             <div className=' w-full h-full flex flex-row justify-between items-center gap-3 overflow-hidden z-10 ' >
                                                  <div className=' w-full h-full flex flex-col justify-around items-start gap-2 '>
                                                       <div className=' flex justify-center items-center text-center gap-1.5 w-full text-2xl font-bold tracking-wider'>
                                                            45 <span className=' text-[14px] italic' > (min)</span>
                                                       </div>
                                   
                                                       <div className=' w-full flex flex-row justify-start items-center gap-2 text-[14px] '>
                                                            <div className=' font-medium text-krono-200 '>
                                                                 +9%
                                                            </div>
                                                            <div>
                                                                 ce mois
                                                            </div>
                                                       </div>                    
                                                  </div>
                                                  <div className=' h-full flex flex-col justify-end items-center max[1350px]:pt-32.75 borderborder-teal-400/35 ' >
                                                       <Circle 
                                                            scale={60}
                                                            order={45} 
                                                            circleWidth="w-[6rem]"
                                                            orderClassName='text-[14px] absolute inset-0 flex items-center justify-center font-medium'
                                                            circle1ClassName='stroke-krono-700 stroke-[6px]'
                                                            circle2ClassName='stroke-teal-400/65 stroke-[6px] '
                                                       >
                                                       </Circle>
                                                  </div>                    
                                             </div>
                                             
                                             <div className=" absolute top-px left-1 w-10 h-26 rounded-full blur-[28px] opacity0 bg-radial from-teal-400/80 to-transparent z-0 " />
                                             <div className=" absolute -bottom-20 -right-16 w-62 h-32 rounded-full blur-[46px] opacity0 bg-radial from-teal-500/85 to-transparent z-0 " />
                                        </div>
                                        
                                        <div className=' w[25vw] max-md:min-[485px]w-[47vw] max-[485px]:w-full shrink-0 relative h-[10rem] flex flex-col justify-start items-start gap-2 bg-krono-750/60 bgkrono-900/35 backdropblur-md border-[1.3px]border-krono-700 rounded-2xl p-2 overflow-hidden isolate '>
                                             <div className=' w-full flex flex-row items-center justify-start gap-3 z-10 '>
                                                  <div className='backdrop-blur-xs bg-amber-400/25 bgkrono-700 p-1 rounded-lg z-10 '>
                                                       <ArrowDownToLine size={28} strokeWidth={1.5} className='' />
                                                  </div>
                                                  <div className=' '>
                                                       CV télécharger
                                                  </div>
                                             </div>
                              
                                             <div className=' w-full h-full flex flex-row justify-between items-center gap-3 z-10 ' >
                                                  <div className=' h-full flex flex-col justify-between items-center gap-2 '>
                                                       <div className=' w-full text-center text-2xl font-bold tracking-wider'>
                                                            60
                                                       </div>                         
                                                       <div className=' w-full flex flex-row justify-start items-center gap-2 text-[14px] '>
                                                            <div className=' font-medium text-krono-200 '>
                                                                 +9%
                                                            </div>
                                                            <div>
                                                                 ce mois
                                                            </div>
                                                       </div>
                                                  </div>
                                                  
                                                  <Charts
                                                       data={[
                                                            {"date":"2026-03-01", "income":50000},
                                                            {"date":"2026-03-02", "income":49000},
                                                            {"date":"2026-03-03", "income":66000},
                                                            {"date":"2026-03-04", "income":16000},
                                                            {"date":"2026-03-05", "income":93000},
                                                            {"date":"2026-03-06", "income":70000},
                                                            {"date":"2026-03-07", "income":89000},
                                                       ]}
                                                       type={"bar"}
                                                       className='w-[55%] h-full pt5 z-10 '
                                                       lineStrokeColor="#ffb900"
                                                       lineStrokeWidth={"1.5px"}
                                                  />
                                             </div>
                                             
                                             
                                             <div className=" absolute top-px left-1 w-10 h-26 rounded-full blur-[28px] opacity0 bg-radial from-amber-400/80 to-transparent z-0 " />
                                             <div className=" absolute -bottom-20 -right-16 w-62 h-32 rounded-full blur-[46px] opacity0 bg-radial from-amber-400/85 to-transparent z-0 " />
                                        </div>                    
                                        
                                        <div className=' w[25vw] max-md:min-[485px]w-[47vw] max-[485px]:w-full shrink-0 relative h-[10rem] flex flex-col justify-start items-start gap-2 bg-krono-750/60 bgkrono-900/35 backdropblur-md border-[1.3px]border-krono-700 rounded-2xl p-2 overflow-hidden isolate '>
                                             <div className=' w-full flex flex-row items-center justify-start gap-3 z-10 ' >
                                                  <div className=' p-1 rounded-lg bg-cyan-500/25 text-cyan-400/75 backdrop-blur-xs z-10 '>
                                                       <User size={28} strokeWidth={1.5} className=' fill-cyan-400' />
                                                  </div>
                                                  <div className=' '>
                                                       Complétion du profil
                                                  </div>
                                             </div>
                                             
                              
                                             <div className=' w-full text-xl font-bold tracking-wider z-10 '>
                                                  <Filling value={profilCompletePercentage(existingProfil) ?? 2} metric="percent" duration={2000} className="bg-cyan-400/90" trackClassName="bg-krono-700/80" />
                                             </div>  
                                             
                                             <div className=" absolute top-px left-1 w-10 h-26 rounded-full blur-[28px] opacity0 bg-radial from-cyan-500/80 to-transparent z-0 " />
                                             <div className=" absolute -bottom-20 -right-16 w-62 h-32 rounded-full blur-[46px] opacity0 bg-radial from-cyan-500/85 to-transparent z-0 " />
                                        </div>                   
                                   </div>

                                   <div className=' w-full grid grid-cols-2 max-[880px]:grid-cols-1 gap-5 mt-6 justify-center items-start bg-krono-750/83border-[1.3px]border-krono-700/90rounded-2xl ' >                                   
                                        <div className=' w-full md:max-h-[26rem] max-h-[30rem] flex flex-col justify-between items-center gap-2.5 p-1.5 bg-krono-700/45 border-[1.3px] border-krono-700 rounded-lg ' >
                                             <div className=' w-full flex flex-row justify-between items-center gap-2 text-[15px] ' >
                                                  <div className=' flex items-center gap-2 ' >
                                                       <div className=' p-2 rounded-lg bg-violet-400/25 text-violet-400/75 ' >
                                                            <TimerReset size={20} strokeWidth={2} className=' ' />
                                                       </div>
                                                       <div className=' uppercase text-start tracking-wider ' >Activités récentes</div>
                                                  </div>
                                             
                                                  <Modal
                                                       buttonContent={
                                                            <div className=' flex flex-row justify-center items-center gap-1 bg-krono-700/60 hover:bg-krono-700/90 border-[1.3px] border-transparent hover:border-krono-700/90 text-[14px] fontmedium py-1 px-3 rounded-lg cursor-pointer button ' >
                                                                 <div>Voir tout</div>
                                                                 <ArrowRight size={16} strokeWidth={2} />
                                                            </div>
                                                       }
                                                       closeBtnClassName='absolute max-[485px]:top-1 top-3 max-[485px]:right-1 right-3 p-1.5 bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-10/90 text-red-400/60 font-semibold rounded-lg cursor-pointer button'
                                                       closeBtnContent={
                                                            <X size={18} strokeWidth={2} className='  ' />
                                                       }
                                                  >
                                                       <div className=' w-[60vw] h-[65vh] max-md:w-[90vw] max-mdh-[88vh] flex flex-col justify-start items-center gap-3 max-[485px]:gap-2 max-[485px]:px-2 max-[485px]:pb-2 max-[485px]:pt-4 p-4 bg-krono-950/10 backdrop-blur-sm text-krono-10 border-[1.5px] border-krono-700/90 rounded-2xl overflow-auto snap-y snap-mandatory ' >
                                                            <div className=' text-[16px] font-medium text-center ' >Vos activités récentes sont affichées ici.</div>

                                                            <div className=' w-full h-full flex flex-col justify-start items-center gap-3 overflow-auto snap-y snap-mandatory '  >
                                                                 {activities.length > 0 && !loading 
                                                                      ? activities.map((act, i) => {
                                                                           const isPortfolio:boolean = act?.type === "portfolio";
                                                                           const isResume:boolean = act?.type === "resume";
                                                                           const isProfil:boolean = act.type === "profil" ? true : false;
                                                                           const isXP:boolean = act.type === "xp" ? true : false;
                                                                           const isEduc:boolean = act.type === "education" ? true : false;
                                                                           const isSkill:boolean = act.type === "skill" ? true : false;
                                                                           const isAw:boolean = act.type === "award" ? true : false;
                                                                           const isPrj:boolean = act.type === "project" ? true : false;
                                                                           const isInt:boolean = act.type === "interest" ? true : false;
                                                                           const isLang:boolean = act.type === "language" ? true : false;
                                                                           const isApp:boolean = act.type === "applicaton" ? true : false;
                                                                           const isSpace:boolean = act.type === "space" ? true : false;
                                                                           const isEng:boolean = act.type === "engagement" ? true : false;
                                                                           const isRef:boolean = act.type === "reference" ? true : false;

                                                                           return (
                                                                                <div key={`${act?.created_at}_${i}`} className=' w-full flex flex-row justify-between items-center gap-3 p-1.5 bg-krono-700/50 border-[1.3px] border-krono-700 rounded-lg ' >
                                                                                     <div className=' flex flex-row justify-center items-center gap-2 text-[13px] ' >
                                                                                          {isPortfolio && (<div className=' p-2 bg-krono-50/25 text-krono-50/75 rounded-lg  '><BriefcaseBusiness size={20} strokeWidth={2} /></div> )}
                                                                                          {isResume && (<div className=' p-2 bg-amber-400/25 text-amber-400/75 rounded-lg  '><FileText size={20} strokeWidth={2}/></div>)}
                                                                                          {isProfil && (<div className=' p-2 bg-cyan-400/25 text-cyan-400/75 rounded-lg  '><User size={20} strokeWidth={2} /></div>)}
                                                                                          {isXP && (<div className=' p-2 bg-slate-400/25 text-slate-400/75 rounded-lg  '><Briefcase size={20} strokeWidth={2} /></div>)}
                                                                                          {isEduc && (<div className=' p-2 bg-krono-50/25 textcyan-400/75 rounded-lg  '><GraduationCap size={20} strokeWidth={2} /></div>)}
                                                                                          {isSkill && (<div className=' p-2 bg-lime-400/25 text-lime-400/75 rounded-lg  '><Wrench size={20} strokeWidth={2} /></div>)}
                                                                                          {isAw && (<div className=' p-2 bg-amber-400/25 text-amber-400/75 rounded-lg  '><Award size={20} strokeWidth={2} /></div>)}
                                                                                          {isPrj && (<div className=' p-2 bg-krono-200/25 text-krono-200/75 rounded-lg  '><FolderOpen size={20} strokeWidth={2} /></div>)}
                                                                                          {isInt && (<div className=' p-2 bg-krono-400/25 rounded-lg  '><Heart size={20} strokeWidth={2} className=' ' /></div>)}
                                                                                          {isLang && (<div className=' p-2 bg-krono-500/25 text-amber-400/55 rounded-lg  '><Speech size={20} strokeWidth={2} /></div>)}
                                                                                          {isApp && (<div className=" p-2 bg-amber-200/30 text-amber-200/80 rounded-lg cursor-pointer button " ><Feather size={20} strokeWidth={2} /></div>)}
                                                                                          {isSpace && (<div className=' p-2 bg-krono-200/25 text-krono-200/75 rounded-lg  '><Drama size={22} strokeWidth={2} /></div>)}
                                                                                          {isEng && (<div className=' p-2 bg-krono-250/25 text-cyan-400/90 rounded-lg  '><Handshake size={22} strokeWidth={2} /></div>)}
                                                                                          {isRef && (<div className=' p-2 bg-fuchsia-300/25 text-fuchsia-400/90 rounded-lg  '><NetworkGrow size={22} strokeWidth={2} /></div>)}

                                                                                          <div className=' font-medium ' >
                                                                                               {(isPortfolio || isResume || isAw || isXP || isPrj || isEng) && act?.title} 
                                                                                               {isEduc && act?.degree} 
                                                                                               {isSkill && act?.name } 
                                                                                               {isLang && act?.name} 
                                                                                               {isApp && `${act?.company} • ${act?.position}`} 
                                                                                               {isProfil && act?.headline} 
                                                                                               {isSpace && act?.name}
                                                                                               {isRef && act?.name}

                                                                                               {isPortfolio ? " ─ Portfolio" : isResume ? " ─ CV" : isProfil 
                                                                                                    ? " ─ Profil" : isXP ? " ─ Expérience" : isEduc 
                                                                                                    ? " ─ Formation/Certification" : isSkill ? " ─ Compétence" : isAw 
                                                                                                    ? " ─ Distinction" : isPrj ? " ─ Projet" : isInt 
                                                                                                    ? "Centre d'intérêt" : isLang ? " ─ Langue" : isApp 
                                                                                                    ? " ─ Candidature" : isSpace ? " ─ Identité" : isRef && " ─ Référence" 
                                                                                               }
                                                                                          </div>
                                                                                     </div>
                                                                                          
                                                                                     <div className=' flex flex-row justify-center items-center gap-1.5 ' >
                                                                                          {/* <Calendar size={16} strokeWidth={1.5} /> */}
                                                                                          <div className=' flex flex-row justify-center items-center gap-1 text-[12px] text-krono-0/60 font-normal ' >
                                                                                               {isSpace 
                                                                                                    ? formatDate(new Date(act?.updated_at), new Date(act?.last_opening), undefined, undefined, "Visité le : ") 
                                                                                                    : formatDate(new Date(act?.created_at), new Date(act?.updated_at), undefined, "créé le ", "modifié le : ")
                                                                                                    // : act?.created_at >= act?.updated_at ? "créé " : "modifié "
                                                                                               }
                                                                                          
                                                                                               {/* {act?.created_at >= act?.updated_at ? "créé " : "modifié "}
                                                                                               {new Date(act?.updated_at).toLocaleString().split(" ")[0].split(",")[0]} */}
                                                                                          </div>
                                                                                     </div>
                                                                                </div>
                                                                           )}
                                                                      )
                                                                      :    <div className=' mt-8 w-full flex flex-col justify-center items-center gap-4 text-[18px] text-center fontmedium  '>
                                                                                <span>¯\_(ツ)_/¯ </span>
                                                                                <span>Votre historique est vide</span>
                                                                           </div>
                                                                 }
                                                            </div>                                                            
                                                       </div>
                                                  </Modal>
                                             </div> 
                                        
                                             <div className=' w-full flex flex-col justify-start items-center gap-3 p-1.5 bgkrono-700/50border-[1.3px]border-krono-700 rounded-lg ' >
                                                  {!loading && activities.length > 0 
                                                       ? activities.slice(0, 6).map((act, i) => {
                                                            const isPortfolio:boolean = act?.type === "portfolio";
                                                            const isResume:boolean = act?.type === "resume";
                                                            const isProfil:boolean = act?.type === "profil" ? true : false;  
                                                            const isXP:boolean = act.type === "xp" ? true : false;
                                                            const isEduc:boolean = act.type === "education" ? true : false;
                                                            const isSkill:boolean = act.type === "skill" ? true : false;
                                                            const isAw:boolean = act.type === "award" ? true : false;
                                                            const isPrj:boolean = act.type === "project" ? true : false;
                                                            const isInt:boolean = act.type === "interest" ? true : false;
                                                            const isLang:boolean = act.type === "language" ? true : false;
                                                            const isApp:boolean = act.type === "applicaton" ? true : false;
                                                            const isSpace:boolean = act.type === "space" ? true : false;
                                                            const isEng:boolean = act.type === "engagement" ? true : false;
                                                            const isRef:boolean = act.type === "reference" ? true : false;
                                                            
                                                            return (
                                                                 <div key={`${act?.created_at}_${i}`} className=' w-full flex flex-row justify-between items-center gap-3 p-1 bg-krono-700/50 border-[1.3px] border-krono-700 rounded-lg ' >
                                                                      <div className=' flex flex-row justify-center items-center gap-2 text-[13px] ' >
                                                                           {isPortfolio && (<div className=' p-2 bg-krono-50/25 text-krono-50/75 rounded-lg  '><BriefcaseBusiness size={20} strokeWidth={2} /></div>)}
                                                                           {isResume && (<div className=' p-2 bg-amber-400/25 text-amber-400/75 rounded-lg  '><FileText size={20} strokeWidth={2}/></div>)}
                                                                           {isProfil && (<div className=' p-2 bg-cyan-400/25 text-cyan-400/75 rounded-lg  '><User size={20} strokeWidth={2} /></div>)}
                                                                           {isXP && (<div className=' p-2 bg-slate-400/25 text-slate-400/75 rounded-lg  '><Briefcase size={20} strokeWidth={2} /></div>)}
                                                                           {isEduc && (<div className=' p-2 bg-krono-50/20 textcyan-400/75 rounded-lg  '><GraduationCap size={20} strokeWidth={2} /></div>)}
                                                                           {isSkill && (<div className=' p-2 bg-lime-400/25 text-lime-400/75 rounded-lg  '><Wrench size={20} strokeWidth={2} /></div>)}
                                                                           {isAw && (<div className=' p-2 bg-amber-400/25 text-amber-400/75 rounded-lg  '><Award size={20} strokeWidth={2} /></div>)}
                                                                           {isPrj && (<div className=' p-2 bg-krono-200/25 text-krono-200/75 rounded-lg  '><FolderOpen size={20} strokeWidth={2} /></div>)}
                                                                           {isInt && (<div className=' p-2 bg-krono-400/25 rounded-lg  '><Heart size={20} strokeWidth={2} className=' ' /></div>)}
                                                                           {isLang && (<div className=' p-2 bg-krono-500/25 text-amber-400/55 rounded-lg  '><Speech size={20} strokeWidth={2} /></div>)}
                                                                           {isApp && (<div className=" p-2 bg-amber-200/30 text-amber-200/80 rounded-lg cursor-pointer button " ><Feather size={20} strokeWidth={2} /></div>)}
                                                                           {isSpace && (<div className=' p-2 bg-krono-200/25 text-krono-200/75 rounded-lg  '><Drama size={22} strokeWidth={2} /></div>)}
                                                                           {isEng && (<div className=' p-2 bg-krono-250/25 text-cyan-400/90 rounded-lg  '><Handshake size={22} strokeWidth={2} /></div>)}
                                                                           {isRef && (<div className=' p-2 bg-fuchsia-300/25 text-fuchsia-400/90 rounded-lg  '><NetworkGrow size={22} strokeWidth={2} /></div>)}
                                                                           
                                                                           <div className=' font-normal ' >
                                                                                {(isPortfolio || isResume || isAw || isXP || isPrj || isEng) && act?.title} 
                                                                                {isEduc && act?.degree} 
                                                                                {isSkill && act?.name } 
                                                                                {isLang && act?.name} 
                                                                                {isApp && `${act?.company} • ${act?.position}`} 
                                                                                {isProfil && act?.headline} 
                                                                                {isSpace && act?.name}
                                                                                {isRef && act?.name}
                                                                                
                                                                                {isPortfolio ? " ─ Portfolio" : isResume ? " ─ CV" : isProfil 
                                                                                     ? " ─ Profil" : isXP ? " ─ Expérience" : isEduc 
                                                                                     ? " ─ Formation/Certification" : isSkill ? " ─ Compétence" : isAw 
                                                                                     ? " ─ Distinction" : isPrj ? " ─ Projet" : isInt 
                                                                                     ? "Centre d'intérêt" : isLang ? " ─ Langue" : isApp 
                                                                                     ? " ─ Candidature" : isSpace ? " ─ Identité": isRef && " ─ Référence"
                                                                                }
                                                                           </div>
                                                                      </div>
                                                                           
                                                                      <div className=' flex flex-row justify-center items-center gap-1.5 ' >
                                                                           {/* <Calendar size={16} strokeWidth={1.5} /> */}
                                                                           <div className=' flex flex-row justify-center items-center gap-1 text-[12px] text-krono-0/60 font-normal ' >
                                                                                {isSpace 
                                                                                     ? formatDate(new Date(act?.updated_at), new Date(act?.last_opening), undefined, undefined, "Visité le : ") 
                                                                                     : formatDate(new Date(act?.created_at), new Date(act?.updated_at), undefined, "créé le ", "modifié le : ")
                                                                                     // : act?.created_at >= act?.updated_at ? "créé " : "modifié "
                                                                                }
                                                                           </div>
                                                                      </div>
                                                                 </div>
                                                            )}
                                                       )
                                                       :    <div className=' w-full flex flex-col justify-center items-center gap-4 text-[18px] text-center fontmedium  '>
                                                                 <span>¯\_(ツ)_/¯</span>
                                                                 <span>Votre historique est vide</span>
                                                            </div>
                                                  }
                                             </div>
                                        </div>

                                        <div className=' w-full hfull md:max-h-[26rem] max-h-[30rem] flex flex-col justify-between items-center gap-2.5 p-1.5 bg-krono-700/50 border-[1.3px] border-krono-700 rounded-lg ' >
                                             <div className=' w-full flex flex-row justify-start items-center gap-2 text-[15px] uppercase tracking-wider ' >
                                                  <div className=' bg-cyan-400/50 text-amber-400 cyan-400 backdrop-blur-[2px] p-2 rounded-lg ' >
                                                       <Sparkles size={18} strokeWidth={1.5} className=" fill-current " />
                                                  </div>
                                                  <div>Vos missions (Recommendations IA)</div> 
                                             </div>

                                             <div className=" shrink-0 relative w-full flex flex-wrap gap-2 justify-start items-center backdrop-blur-[2px] overflow-hidden rounded-2xl p-1.75 " >
                                                  <button type="button" className={` relative rounded-lg text-[14px] p-1 backdrop-blur-[1px] button cursor-pointer border[1.3px] ${recommendationTag === "all" || recommendationTag === "" ? " bg-cyan-400/45 font-semibold " : " bg-krono-700/70 "} `}
                                                       onClick={()=>{
                                                            setRecommendationTag("all");
                                                            setTagedAiRecommendation(aiRecommendation)
                                                       }}
                                                       disabled={loading}
                                                       style={
                                                            loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                       }
                                                  >
                                                       Toutes
                                                  </button>                         
                                                  <button type="button" className={` relative rounded-lg text-[14px] p-1 bgkrono-700/65 backdrop-blur-[1px] button cursor-pointer border[1.3px] ${recommendationTag === "high" ? " bg-cyan-400/45 font-semibold" : "bg-krono-700/70 "} `}
                                                       onClick={()=>{
                                                            setRecommendationTag("high");
                                                            handleRecommendationsSearch("high")
                                                       }}
                                                       disabled={loading}
                                                       style={
                                                            loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                       }
                                                  >
                                                       <div className=" text-red-300 " >Urgentes</div>
                                                       <div className={` absolute -top-2 -right-1 w-6 h-6 flex justify-center items-center rounded-full p-0.5 font-bricolage_grotesque text-[18px] ${recommendationTag === "high" ? "bg-krono-700/70 " : "bg-cyan-400/45"}  `} >
                                                            {projects.length}
                                                       </div>
                                                  </button>
                                                  <button type="button" className={` relative rounded-lg text-[14px] p-1 bgkrono-700/65 backdrop-blur-[1px] button cursor-pointer border[1.3px] ${recommendationTag === "medium" ? " bg-cyan-400/45 font-semibold" : "bg-krono-700/70 "} `}
                                                       onClick={()=>{
                                                            setRecommendationTag("medium");
                                                            handleRecommendationsSearch("medium")
                                                       }}
                                                       disabled={loading}
                                                       style={
                                                            loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                       }
                                                  >
                                                       <div className=" text-krono-100 " >Moyennes </div>
                                                       <div className={` absolute -top-2 -right-1 w-6 h-6 flex justify-center items-center rounded-full p-0.5 font-bricolage_grotesque text-[18px] ${recommendationTag === "medium" ? "bg-krono-700/70 " : "bg-cyan-400/45"} `} >
                                                            {existingXPs.length}
                                                       </div>
                                                  </button>
                                                  <button type="button" className={` relative rounded-lg text-[14px] p-1 bgkrono-700/65 backdrop-blur-[1px] button cursor-pointer border[1.3px] ${recommendationTag === "low" ? " bg-cyan-400/45 font-semibold" : "bg-krono-700/70 "} `}
                                                       onClick={()=>{
                                                            setRecommendationTag("low");
                                                            handleRecommendationsSearch("low");
                                                       }}
                                                       disabled={loading}
                                                       style={
                                                            loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                       }
                                                  >
                                                       <div className=" text-green-300/80 " >Éditoriales</div>
                                                       <div className={` absolute -top-2 -right-1 w-6 h-6 flex justify-center items-center rounded-full p-0.5 font-bricolage_grotesque text-[18px] ${recommendationTag === "low" ? "bg-krono-700/70 " : "bg-cyan-400/45"} `} >
                                                            {existingXPs.length}
                                                       </div>
                                                  </button>

                                                  <div className={` w-full flex justify-between items-center gap-2 text-[15px] text-cyan-400/90 font-normal text-end tracking-wider `} >
                                                       <Filling value={totalApplied || 2} minValue={1} maxValue={aiRecommendation.length || 5} metric="quotient" duration={2000} className="bg-cyan-400/80" trackClassName="bg-krono-700/80" />
                                                       <span>accomplies</span>
                                                  </div>
                                             </div>

                                             <div className=" w-full md:max-h-[22rem] max-h-[26rem] flex flex-col justify-start items-center gap-3 p-1 overflow-auto scroll-auto snap-y snap-mandatory " >                                             
                                                  {/* <div className=" shrink-0 group/apply relative w-full flex flex-col justify-start items-center gap-1 p-1.5 rounded-xl bg-krono-700/50 border-[1.3px] border-krono-700 hover:-translate-y-1 transition-all duration-300 ease overflow-hidden isolate " 
                                                       onMouseEnter={(e)=>{
                                                            const overlay = e.currentTarget.childNodes[4] as HTMLElement;
                                                            overlay?.classList.remove("hidden");
                                                            overlay?.classList.add("absolute");
                                                            overlay?.classList.add("slide-into-right");

                                                            const btnApply = e.currentTarget.childNodes[3] as HTMLButtonElement;
                                                            btnApply.classList.remove("hidden");
                                                            btnApply.classList.add("flex");
                                                            btnApply.classList.add("slide-top");

                                                            const info = e.currentTarget.childNodes[2] as HTMLDivElement;
                                                            info.classList.remove("hidden");
                                                            info.classList.add("flex");
                                                            info.classList.add("slide-bottom");
                                                       }}
                                                       onMouseLeave={(e)=>{
                                                            const overlay = e.currentTarget.childNodes[4] as HTMLDivElement;
                                                            overlay?.classList.add("hidden");
                                                            overlay?.classList.remove("absolute");
                                                            overlay?.classList.remove("slide-into-right");

                                                            const btnApply = e.currentTarget.childNodes[3] as HTMLButtonElement
                                                            btnApply.classList.add("hidden");
                                                            btnApply.classList.remove("flex");
                                                            btnApply.classList.remove("slide-top");

                                                            const info = e.currentTarget.childNodes[2] as HTMLDivElement
                                                            info.classList.add("hidden");
                                                            info.classList.remove("flex");
                                                            info.classList.remove("slide-bottom");
                                                       }}
                                                  >
                                                       <div className=" w-full flex items-center justify-between gap-4 overflow-hidden z-10 " >
                                                            <div className={` wfull flex justify-start items-center gap-2 text-start text-[13px] `}>
                                                                 <div className={` group-hover/apply:scale-105 p-1 text-krono-100 bg-amber-400/25 rounded-lg transition-all duration-300 ease `}>
                                                                      <TrendingUp size={20} strokeWidth={1.75} className=' ' />
                                                                 </div>

                                                                 <div className={` text-[15px] text-start fontmedium `} >
                                                                      Lié votre profil LinkdIn yduff fffff uuu uuuuu uui giuuu ihoi
                                                                 </div>
                                                            </div>

                                                            
                                                       </div>

                                                       <div className=" w-full flex flex-col justify-start items-start z-10 " >
                                                            <div className={` text-[14px] text-start text-krono-600/80 `} >
                                                                 Augmenter la confiance des visiteurs avec une présence multi-canal cohérente.
                                                            </div>
                                                       </div>
                                                       
                                                       <div className={` hidden absolute top-1 right-4 justify-center items-center gap-2 text-[12px] textnowrap backdrop-blur-[3px] bg-krono-200/40 py-0.5 px-1.5 rounded-2xl shadow-xl z-10 `}>
                                                            impact +++
                                                       </div>
                                                       
                                                       <button type="button"
                                                            className={` hidden absolute bottom-0.5 right-4 justify-center items-center gap-2 py-1 px-1.5 backdrop-blur-[3px] rounded-xl text-[14px] text-center hover:text-krono-100 active:text-krono-100 font-medium active:translate-y-1 duration-200 ease cursor-pointer z-10 `}
                                                       >
                                                            Appliquer <ArrowRight size={18} strokeWidth={2} />
                                                       </button>

                                                       <div className={` hidden -bottom-18 -right-16 w-62 h-32 rounded-full blur-[48px] opacity0 bg-radial from-amber-400/60 to-transparent z-0 `} />
                                                  </div> */}
                                                  
                                                  {[...tagedAiRecommendation, testSuggestion].map((rec, index)=>{
                                                       const isApplied = rec.applied;

                                                       if (!isApplied) {
                                                            const k_id = crypto.randomUUID();
                                                            return (                                                                                                                                                             
                                                                 <SuggestionCard
                                                                      key={`${k_id}µ${rec.targetType}-${rec.targetId}-${rec.field}`}
                                                                      recommendation={rec}
                                                                      onApply={()=>{applyAISuggestion(rec.generationId, rec, rec.suggestionIndex)}}
                                                                      // onApply={()=>{applyAISuggestion(aiGenerations.filter(ag=> ag.task === "recommendation")[0]?.id, rec, index)}}
                                                                      loading={loading}
                                                                 />
                                                            )
                                                       }
                                                  })} 
                                                  
                                             </div>
                                        </div>

                                        {/* <div className=' w-full flex flex-col justify-between items-center gap-4 p-2 bg-krono-700/45 border-[1.3px] border-krono-700 rounded-lg ' >
                                             <div className='flex flex-row justify-start items-center gap-2 text-[16px] uppercase tracking-wider ' >
                                                  <div className=' bg-krono-350/25 text-krono-350/75 p-2 rounded-lg ' >
                                                       <Zap size={18} strokeWidth={2} />
                                                  </div>
                                                  <div>Publication</div> 
                                             </div>

                                             <div className=' w-full gridgrid-cols-2 flex flex-row justify-center gap-3 ' >
                                                  <div className=' w-[40%] flex flex-col gap-2 p-1.5 bg-krono-700/50 border-[1.3px] border-krono-700/90 rounded-lg p-1 ' >
                                                       <div className=' w-full flex gap-3 ' >
                                                            <div className=' p-1 bg-transparent backdrop-blur-xs ' >
                                                                 <BriefcaseBusiness size={16} strokeWidth={2} />
                                                            </div>
                                                            <div className=' text-[16px] font-medium ' >Portfolio</div>
                                                       </div>
                                                       {portfolio?.title 
                                                            ? portfolio?.is_published
                                                                 ?    <div className={` w-25 flex justify-center items-center gap-3 px-2 pb-0.75 rounded-2xl font-medium bg-krono-200/25 border-krono-200/65 text-krono-200/85 border-[1.3px] `} >
                                                                           <div className={` isolate relative`}>
                                                                                <span className={` absolute top-[40%] translate-y-[-40%] left-[40%] translate-x-[-40%] w-1.5 h-1.5 rounded-full transition-all duration-600 ease animate-pulse z-0 bg-krono-200/80`} />
                                                                                <span className={` absolute top-[40%] translate-y-[-40%] left-[40%] translate-x-[-40%] w-2.5 h-2.5 rounded-full transition-all duration-600 ease animate-ping z-10 bg-krono-200/80`} />
                                                                           </div>
                                                                           <span>Publié</span>
                                                                      </div>
                                                                 :    <div className={` w-25 flex justify-center items-center gap-3 px-2 pb-0.75 rounded-2xl font-medium bg-amber-400/20 border-amber-400/80 text-amber-400/80 border-[1.3px] `} >
                                                                           <div className={` isolate relative`}>
                                                                                <span className={` absolute top-[40%] translate-y-[-40%] left-[40%] translate-x-[-40%] w-1.5 h-1.5 rounded-full transition-all duration-600 ease animate-pulse z-0 bg-amber-400/80`} />
                                                                                <span className={` absolute top-[40%] translate-y-[-40%] left-[40%] translate-x-[-40%] w-2.5 h-2.5 rounded-full transition-all duration-600 ease animate-ping z-10 bg-amber-400/80`} />
                                                                           </div>
                                                                           <span>Brouillon</span>
                                                                      </div>
                                                            :    <div className={` w-25 flex justify-center items-center gap-3 px-2 pb-0.75 rounded-2xl font-medium bg-red-400/20 border-red-400/80 text-red-400/80 border-[1.3px] `} >
                                                                      <div className={` isolate relative`}>
                                                                           <span className={` absolute top-[40%] translate-y-[-40%] left-[40%] translate-x-[-40%] w-1.5 h-1.5 rounded-full transition-all duration-600 ease animate-pulse z-0 bg-red-400/80`} />
                                                                           <span className={` absolute top-[40%] translate-y-[-40%] left-[40%] translate-x-[-40%] w-2.5 h-2.5 rounded-full transition-all duration-600 ease animate-ping z-10 bg-red-400/80`} />
                                                                      </div>
                                                                      <span>Inexistant</span>
                                                                 </div>
                                                       }
                                                  </div>

                                                  <div className=' w-[40%] flex flex-col gap-2 p-1.5 bg-krono-700/50 border-[1.3px] border-krono-700/90 rounded-lg p-1 ' >
                                                       <div className=' w-full flex gap-3 ' >
                                                            <div className=' p-1 bg-transparent backdrop-blur-xs ' >
                                                                 <FileText size={16} strokeWidth={2} />
                                                            </div>
                                                            <div className=' text-[16px] font-medium ' >CV</div>
                                                       </div>
                                                       {resume?.title 
                                                            ? resume?.is_published
                                                                 ?    <div className={` w-25 flex justify-center items-center gap-3 px-2 pb-0.75 rounded-2xl font-medium bg-krono-200/25 border-krono-200/65 text-krono-200/85 border-[1.3px] `} >
                                                                           <div className={` isolate relative`}>
                                                                                <span className={` absolute top-[40%] translate-y-[-40%] left-[40%] translate-x-[-40%] w-1.5 h-1.5 rounded-full transition-all duration-600 ease animate-pulse z-0 bg-krono-200/80`} />
                                                                                <span className={` absolute top-[40%] translate-y-[-40%] left-[40%] translate-x-[-40%] w-2.5 h-2.5 rounded-full transition-all duration-600 ease animate-ping z-10 bg-krono-200/80`} />
                                                                           </div>
                                                                           <span>Publié</span>
                                                                      </div>
                                                                 :    <div className={` w-25 flex justify-center items-center gap-3 px-2 pb-0.75 rounded-2xl font-medium bg-amber-400/20 border-amber-400/80 text-amber-400/80 border-[1.3px] `} >
                                                                           <div className={` isolate relative`}>
                                                                                <span className={` absolute top-[40%] translate-y-[-40%] left-[40%] translate-x-[-40%] w-1.5 h-1.5 rounded-full transition-all duration-600 ease animate-pulse z-0 bg-amber-400/80`} />
                                                                                <span className={` absolute top-[40%] translate-y-[-40%] left-[40%] translate-x-[-40%] w-2.5 h-2.5 rounded-full transition-all duration-600 ease animate-ping z-10 bg-amber-400/80`} />
                                                                           </div>
                                                                           <span>Brouillon</span>
                                                                      </div>
                                                            :    <div className={` w-26 flex justify-center items-center gap-3 px-2 pb-0.75 rounded-2xl font-medium bg-red-400/20 border-red-400/80 text-red-400/80 border-[1.3px] `} >
                                                                      <div className={` isolate relative`}>
                                                                           <span className={` absolute top-[40%] translate-y-[-40%] left-[40%] translate-x-[-40%] w-1.5 h-1.5 rounded-full transition-all duration-600 ease animate-pulse z-0 bg-red-400/80`} />
                                                                           <span className={` absolute top-[40%] translate-y-[-40%] left-[40%] translate-x-[-40%] w-2.5 h-2.5 rounded-full transition-all duration-600 ease animate-ping z-10 bg-red-400/80`} />
                                                                      </div>
                                                                      <span>Inexistant</span>
                                                                 </div>
                                                       }
                                                  </div>
                                             </div>
                                        </div>  */}

                                        <div className=' min-[880px]:col-span-2 w-full flex flex-col justify-start items-start gap-4 p-1.5 bg-krono-700/50 border-[1.3px] border-krono-700 rounded-lg ' >
                                             <div className='flex flex-row justify-start items-center gap-2 text-[14px] uppercase tracking-wider ' >
                                                  <div className=' p-2 rounded-lg bg-teal-400/25 text-teal-500/85 ' >
                                                       <Pencil size={18} strokeWidth={2} />
                                                  </div>
                                                  <div>Productions</div> 
                                             </div>
                                             
                                             <div className=' w-full grid grid-cols-1 min-[900px]:grid-cols-3 min-[485px]:max-[900px]:grid-cols-2 justify-start items-start gap-3 p-2 ' >
                                                  <div className=' w[18vw] max-md:w-full flex flex-row justify-between items-center gap-3 text-[14px] bg-krono-700/50 border-[1.3px] border-krono-700/90 rounded-lg p-1 ' >
                                                       <div className='flex flex-row justify-start items-center gap-1' >
                                                            <div className=' p-1 bgamber-400/25 text-amber-400/75 rounded-lg  '>
                                                                 <FileText size={18} strokeWidth={1.5}/>
                                                            </div>
                                                            <div>CVs</div>
                                                       </div>

                                                       {resume?.title 
                                                            ? (
                                                                 <div className={` w-22 flex justify-center items-center gap-3 px-2 py-0.5 rounded-2xl font-medium ${resume?.is_published ? "bg-krono-200/25 border-krono-200/65 text-krono-200/85" : "bg-amber-400/20 border-amber-400/80 text-amber-400/80"} border-[1.3px] `} >
                                                                      <div className={` w-2.5 h-2.5 flex justify-center items-center isolate relative rounded-full ${resume?.is_published ? "bg-krono-200/80" : "bg-amber-400/80"} transition-all duration-600 `}>
                                                                           <span className={` w-2.5 h-2.5 rounded-full transition-all duration-600 ease animate-ping z-10 ${resume?.is_published ? "bg-krono-200/80" : "bg-amber-400/80"}`} />
                                                                      </div>
                                                                      <span>{resume?.is_published ? "Publié" : "Brouillon"}</span>
                                                                 </div>
                                                            )
                                                            :    <div className={` w-18 flex justify-center items-center gap-3 px-2 pb-0.75 rounded-2xl font-medium bg-red-400/20 border-red-400/80 text-red-400/80 border-[1.3px] `} >
                                                                      <div className={` isolate relative`}>
                                                                           <span className={` absolute top-[40%] translate-y-[-40%] left-[40%] translate-x-[-40%] w-1.5 h-1.5 rounded-full transition-all duration-600 ease animate-pulse z-0 bg-red-400/80`} />
                                                                           <span className={` absolute top-[40%] translate-y-[-40%] left-[40%] translate-x-[-40%] w-2.5 h-2.5 rounded-full transition-all duration-600 ease animate-ping z-10 bg-red-400/80`} />
                                                                      </div>
                                                                      <span>Aucun</span>
                                                                 </div>
                                                       }
                                                       
                                                       {/* <div className=' font-bold text-[16px] ' >{resume?.title !== undefined ? 1 : 0}</div> */}
                                                  </div>

                                                  <div className=' w[18vw] max-md:w-full flex flex-row justify-between items-center gap-3 text-[14px] bg-krono-700/50 border-[1.3px] border-krono-700/90 rounded-lg p-1 ' >
                                                       <div className='flex flex-row justify-start items-center gap-1' >
                                                            <div className=' p-1 bgkrono-50/25 text-krono-50/75 rounded-lg  '>
                                                                 <BriefcaseBusiness size={18} strokeWidth={1.5} />
                                                            </div>
                                                            <div>Portfolios:</div>
                                                       </div>

                                                       {portfolio?.title 
                                                            ? (
                                                                 <div className={` w-22 flex justify-center items-center gap-3 px-2 py-0.5 rounded-2xl font-medium ${portfolio?.is_published ? "bg-krono-200/25 border-krono-200/65 text-krono-200/85" : "bg-amber-400/20 border-amber-400/80 text-amber-400/80"} border-[1.3px] `} >
                                                                      <div className={` w-2.5 h-2.5 flex justify-center items-center isolate relative rounded-full ${portfolio?.is_published ? "bg-krono-200/80" : "bg-amber-400/80"} transition-all duration-600 `}>
                                                                           <span className={` w-2.5 h-2.5 rounded-full transition-all duration-600 ease animate-ping z-10 ${portfolio?.is_published ? "bg-krono-200/80" : "bg-amber-400/80"}`} />
                                                                      </div>
                                                                      <span>{portfolio?.is_published ? "Publié" : "Brouillon"}</span>
                                                                 </div>
                                                            )
                                                            :    <div className={` w-18 flex justify-center items-center gap-3 px-2 pb-0.75 rounded-2xl font-medium bg-red-400/20 border-red-400/80 text-red-400/80 border-[1.3px] `} >
                                                                      <div className={` isolate relative`}>
                                                                           <span className={` absolute top-[40%] translate-y-[-40%] left-[40%] translate-x-[-40%] w-1.5 h-1.5 rounded-full transition-all duration-600 ease animate-pulse z-0 bg-red-400/80`} />
                                                                           <span className={` absolute top-[40%] translate-y-[-40%] left-[40%] translate-x-[-40%] w-2.5 h-2.5 rounded-full transition-all duration-600 ease animate-ping z-10 bg-red-400/80`} />
                                                                      </div>
                                                                      <span>Aucun</span>
                                                                 </div>
                                                       }
                                                       
                                                       {/* <div className=' font-bold text-[16px] ' >{portfolio?.title !== undefined ? 1 : 0}</div> */}
                                                  </div>

                                                  <div className=' w[18vw] max-md:w-full flex flex-row justify-between items-center gap-3 text-[14px] bg-krono-700/50 border-[1.3px] border-krono-700/90 rounded-lg p-1 ' >
                                                       <div className='flex flex-row justify-start items-center gap-1' >
                                                            <div className=' p-2 text-krono-200/75  '>
                                                                 <FolderOpen size={16} strokeWidth={2} />
                                                            </div>
                                                            <div>Projets:</div>
                                                       </div>
                                                       
                                                       <div className=' font-medium text-[20px] ' >{projects.length}</div>
                                                  </div>

                                                  <div className=' w[18vw] max-md:w-full flex flex-row justify-between items-center gap-3 text-[14px] bg-krono-700/50 border-[1.3px] border-krono-700/90 rounded-lg p-1 ' >
                                                       <div className='flex flex-row justify-start items-center gap-1' >
                                                            <div className=' p1 bgblue-500/25 text-lime-400/75 textblue-400/75 rounded-lg  '>
                                                                 <Wrench size={18} strokeWidth={1.5} />
                                                            </div>
                                                            <div>Compétences:</div>
                                                       </div>
                                                       
                                                       <div className=' font-medium text-[20px] ' >{existingSkills.length}</div>
                                                  </div>

                                                  <div className=' w[18vw] max-md:w-full flex flex-row justify-between items-center gap-3 text-[14px] bg-krono-700/50 border-[1.3px] border-krono-700/90 rounded-lg p-1 ' >
                                                       <div className='flex flex-row justify-start items-center gap-1' >
                                                            <div className=' p1 text-krono-200/70 bgkrono-200/20 rounded-lg  '>
                                                                 <Activity size={18} strokeWidth={1.5} />
                                                            </div>
                                                            <div>Experiences:</div>
                                                       </div>
                                                       
                                                       <div className=' font-medium text-[20px] ' >{existingXPs.length}</div>
                                                  </div>

                                                  <div className=' w[18vw] max-md:w-full flex flex-row justify-between items-center gap-3 text-[14px] bg-krono-700/50 border-[1.3px] border-krono-700/90 rounded-lg p-1 ' >
                                                       <div className='flex flex-row justify-start items-center gap-1' >
                                                            <div className=' p-1 bgcyan-500/25 text-cyan-300 rounded-lg  '>
                                                                 <Award size={18} strokeWidth={1.5} />
                                                            </div>
                                                            <div>Awards: </div>
                                                       </div>  
                                                       
                                                       <div className=' font-medium text-[20px] ' >{existingAwards.length}</div>
                                                  </div>

                                                  <div className=' w[18vw] max-md:w-full flex flex-row justify-between items-center gap-3 text-[14px] bg-krono-700/50 border-[1.3px] border-krono-700/90 rounded-lg p-1 ' >
                                                       <div className='flex flex-row justify-start items-center gap-1' >
                                                            <div className=' p-1 bgred-500/25 text-amber-300/75 rounded-lg  '>
                                                                 <Speech size={18} strokeWidth={1.5} />
                                                            </div>
                                                            <div>Langues: </div>
                                                       </div>
                                                       
                                                       <div className=' font-medium text-[20px] ' >{existingLanguages.length || 0}</div>
                                                  </div>

                                                  <div className=' w[18vw] max-md:w-full flex flex-row justify-between items-center gap-3 text-[14px] bg-krono-700/50 border-[1.3px] border-krono-700/90 rounded-lg p-1 ' >
                                                       <div className='flex flex-row justify-start items-center gap-1' >
                                                            <div className=' p-1 bgred-500/25 text-slate-400/80 rounded-lg  '>
                                                                 <GraduationCap size={18} strokeWidth={1.5} />
                                                            </div>
                                                            <div>Education: </div>
                                                       </div>
                                                       
                                                       <div className=' font-medium text-[20px] ' >{existingEducation.length}</div>
                                                  </div>

                                                  <div className=' w[18vw] max-md:w-full flex flex-row justify-between items-center gap-3 text-[14px] bg-krono-700/50 border-[1.3px] border-krono-700/90 rounded-lg p-1 ' >
                                                       <div className='flex flex-row justify-start items-center gap-1' >
                                                            <div className=' p-1 bgred-500/25 text-amber-200 rounded-lg  '>
                                                                 <Feather size={18} strokeWidth={1.5} />
                                                            </div>
                                                            <div>Candidatures: </div>
                                                       </div>
                                                       
                                                       <div className=' font-medium text-[20px] ' >{applications.length}</div>
                                                  </div>

                                             </div>       
                                        </div>                                    
                                   </div>
                              </div>
                         )}

                         {!loading && spaceSection === "creation" && (
                              <div className=' shrink-0 relative w-full flex flex-col justify-start items-center gap-4 p-3 max-md:p-2 bg-krono-750/60 border-[1.3px] border-krono-700/90 rounded-2xl ' >
                                   <div className=" w-full " >
                                        <div className=" text-[18px] font-medium " >
                                             Création
                                        </div>
                                        <div className=" text-[14px] text-krono-600/90 " >
                                             Gérer vos documents professionels et vos opportunités
                                        </div>
                                   </div>
                                   
                                   <div className=' w-full grid grid-cols-2 max-md:grid-cols-1 gap-5 mt-3 text-[14px] ' >
                                        
                                        <div className=' w-full flex flex-col justify-start items-center gap-5 p-1.5 bg-krono-700/50 border-[1.3px] border-krono-700/90 rounded-lg ' >
                                             <div className=' w-full flex justify-between items-center gap-2 ' >
                                                  <div className=' flex items-center gap-2 text-[14px] ' >
                                                       <div className=' p-2 rounded-lg bg-violet-400/25 text-violet-400/75 ' >
                                                            <BriefcaseBusiness size={20} strokeWidth={1.5} className=' ' />
                                                       </div>
                                                       <div className=' uppercase text-start tracking-wider ' >
                                                            Mon portfolio
                                                       </div>
                                                  </div>
                                             </div>
                                             
                                             {portfolio && (JSON.stringify(portfolio) !== JSON.stringify({}) )
                                                  ?    <div className=' shrink-0 w-82 h-82 max-md:w-full max-md:h-90 max-[960]:md:w-$76 flex flex-col justify-start items-start rounded-xl border-[1.3px]border-krono-700/90 bg-krono-900 overflow-hidden mb-3 ' >
                                                            <div className=' relative w-full h-[40%] flex flex-col justify-between items-start gap-4 backdrop-blur-sm bg-cyan-400/10 rounded-t-xl p-2 overflow-hidden ' >
                                                                 <div className={`relative w-full flex justify-end mdleft-[75%] max-mdleft-[73%] `} >
                                                                      <div className={` flex justify-center items-center gap-1.5 py-1 px-1.5 rounded-2xl text-[14px] border-[1.3px] ${portfolio?.is_published ? "bg-green-500/15 border-green-500/75" : "bg-amber-400/20 border-amber-400/80" } `} >
                                                                           Public : {portfolio?.is_published 
                                                                                ? <span className=' text-green-400/85 font-semibold' ><Check size={16} strokeWidth={1.5} /></span> 
                                                                                : <span className=' text-amber-400/85 font-semibold' ><X size={16} strokeWidth={1.5} /></span>
                                                                           }
                                                                      </div>
                                                                 </div>
                                                                 
                                                                 <div className=' border-[1.3px] p-1.5 rounded-lg backdrop-blur-sm border-cyan-400/75 text-cyan-400/75 ' >
                                                                      <Globe size={18} strokeWidth={2} />
                                                                 </div>
                                                                      
                                                                 <div className="absolute inset-0 h-full w-full bg-[linear-gradient(to_right,#55627034_0.8px,transparent_0.8px),linear-gradient(to_bottom,#55627034_0.8px,transparent_0.8px)] bg-size-[45px_45px] mask[radial-gradient(ellipse_50%_90%_at_50%_50%,#000_88%,transparent_100%)] -z-50"/>
                                                                 <div className={` absolute -bottom-10 -left-5 w-30 h-30 z-10 rounded-full blur-[15px] opacity0 bg-radial from-cyan-400/28 to-transparent `} />
                                                                 <div className={` absolute top-1 right-0.5 w-15 h-15 z-10 rounded-full blur-[15px] opacity0 bg-radial from-cyan-400/25 to-transparent `} />
                                                            </div>
                    
                                                            <div className=' w-full flex flex-col justify-start items-start gap-3 p-2 ' >
                                                                 <div className=' text-[16px] font-medium ' >{portfolio?.title}</div>
                                                                 <div className=' text-[14px] text-krono-10 ' >{portfolio?.description}</div>
                    
                                                                 <div className=' w-full text[14px] flex flex-row flex-wrap gap-2 justify-start items-center ' >
                                                                      {existingSkills?.length > 0 && existingSkills?.filter(sl => sl?.level ? true : false).slice(0,3).map((s, i)=>(
                                                                           <div key={`${i}-${s?.id}`}
                                                                                className=' min-w-8 text-center text-[10px] text-cyan-400/75 p-1.25 rounded-full bg-cyan-400/15 border border-cyan-400/75 '
                                                                           >
                                                                                {s?.name}
                                                                           </div>
                                                                      ))}
                                                                      <div className=' minw-8 text-center text-[10px] text-cyan-400/75 p-1.25 rounded-full bg-cyan-400/15 borderborder-cyan-400/75 '>
                                                                           •••
                                                                      </div>
                                                                 </div>
                    
                                                                 <div className=' h-[1.3px] w-full bg-krono-700/90 ' />
                                                            </div>

                                                            <div className=" w-full flex flex-col justify-center items-center gap-4 p-2 " >
                                                                 <div className=" flex flex-row justify-start items-center gap-3 text-[14px] " >
                                                                      Complétion: <span className=" text-[16px] font-medium " >{portfolioCompletePercentage(portfolio)}%</span> 
                                                                      
                                                                      {portfolioCompletePercentage(portfolio) > 80
                                                                           ? <span className=" text-krono-200 font-medium " >Excelent! 👍</span>
                                                                           : portfolioCompletePercentage(portfolio) < 50
                                                                                ? <span className=" text-amber-400/75 font-medium " >Attention</span>
                                                                                : <span className=" text-krono-200 font-medium " >C'est bien! </span>
                                                                      }
                                                                 </div>

                                                                 <div className=' h-[1.3px] w-full bg-krono-700/90 ' />
                                                            </div>
                    
                                                            <div className=' w-full flex flex-row justify-between items-center gap-4 p-2 ' >
                                                                 <div className=' flex gap-3 text-krono-10 text-[14px] ' >
                                                                      <div className=' flex flex-row justify-center items-center gap-2 '>
                                                                           <Eye size={16} strokeWidth={2} />
                                                                           <div>{portfolio?.views_count}</div>
                                                                      </div>
                                                                      <div className=' flex flex-row justify-center items-center gap-3 '>
                                                                           <FolderOpen size={16} strokeWidth={2} />
                                                                           <div>{portfolio.meta_data.projectsId.length}</div>
                                                                      </div>
                                                                 </div>

                                                                 <div className=' flex gap-3' >
                                                                      <button type="button" className=' flex justify-start items-center gap-1 text-[14px] text-center rounded-lg p-1.5 bg-krono-700/35 cursor-pointer hover:border-amber-400/75 border-krono-700/90 border-[1.3px] hover:text-amber-400/75 button disabled:opacity-80 hover:-translate-y-1 transition-all duration-300 '
                                                                           onClick={()=>{
                                                                                router.push(`/spaces/${currentSpaceId}/portfolio/${portfolio.id}`)
                                                                           }}
                                                                      >
                                                                           <PencilLine size={18} strokeWidth={1.5} />
                                                                      </button>

                                                                      <div className=' rounded-lg p-1.5 bg-krono-700/35 border-krono-700/90 border-[1.3px] cursor-pointer hover:-translate-y-1 transition-all duration-300 ease ' >
                                                                           <ArrowUpRightFromSquare size={18} strokeWidth={1.5} />
                                                                      </div>

                                                                      <Modal 
                                                                           buttonClassName=" hover:-translate-y-1 transition-all duration-300 ease"
                                                                           buttonContent={
                                                                                <button className=' rounded-lg p-1.5 text-red-400/75 bg-red-400/25 hover:bg-red-400/35 border-[1.3px] border-transparent hover:border-red-400/35 button cursor-pointer '>
                                                                                     <Trash size={18} strokeWidth={1.5} />
                                                                                </button>
                                                                           }
                                                                           isOpen={openModals[portfolio.id] ?? false}
                                                                           setIsOpen={(isOpen) => {
                                                                                setOpenModals(prev => ({...prev, [portfolio.id]: isOpen}));
                                                                           }}
                                                                      >
                                                                           <div className=' w-[40vw] h[75vh] max-md:w-[70vw] max-md:h[60vh] flex flex-col justify-start items-center gap-3 p-4 bg-amber-400/8 bgkrono-950/6 backdrop-blur-sm text-gray-50/90 textkrono-10 border-[1.3px] borderkrono-700/90 border-amber-500/75 rounded-2xl overflow-auto snap-y snap-mandatory'
                                                                                style={{scrollbarWidth: "none"}}
                                                                           >
                                                                                <div className=' text-[18px] text-center '>
                                                                                     Etes vous sûr de vouloir supprimer votre portfolio<br />
                                                                                     <span className=' text-amber-400/75 ' > {portfolio.title} </span>?<br />
                                                                                     {/* <span className=" underlineunderline-offset-2 font-medium " style={{ textDecoration:"underlineoklch(83.275% 0.17151 82.058 / 0.65)", textUnderlineOffset:3 }} >Les projets et compétences liés à ce portfolio seront aussi supprimés.</span><br /> */}
                                                                                     Cette action est irréversible.
                                                                                </div>
                                                       
                                                                                <div className=' w-full flex flex-row justify-center items-center gap-6 ' >
                                                                                     <button type='button' className='bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-10/90 text-red-400/60 font-semibold p-2 rounded-xl cursor-pointer button '
                                                                                          onClick={()=>{
                                                                                               deletePortfolio(portfolio.id);
                                                                                               // setOpenModals(prev => ({...prev, [portfolio.id]: false}));
                                                                                          }}
                                                                                     >
                                                                                          Oui, supprimer
                                                                                     </button>
                                                       
                                                                                     <button className='bg-amber-500/15 hover:bg-amber-500/25 border-[1.3px] border-transparent hover:border-amber-500/75 text-amber-400/75 hover:text-amber-400/95 font-semibold py-2 px-4 rounded-xl cursor-pointer button '
                                                                                          onClick={()=>{
                                                                                               setOpenModals(prev => ({...prev, [portfolio.id]: false}));
                                                                                          }}
                                                                                     >
                                                                                          Non, annuler
                                                                                     </button>
                                                                                </div>
                                                                           </div>                            
                                                                      </Modal>
                                                                 </div>
                                                            </div>
                                                       </div>
                                                  
                                                  :    <div className=" flex flex-col justify-center items-center gap-3 text-[16px] mt-5 " >
                                                            <span className=" text-3xl font-extralight ">¯\_(ツ)_/¯</span>
                                                            <span>Rien pour l'instant!</span>

                                                            <Link className=' flex justify-start items-center gap-1 my-3 text-[14px] text-center font-medium bg-krono-50/20 hover:bg-krono-50/25 rounded-lg border border-transparent hover:border-krono-50/85 p-1.5 cursor-pointer button disabled:opacity-80  '
                                                                 href={`/spaces/${currentSpaceId}/portfolio`}
                                                                 // disabled={portfolio ? true : false}
                                                            >
                                                                 <Plus size={16} strokeWidth={2.5} /> Nouveau
                                                            </Link>
                                                       </div>
                                             }
                                        </div>

                                        <div className=' w-full flex flex-col justify-start items-center gap-5 p-1.5 bg-krono-700/50 border-[1.3px] border-krono-700/90 rounded-lg ' >
                                             <div className=' w-full flex justify-between items-center gap-2 ' >
                                                  <div className=' flex items-center gap-2 text-[14px] ' >
                                                       <div className=' p-2 rounded-lg text-cyan-400 bg-cyan-400/25 ' >
                                                            <FileText size={20} strokeWidth={1.5} />
                                                       </div>
                                                       <div className=' uppercase text-start tracking-wider ' >
                                                            Mon CV principal
                                                       </div>
                                                  </div>
                                             </div>

                                             {resume && (JSON.stringify(resume) !== JSON.stringify({}) )
                                                  ?    <div className=' shrink-0 w-82 h-82 max-md:w-full max-md:h-90 max-[960]:md:w-$76 flex flex-col justify-start items-start rounded-xl bg-krono-900 border-[1.3px]border-krono-700/90 overflow-hidden mb-3 '
                                                       >
                                                            <div className=' relative w-full h-[40%] flex flex-col justify-between items-start gap-4 backdrop-blur-sm bg-cyan-400/10 rounded-t-xl p-2 overflow-hidden ' >
                                                                 <div className={`relative w-full flex justify-end mdleft-[75%] max-mdleft-[73%] `} >
                                                                      <div className={` flex justify-center items-center gap-1.5 py-1 px-1.5 rounded-2xl text-[14px] border-[1.3px] ${resume?.is_published ? "bg-green-500/15 border-green-500/75" : "bg-amber-400/20 border-amber-400/80" } `} >
                                                                           Public : {resume?.is_published 
                                                                                ? <span className=' text-green-400/85 font-semibold' ><Check size={16} strokeWidth={1.5} /></span> 
                                                                                : <span className=' text-amber-400/85 font-semibold' ><X size={16} strokeWidth={1.5} /></span>
                                                                           }
                                                                      </div>
                                                                 </div>
                                                                 
                                                                 <div className=' border-[1.3px] p-1.5 rounded-xl backdrop-blur-sm border-cyan-400/75 text-cyan-400/75 ' >
                                                                      <Globe size={18} strokeWidth={2} />
                                                                 </div>
                    
                                                                 <div className="absolute inset-0 h-full w-full bg-[linear-gradient(to_right,#55627034_0.8px,transparent_0.8px),linear-gradient(to_bottom,#55627034_0.8px,transparent_0.8px)] bg-size-[45px_45px] mask[radial-gradient(ellipse_50%_90%_at_50%_50%,#000_88%,transparent_100%)] -z-50"/>
                                                                 <div className={` absolute -bottom-10 -left-5 w-30 h-30 z-10 rounded-full blur-[15px] opacity0 bg-radial from-cyan-400/28 to-transparent `} />
                                                                 <div className={` absolute top-1 right-0.5 w-15 h-15 z-10 rounded-full blur-[15px] opacity0 bg-radial from-cyan-400/25 to-transparent `} />
                                                            </div>
                    
                                                            <div className=' w-full flex flex-col justify-start items-start gap-3 p-2 ' >
                                                                 <div className=' text-[16px] font-medium ' >{resume?.title}</div>
                                                                 <div className=' text-[14px] text-krono-10 ' >{resume?.description}</div>
                    
                                                                 <div className=' w-full text[14px] flex flex-row flex-wrap gap-2 justify-start items-center ' >
                                                                      {existingSkills?.length > 0 && existingSkills?.slice(0,3).map((s, i)=>(
                                                                           <div key={`${i}-${s?.id}`}
                                                                                className=' min-w-8 text-center text-[10px] text-cyan-400/75 p-1.25 rounded-full bg-cyan-400/15 border border-cyan-400/75 '
                                                                           >
                                                                                {s?.name}
                                                                           </div>
                                                                      ))}
                                                                      <div className=' minw-8 text-center text-[10px] text-cyan-400/75 p-1.25 rounded-full bg-cyan-400/15 borderborder-cyan-400/75 '>
                                                                           •••
                                                                      </div>
                                                                 </div>
                    
                                                                 <div className=' h-[1.3px] w-full bg-krono-700/90 ' />
                                                            </div>

                                                            <div className=" w-full flex flex-col justify-center items-center gap-4 p-2 " >
                                                                 <div className=" flex flex-row justify-start items-center gap-3 text-[14px] " >
                                                                      Complétion: <span className=" text-[16px] font-medium " >{resumeCompletePercentage(resume)}%</span> 
                                                                      
                                                                      {resumeCompletePercentage(resume) > 80
                                                                           ? <span className=" text-krono-200 font-medium " >Excelent! 👍</span>
                                                                           : resumeCompletePercentage(resume) < 50
                                                                                ? <span className=" text-amber-400/75 font-medium " >Attention</span>
                                                                                : <span className=" text-krono-200 font-medium " >C'est bien! </span>
                                                                      }
                                                                 </div>

                                                                 <div className=' h-[1.3px] w-full bg-krono-700/90 ' />
                                                            </div>
                    
                                                            <div className=' w-full flex flex-row justify-between items-center gap-4 p-2 ' >
                                                                 <div className=' flex gap-3 text-krono-10 text-[14px] ' >
                                                                      <div className=' flex flex-row justify-center items-center gap-2 '>
                                                                           <Eye size={16} strokeWidth={2} />
                                                                           <div>{resume?.views_count}</div>
                                                                      </div>
                                                                      <div className=' flex flex-row justify-center items-center gap-3 '>
                                                                           <FolderOpen size={16} strokeWidth={2} />
                                                                           <div>{resume.meta_data.projectsId.length}</div>
                                                                      </div>
                                                                 </div>

                                                                 <div className=' flex gap-3' >
                                                                      <button type="button" className=' flex justify-start items-center gap-1 text-[14px] text-center rounded-lg p-1.5 bg-krono-700/35 cursor-pointer hover:border-amber-400/75 border-krono-700/90 border-[1.3px] hover:text-amber-400/75 button disabled:opacity-80 hover:-translate-y-1 transition-all duration-300 ease '
                                                                           onClick={()=>{
                                                                                router.push(`/spaces/${currentSpaceId}/resume/${resume.id}`)
                                                                           }}
                                                                           // disabled={resume ? true : false}
                                                                      >
                                                                           <PencilLine size={18} strokeWidth={1.5} />
                                                                      </button>

                                                                      <div className=' rounded-lg p-1.5 bg-krono-700/35 border-krono-700/90 border-[1.3px] cursor-pointer hover:-translate-y-1 transition-all duration-300 ease ' >
                                                                           <ArrowUpRightFromSquare size={18} strokeWidth={1.5} />
                                                                      </div>

                                                                      <Modal 
                                                                           buttonClassName=" hover:-translate-y-1 transition-all duration-300 ease"
                                                                           buttonContent={
                                                                                <button className=' rounded-lg p-1.5 text-red-400/75 bg-red-400/25 hover:bg-red-400/35 border-[1.3px] border-transparent hover:border-red-400/35 button cursor-pointer '>
                                                                                     <Trash size={18} strokeWidth={1.5} />
                                                                                </button>
                                                                           }
                                                                           isOpen={openModals[resume.id] || false}
                                                                           setIsOpen={(isOpen) => {
                                                                                setOpenModals(prev=>({...prev, [resume.id]:isOpen}));
                                                                           }}
                                                                      >
                                                                           <div className=' w-[35vw] h[75vh] max-md:w-[70vw] max-md:h[60vh] flex flex-col justify-start items-center gap-3 p-4 bg-amber-400/8 bgkrono-950/6 backdrop-blur-sm text-gray-50/90 textkrono-10 border-[1.3px] borderkrono-700/90 border-amber-500/75 rounded-2xl overflow-auto snap-y snap-mandatory'
                                                                                style={{scrollbarWidth: "none"}}
                                                                           >
                                                                                <div className=' text-[18px] text-center '>
                                                                                     Etes vous sûr de vouloir supprimer votre CV<br />
                                                                                     <span className=' text-amber-400/75 ' > {resume.title} </span>? <br />
                                                                                     {/* <span className=" underlineunderline-offset-2 font-medium " 
                                                                                          style={{ textDecoration:"underlineoklch(83.275% 0.17151 82.058 / 0.65)", textUnderlineOffset:3 }} 
                                                                                     >Les projets et tout autres informations liés à ce CV seront aussi supprimés.</span><br /> */}
                                                                                     Cette action est irréversible.
                                                                                </div>

                                                                                <div className=' w-full flex flex-row justify-center items-center gap-6 ' >
                                                                                     <button className='bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-10/90 text-red-400/60 font-semibold p-2 rounded-xl cursor-pointer button '
                                                                                          onClick={()=>{
                                                                                               deleteResume(resume.id);
                                                                                               // setOpenModals(prev=>({...prev, [resume.id]:false}));
                                                                                          }}
                                                                                     >
                                                                                          Oui, supprimer
                                                                                     </button>

                                                                                     <button type="button" className='bg-amber-500/15 hover:bg-amber-500/25 border-[1.3px] border-transparent hover:border-amber-500/75 text-amber-400/75 hover:text-amber-400/95 font-semibold py-2 px-4 rounded-xl cursor-pointer button '
                                                                                          onClick={()=>{
                                                                                               setOpenModals(prev=>({...prev, [resume.id]:false}));
                                                                                          }}
                                                                                     >
                                                                                          Non, annuler
                                                                                     </button>
                                                                                </div>
                                                                           </div>                            
                                                                      </Modal>

                                                                 </div>
                                                            </div>
                                                       </div>
                                                  
                                                  :    <div className=" flex flex-col justify-center items-center gap-3 text-[16px] mt-5 " >
                                                            <span className=" text-3xl font-extralight ">¯\_(ツ)_/¯</span>
                                                            <span>Rien pour l'instant!</span>

                                                            <Link className=' flex justify-start items-center gap-1 my-3 text-gray-100 text-[14px] text-center font-semibold bg-linear-to-br from-krono-700 to-cyan-400 hover:bg-linear-to-tl hover:from-krono-700 hover:to-cyan-400 rounded-lg p-2 cursor-pointer button disabled:opacity-80  '
                                                                 href={`/spaces/${currentSpaceId}/resume`}
                                                                 // disabled={resume ? true : false}
                                                            >
                                                                 <Plus size={16} strokeWidth={2.5} /> Nouveau
                                                            </Link>
                                                       </div>
                                             }
                                        </div>
                                   </div>

                                   {/* <Aura className=" flex justify-center items-center rounded-xl overflow-hidden" 
                                        colorList={['#f4a658', '#22d3ee']}
                                        auraClassName="flex justify-center items-center rounded-xl p-px"
                                   >
                                        <div className="card bg-krono-750 p-6 rounded-xl">Contenu</div>
                                   </Aura>  */}

                                   {/* // 1 couleur */}
                                   {/* <div className="aura-1" style={{ '--aura-color': '#f4a658' } as React.CSSProperties}>
                                        <div className="card bg-krono-750 p-6 z-10 ">Contenu 1</div>
                                   </div> */}

                                   {/* // 2 couleurs (traînée bicolore) */}
                                   {/* <div
                                        className="aura-2"
                                        style={{
                                        '--aura-color-1': '#f4a658',
                                        '--aura-color-2': '#22d3ee',
                                        '--aura-speed': '6s',
                                        '--aura-direction': '360deg', // antihoraire
                                        "--aura-radius":"10px"
                                        } as React.CSSProperties}
                                   >
                                        <div className="bg-krono-750 rounded-lg p-6 z-10 ">Contenu 2</div>
                                   </div> */}

                                   <div className=' w-full flex flex-col justify-start items-center gap-5 mt-6 text-[14px] p-1.5 bg-krono-700/35 border-[1.3px] border-krono-700/90 rounded-lg ' >
                                        <div className=' shrink-0 w-full flex flex-row max-[485px]:flex-col justify-start items-center max-[485px]:items-start gap-2 text-[14px] '>
                                             <div className={` flex items-center justify-between gap-1.5 p-1 border-[1.3px] border-krono-700/90 rounded-l-lg max-[485px]:rounded-lg ${subSection === "applications" ? "bg-krono-700/90" : "bg-krono-700/50"} cursor-pointer button `} 
                                                  onClick={()=>{
                                                       setSubSection("applications")
                                                  }}
                                             >
                                                  <div className="flex items-center gap-1.5 " >
                                                       <div className=' p-2 bg-amber-200/25 text-amber-200 rounded-lg  '>
                                                            <Feather size={20} strokeWidth={1.5} />
                                                       </div>
                                                       <div className=' uppercase text-start tracking-wider '>Mes Candidatures {`(${applications.length})`}</div>
                                                  </div>
                                                  <Select 
                                                       values={["Tout", "Brouillons", "Envoyées", "En Entretien", "Acceptées", "Rejetées", "Retirées"]}
                                                       value={appsTag ? `${appsTag === "all" ? "Tout" : appsTag === "draft" ? "Brouillons" : appsTag.includes("applied") ? "Envoyées" : appsTag.includes("interview") ? "En Entretien" : appsTag.includes("offer") ? "Acceptées" : appsTag.includes("rejected") ? "Rejetées" : "Retirées"}` : "Filtrer"}
                                                       onSelect={(selected)=>{
                                                            const s = selected === "Tout" ? "all" : selected === "Brouillons" ? "draft" : selected.includes("Envoyées") ? "applied" : selected.includes("En Entretien") ? "interview" : selected.includes("Acceptées") ? "offer" : selected.includes("Rejetées") ? "rejected" : "withdrawn";
                                                            SetAppsTag(s);
                                                            handleApplicationSearch(s, true);
                                                       }}
                                                       dropdownClassName={" w-[7rem] flex flex-row justify-center items-center "}
                                                       triggerClassName={" w-[7.5rem] flex flex-row justify-between items-center gap-2 text-[13.5px] bg-amber-200/35 p-1.5 rounded-lg cursor-pointer transition duration-300 ease"}
                                                       ulClassName={"slide-top h[9rem] bottom-full w-full flex flex-col gap-1 bg-krono-700/95 rounded-lg shadow-black/55 shadow-[0_5px_12px_-1px] shadowlg p-1 overflow-y-auto scroll-auto scrollbar-thin scrollbar-thumb-krono-600/50 scrollbar-track-krono-700/50 "}
                                                       liClassName={" w-full justify-between bg-krono-750/30 p-1.5 text-[12.5px] text-center border-[1.8px] border-transparent hover:bg-amber-200/20 rounded-lg transition duration-300 esae "}
                                                       liSelectedClassName={" w-full justify-between bg-amber-200/25 p-1.5 text-[13px] rounded-lg transition duration-300 esae "}
                                                       scrolling={false}
                                                  />
                                             </div>

                                             <div className={` flex items-center gap-1.5 p-1 border-[1.3px] border-krono-700/90 rounded-r-lg max-[485px]:rounded-lg ${subSection === "projects" ? "bg-krono-700/90" : "bg-krono-700/50"} cursor-pointer button `} 
                                                  onClick={()=>{
                                                       setSubSection("projects")
                                                  }}
                                             >
                                                  <div className=' p-2 bg-krono-200/25 text-krono-200/75 rounded-lg  '>
                                                       <FolderOpen size={20} strokeWidth={1.5} />
                                                  </div>
                                                  <div className=' uppercase text-start tracking-wider '>Mes Projets {`(${projects.length})`}</div>
                                             </div>
                                        </div>

                                        <div className=' shrink-0 w-full flex flex-row justify-center items-center gap-3 '>
                                             {subSection === "projects"
                                             ? (
                                                  <label htmlFor='projectSearch' 
                                                       className=' w-[20rem] max-md:w-full flex flex-row justify-start items-center bg-krono-950/60 krono-750/83 p-2 rounded-lg border-[1.3px] border-krono-700/90 gap-3 ' >
                                                       <Search size={16} strokeWidth={2} />
                                                       <input 
                                                            type="search" 
                                                            name="text" 
                                                            id="projectSearch"
                                                            placeholder='Rechercher un projet... '
                                                            className=' w-full border-none outline-0 focus:outline-0 text-[15px] font-medium  '
                                                            value={projectSearch}
                                                            onChange={(e)=>{
                                                                 if (loading) return;
                                                                 SetProjectSearch(e.target.value);
                                                                 handleProjectSearch(e.target.value);
                                                            }} 
                                                            onKeyPress={(e) => {
                                                                 if (e.key === "Enter") {
                                                                      e.preventDefault();
                                                                      if (loading) return;
                                                                      SetProjectSearch(projectSearch);
                                                                      handleProjectSearch(projectSearch);
                                                                 }
                                                            }}
                                                            disabled={loading}
                                                       />
                                                  </label>
                                             )
                                             :(
                                                  <label htmlFor='applicationSearch' 
                                                       className=' w-[20rem] max-md:w-full flex flex-row justify-start items-center bg-krono-950/60 krono-750/83 p-2 rounded-lg border-[1.3px] border-krono-700/90 gap-3 ' >
                                                       <Search size={16} strokeWidth={2} />
                                                       <input 
                                                            type="search" 
                                                            name="text" 
                                                            id="applicationSearch"
                                                            placeholder='Rechercher une candidature... '
                                                            className=' w-full border-none outline-0 focus:outline-0 text-[15px] font-medium  '
                                                            value={applicationSearch}
                                                            onChange={(e)=>{
                                                                 if (loading) return;
                                                                 SetApplicationSearch(e.target.value);
                                                                 handleApplicationSearch(e.target.value);
                                                            }} 
                                                            onKeyPress={(e) => {
                                                                 if (e.key === "Enter") {
                                                                      e.preventDefault();
                                                                      if (loading) return;
                                                                      SetApplicationSearch(applicationSearch);
                                                                      handleApplicationSearch(applicationSearch);
                                                                 }
                                                            }}
                                                            disabled={loading}
                                                       />
                                                  </label>
                                             )
                                             }
                                        </div>

                                        <div className=' shrink-0 max-md:w-full md:w-[80%] max-h-[67vh] grid grid-cols-3 max-[580px]:grid-cols-1 max-[1152px]:min-[580px]:grid-cols-2 justifystart itemscenter gap-4 mt-1 mb-3 overflow-auto snap-y snap-mandatory '
                                        // style={{scrollbarWidth: "none"}}
                                        >
                                        { !loading && subSection === "projects" 
                                             ? ( filteredProjects.length > 0 
                                                  ? filteredProjects.map((proj, i) => {
                                                       const prjCoverImage = (projectAssets.find((asset) => (asset.id === proj.coverImageId) && (asset.role === "coverImage") ));
                                                       // const prjGalleryImages = projectAssets.filter((asset) => proj.galleryImagesId?.includes(asset.id) && asset.role === "galleryImage");
                                                       // const prjDocsSup = projectAssets.filter((asset) => proj.docsSupId?.includes(asset.id) && asset.role === "documentation");
                                                       
                                                       return (
                                                            <div key={`${proj.id}_${i}`} className=' shrink-0 group relative isolate w-full h-65 flex flex-col justify-start items-center bg-slate-700/75 border-[1.5px]border-krono-700 rounded-2xl overflow-hidden '>
                                                                 <div className=' relative w-full h-45 max[485px]:h-60 max-[960px]min-[485px]:h-70 overflow-hidden rounded-t-2xl z-10 '>
                                                                      {prjCoverImage && prjCoverImage?.asset_url && (
                                                                           <Image
                                                                                src={`${prjCoverImage?.asset_url}`}
                                                                                // src={`${prjCoverImage?.asset_url instanceof File ? URL.createObjectURL(prjCoverImage?.asset_url) : prjCoverImage?.asset_url}`}
                                                                                alt='Project Image'
                                                                                width={550}
                                                                                height={550}
                                                                                loading="eager"
                                                                                className=' w-full h-full rounded-t-2xl group-hover:scale-105 transition-all duration-300 ease '
                                                                           />
                                                                      )}

                                                                      <div className=' absolute bottom-0 w-full h[80%] top15 h-30 flex flex-col justify-end items-center pb-2 text-[15px] group-hover:text-[18px] group-hover:text-amber-400/75 bg[linear-gradient(transparent_0%,rgba(2,22,70,0.804)_95%)] bg-[linear-gradient(transparent_0%,color-mix(in_srgb,var(--krono-750)_75%,transparent)_75%)] rounded-t-2xl z-20 '>
                                                                           <div>{proj?.title}</div>
                                                                      </div>
                                                                 </div>
                                                                 
                                                                 <div className='w-full flex flex-col justify-start items-center gap-3 text-[14px] p-2 z-10 '>
                                                                      <div className=' w-full flex flex-col justify-start items-start gap-4 '>
                                                                           <div className=' line-clamp-2 text-[13px] '>{proj?.description}</div>
                                                                           
                                                                           {/* <div className=' w-full flex flex-row justify-start items-center gap-3 text-[13px] '>                                                       
                                                                                Utilisé dans : 
                                                                           </div> */}
                                                                      </div>
                    
                                                                      <div className=' w-full flex flex-row justify-between items-center gap-3 text-[12px] '>
                                                                           <div className=' text-[12px] text-krono-600 '>
                                                                                {proj.created_at >= proj.updated_at ? "créé " : "modifié "}
                                                                                {new Date(proj.updated_at).toLocaleDateString().split(" ")[0].split(",")[0]}
                                                                           </div>
                                                                           
                                                                           <div className=' flex flex-row justify-center items-center gap-3 '>
                                                                                <Project 
                                                                                     isCreate={false}
                                                                                     isUpdate={true}
                                                                                     isDelete={false}
                                                                                     project={proj}
                                                                                     projectAssets={projectAssets}
                                                                                     getProjects={()=>{
                                                                                          const meta_data:Record<string, any> = space?.meta_data as Record<string, any>;
                                                                                          getProjects(meta_data.projectsId ? meta_data.projectsId : [])
                                                                                     }}
                                                                                     getProjectAssets={()=>{
                                                                                          const prjData:string[] = [...projects?.map(p=>p.galleryImagesId as any), ...projects?.map(p=>p.docsSupId as string[]), ...(projects?.map(p=>p.coverImageId ||""))];
                                                                                          getProjectAssets(prjData);
                                                                                     }}
                                                                                />

                                                                                <Modal 
                                                                                     buttonClassName=""
                                                                                     buttonContent={
                                                                                          <button className=' rounded-lg p-1.5 text-red-400/80 bg-red-400/30 hover:bg-red-400/45 border-[1.3px] border-transparent hover:border-red-400/45 button cursor-pointer '>
                                                                                               <Trash size={18} strokeWidth={1.5} />
                                                                                          </button>
                                                                                     }
                                                                                     isOpen={openModals[proj.id] || false} // si openModals[proj.id] est undefined, on considère que le modal est fermé
                                                                                     setIsOpen={(isOpen) => {
                                                                                          setOpenModals(prev => ({...prev, [proj.id]: isOpen}));
                                                                                     }}
                                                                                >
                                                                                     <div className=' w-[40vw] h[75vh] max-md:w-[70vw] max-md:h[60vh] flex flex-col justify-start items-center gap-4 p-4 bg-amber-400/8 bgkrono-950/6 backdrop-blur-sm text-gray-50/90 textkrono-10 border-[1.3px] borderkrono-700/90 border-amber-500/75 rounded-2xl overflow-auto snap-y snap-mandatory'
                                                                                          style={{scrollbarWidth: "none"}}
                                                                                     >
                                                                                          <div className=' text-[18px] text-center '>
                                                                                               Etes vous sûr de vouloir supprimer votre Projet<br />
                                                                                               <span className=' text-amber-400/75 ' > {proj.title} </span>?<br />
                                                                                               Cette action est irréversible.
                                                                                          </div>

                                                                                          <div className=' w-full flex flex-row justify-center items-center gap-6 ' >
                                                                                               <button type='button' className='bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-10/90 text-red-400/60 font-semibold p-2 rounded-xl cursor-pointer button '
                                                                                                    onClick={(e)=>{
                                                                                                         e.preventDefault();
                                                                                                         deleteProject(proj.id);
                                                                                                    }}
                                                                                               >Oui, supprimer</button>

                                                                                               <button type='button' className='bg-amber-500/15 hover:bg-amber-500/25 border-[1.3px] border-transparent hover:border-amber-500/75 text-amber-400/75 hover:text-amber-400/95 font-semibold py-2 px-4 rounded-xl cursor-pointer button '
                                                                                                    onClick={(e)=>{
                                                                                                         e.preventDefault();
                                                                                                         setOpenModals(prev => ({...prev, [proj.id]: false}));
                                                                                                    }}
                                                                                               >Non, annuler</button>
                                                                                          </div>
                                                                                     </div>                            
                                                                                </Modal>
                                                                           </div>
                                                                      </div>
                                                                 </div>

                                                                 <div className={` absolute top-45 -left-1 w-18 h-18 rounded-full blur-[15px] opacity0 bg-radial from-gray-200/25 to-transparent z-0 `} />
                                                                 <div className={` absolute -bottom-8 -right-8 w-45 h-35 rounded-full blur-[20px] opacity0 bg-radial from-cyan-400/25 to-transparent z-0 `} />
                                                            </div>
                                                       )})

                                                  :    <div className=" w-full col-span-3 flex flex-col justify-center items-center gap-3 text-[16px] mt-5 " >
                                                            <span className=" text-3xl font-extralight ">¯\_(ツ)_/¯</span>
                                                            <span>Rien pour l'instant!</span>
                                                       </div>
                                             )
                                             :<Loader className={`${loading ? "animate-spin" : "hidden"} w-8 h-8 text-cyan-400/80 `} />
                                        } 
                                        { !loading && subSection === "applications" 
                                             ? ( filteredApplications.length > 0 
                                                  ? (filteredApplications.map((app, idx) => {
                                                       const resumeUsed = tailoredResumes.find(r=> r.id == app.tailoredResumeId) || {};
                                                       const templateUsed = template.find(t=> t.id == resumeUsed!.template_id) || {};
                                                       const themeUsed = colorTheme.find(ct=> ct.id == resumeUsed?.theme_id) || {};
                                                       
                                                       return ( 
                                                            <div key={`${app.id}_${idx}`}
                                                                 className=" w-full h-[10rem] flex flex-col justify-start items-start gap-3 p2 rounded-xl border-[1.3px] border-krono-700/90 "
                                                            >
                                                                 <div className=" w-full flex justify-between items-center gap-3 " >
                                                                      <div className=" flex gap-2 justify-center items-center" >
                                                                           <div className=" w-fit p-1.5 bg-amber-200/30 text-amber-200/80 rounded-lg " >
                                                                                <Feather size={18} strokeWidth={1.5} />
                                                                           </div>

                                                                           <div className=" text-[13px] text-krono-600/90 text-start" >
                                                                                du {fmtDate(app.created_at)}
                                                                           </div>                                                                           
                                                                      </div>

                                                                      <div className=" text-[13px" >
                                                                           {app.status === "draft" && (
                                                                                <div className=" flex gap-1.5 justify-start items-center text-center " >
                                                                                     <div className=" w-3 h-3 rounded-full bg-slate-500" />
                                                                                     Brouillon
                                                                                </div>
                                                                           )}
                                                                           {app.status === "applied" && (
                                                                                <div className=" flex gap-1.5 justify-start items-center text-center " >
                                                                                     <div className=" w-3 h-3 rounded-full bg-krono-250 " />
                                                                                     Enoyée
                                                                                </div>
                                                                           )}
                                                                           {app.status === "interview" && (
                                                                                <div className=" flex gap-1.5 justify-start items-center text-center " >
                                                                                     <div className=" w-3 h-3 rounded-full bg-krono-100/90 " />
                                                                                     Entretien obtenu
                                                                                </div>
                                                                           )}
                                                                           {app.status === "offer" && (
                                                                                <div className=" flex gap-1.5 justify-start items-center text-center " >
                                                                                     <div className=" w-3 h-3 rounded-full bg-krono-200/90 " />
                                                                                     Retenue
                                                                                </div>
                                                                           )}
                                                                           {app.status === "rejected" && (
                                                                                <div className=" flex gap-1.5 justify-start items-center text-center " >
                                                                                     <div className=" w-3 h-3 rounded-full bg-red-400/90 " />
                                                                                     Rejetée
                                                                                </div>
                                                                           )}
                                                                           {app.status === "withdrawn" && (
                                                                                <div className=" flex gap-1.5 justify-start items-center text-center " >
                                                                                     <div className=" w-3 h-3 rounded-full bg-krono-50/90 " />
                                                                                     Retirée
                                                                                </div>
                                                                           )}
                                                                      </div>
                                                                 </div>
                                                                                                                                  
                                                                 <div className=" w-full flex flex-col gap-1 text-[14px] text-start font-normal hyphens-auto " >
                                                                      <div className=" text-krono-600" >
                                                                           {app.company || ""}
                                                                      </div> 
                                                                      <div className=" text-[16px] font-medium " >
                                                                           {app.position || ""}
                                                                      </div>
                                                                 </div>

                                                                 <div className=" group/applyDoc w-full flex justify-between items-center gap-2 bg-slate-500/60 backdrop-blur-xs p-2 rounded-xl " >
                                                                      <div className=" text-[15px] font-normal tracking-wide " >
                                                                           {app.applyDoc.fileUrl.split("௹")[1].split(".")[0].slice(50)}.{app.applyDoc.fileUrl.split(".")[1]}
                                                                      </div>
                                                                      
                                                                      <button type="button"
                                                                           className=" p-2 bg-amber-400/80 text-krono-750 rounded-lg button "
                                                                           onClick={()=>{}}
                                                                      >
                                                                           <CloudUpload size={20} strokeWidth={1.5} />
                                                                      </button>
                                                                 </div>

                                                                 <div className=" w-full flex flex-col justify-start items-start gap-2 p-1.5 rounded-xl shadow-xl shadow-gray-500/45 animate-bounce hover:animate-none " >
                                                                      <div className=" w-full flex justify-start items-start text-[14px] text-krono-600/90 text-start" >
                                                                           <div className=' p-2 rounded-lg text-cyan-400 bg-cyan-400/25 ' >
                                                                                <FileText size={20} strokeWidth={1.5} />
                                                                           </div>
                                                                           CV de candidature
                                                                      </div>

                                                                      <div className=" w-full text-[15px] text-krono-600/90 text-start " >
                                                                          {templateUsed?.title || ""}
                                                                      </div>

                                                                      <div className=" flex flex-row justify-start items-center gap-3 text-[14px] " >
                                                                           Complétion: <span className=" text-[16px] font-medium " >{resumeCompletePercentage(resumeUsed)}%</span> 
                                                                           
                                                                           {resumeCompletePercentage(resumeUsed) > 80
                                                                                ? <span className=" text-krono-200 font-medium " >Excelent! 👍</span>
                                                                                : resumeCompletePercentage(resumeUsed) < 50
                                                                                     ? <span className=" text-amber-400/75 font-medium " >Attention</span>
                                                                                     : <span className=" text-krono-200 font-medium " >C'est bien! </span>
                                                                           }
                                                                      </div>

                                                                      <div className=" w-full flex gap-1.5 justify-start items-start text-[13px] text-krono-600/90 " >
                                                                           Modèle: {templateUsed?.name || ""} • Style: {themeUsed?.name || ""}
                                                                      </div>

                                                                      <div className=' flex gap-3' >
                                                                           <button type="button" className=' flex justify-start items-center gap-1 text-[14px] text-center rounded-lg p-1.5 bg-krono-700/35 cursor-pointer hover:border-amber-400/75 border-krono-700/90 border-[1.3px] hover:text-amber-400/75 hover:scale-103 button disabled:opacity-80  '
                                                                                onClick={()=>{
                                                                                     router.push(`/spaces/${currentSpaceId}/resume/${resumeUsed?.id}`)
                                                                                }}
                                                                                // disabled={resume ? true : false}
                                                                           >
                                                                                <PencilLine size={18} strokeWidth={1.5} />
                                                                           </button>

                                                                           <div className=' rounded-lg p-1.5 bg-krono-700/35 border-krono-700/90 border-[1.3px] cursor-pointer hover:scale-105 ' >
                                                                                <ArrowUpRightFromSquare size={18} strokeWidth={1.5} />
                                                                           </div>

                                                                           <Modal 
                                                                                buttonClassName=""
                                                                                buttonContent={
                                                                                     <button className=' rounded-lg p-1.5 text-red-400/75 bg-red-400/25 hover:bg-red-400/35 border-[1.3px] border-transparent hover:border-red-400/35 button cursor-pointer '>
                                                                                          <Trash size={18} strokeWidth={1.5} />
                                                                                     </button>
                                                                                }
                                                                                isOpen={openModals[resumeUsed?.id] || false}
                                                                                setIsOpen={(isOpen) => {
                                                                                     setOpenModals(prev=>({...prev, [resumeUsed?.id]:isOpen}));
                                                                                }}
                                                                           >
                                                                                <div className=' w-[35vw] h[75vh] max-md:w-[70vw] max-md:h[60vh] flex flex-col justify-start items-center gap-3 p-4 bg-amber-400/8 bgkrono-950/6 backdrop-blur-sm text-gray-50/90 textkrono-10 border-[1.3px] borderkrono-700/90 border-amber-500/75 rounded-2xl overflow-auto snap-y snap-mandatory'
                                                                                     style={{scrollbarWidth: "none"}}
                                                                                >
                                                                                     <div className=' text-[18px] text-center '>
                                                                                          Etes vous sûr de vouloir supprimer cette candidature<br />
                                                                                          <span className=' text-amber-400/75 ' > {app?.position} • {app?.company} </span>? 
                                                                                          <br />
                                                                                          Le CV de candidature associé <span className=' text-amber-400/75 ' > {resumeUsed?.title} </span> sera également supprimé.<br />
                                                                                          Ainsi que toutes les données qui leur sont associées (offre/appel à candidature, suggestions IA etc.).
                                                                                          <br />
                                                                                          Cette action est irréversible.
                                                                                     </div>

                                                                                     <div className=' w-full flex flex-row justify-center items-center gap-6 ' >
                                                                                          <button className='bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-10/90 text-red-400/60 font-semibold p-2 rounded-xl cursor-pointer button '
                                                                                               onClick={()=>{
                                                                                                    deleteResume(resumeUsed?.id);
                                                                                                    // setOpenModals(prev=>({...prev, [resume.id]:false}));
                                                                                               }}
                                                                                          >
                                                                                               Oui, supprimer
                                                                                          </button>

                                                                                          <button type="button" className='bg-amber-500/15 hover:bg-amber-500/25 border-[1.3px] border-transparent hover:border-amber-500/75 text-amber-400/75 hover:text-amber-400/95 font-semibold py-2 px-4 rounded-xl cursor-pointer button '
                                                                                               onClick={()=>{
                                                                                                    setOpenModals(prev=>({...prev, [resumeUsed?.id]:false}));
                                                                                               }}
                                                                                          >
                                                                                               Non, annuler
                                                                                          </button>
                                                                                     </div>
                                                                                </div>                            
                                                                           </Modal>
                                                                      </div>
                                                                 </div>
                                                            </div>
                                                       )
                                                  }))
                                                  :(
                                                       <div className=" w-full col-span-3 max-[580px]:col-span-1 max-[1152px]:min-[580px]:col-span-2 flex flex-col gap-4 p-2 justify-start items-center " >
                                                            <div className=" w-fit p-1.5 bg-amber-200/30 text-amber-200/80 rounded-lg " >
                                                                 <Feather size={20} strokeWidth={1.5} />
                                                            </div>

                                                            <div className=" w-fit" >
                                                                 <div className=" text-center text-[14px] font-medium " >Aucune candidature</div>
                                                                 <div className=" text-center text-[13px] " >Ajouter une nouvelle candidature et adapter lui un CV</div>
                                                            </div>

                                                           
                                                            <CreateApplicationComponent        
                                                                 agId={agreements.find(a=>a.agreement.type ==="ai_data_processing")?.id!}          
                                                                 modal_key={"new-applications"}          
                                                                 buttonContent={
                                                                      <button type="button" className=" w-fit text-[13px] uppercase text-krono-200 bg-krono-200/25 border-[1.3px] border-krono-200 border-dashed rounded-lg p-2 cursor-pointer button " 
                                                                           // onClick={}
                                                                      >
                                                                           Nouvelle candidature 
                                                                      </button>
                                                                 }
                                                                 aiDataProcessing={agreements.find(a=>a.agreement.type ==="ai_data_processing")?.status || false}
                                                                 resumes={resumeDetails([resume, tailoredResumes], 
                                                                      [existingProfil], existingAwards, existingSkills, projects,
                                                                      existingInterests, existingEducation, existingXPs                                                       
                                                                 )}
                                                                 openModals={openModals}
                                                                 setOpenModals={setOpenModals}
                                                                 loading={loading}
                                                                 setLoading={setLoading}
                                                                 createApplication={createApplication}
                                                            />
                                                       </div>
                                                  )
                                             )
                                             :    <div className=' w-full flex justify-center items-center ' >
                                                       <Loader2 size={36} strokeWidth={2} className=' text-krono-100/90 animate-spin transition-all duration-300 ease ' />
                                                  </div>
                                        } 
                                        </div>
                                   </div>

                              {user?.id && (
                              <FabVertical 
                                   items={[
                                        {name:"Projet", content:(
                                             <Project 
                                                  isCreate={true}
                                                  isUpdate={false}
                                                  isDelete={false}
                                                  projectAssets={projectAssets}
                                                  getProjects={getProjects}
                                                  getProjectAssets={getProjectAssets}
                                                  triggerContent={
                                                       <div className={`p-2 rounded-lg bg-krono-200/50 text-krono-200/75 `} 
                                                            onClick={()=>{
                                                                 // setOpenModals(prev=>({...prev, ["project"]:true}));
                                                            }}
                                                       >
                                                            <FolderOpen size={20} strokeWidth={2} />
                                                       </div>
                                                  }
                                             />
                                        ), onClick:()=>{}},
                                        {name:"Candidature", content:(
                                             <CreateApplicationComponent 
                                                  agId={agreements.find(a=>a.agreement.type ==="ai_data_processing")?.id!}
                                                  modal_key={"fab-applications"}
                                                  aiDataProcessing={userAgreements.find(a=>a.agreement.type ==="ai_data_processing")?.status || false}
                                                  resumes={resumeDetails([resume, tailoredResumes], 
                                                       [existingProfil], existingAwards, existingSkills, projects,
                                                       existingInterests, existingEducation, existingXPs                                                       
                                                  )}
                                                  openModals={openModals}
                                                  setOpenModals={setOpenModals}
                                                  loading={loading}
                                                  setLoading={setLoading}
                                                  createApplication={createApplication}
                                             />
                                        ), onClick:()=>{ setOpenModals(prev => ({...prev, ["fab-applications"]: true})) }},
                                   ]}
                                   mainContent={
                                        <div className=" group/btn-plus isolate relative " >
                                             <span className={` absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-14 h-14 max-[485px]:w-10 max-[485px]:h-10 rounded-full bg-cyan-400/45 max-md:bg-cyan-400/60 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite] group-hover/btn-plus:animate-none group-focus-within/btn-plus:animate-none [body:has(.fab-btn-plus-item:focus)_&]:animate-none [body:has(.fab-btn-plus-item:hover)_&]:animate-none z-0`} />
                                             <Plus size={28} strokeWidth={2} className='absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 z-10' />
                                        </div>                              
                                   }
                                   className=" fixed bottom-10 right-5 z-30 "
                                   mainContentContainerClassName=" w-13 h-13 flex items-center justify-center rounded-full bg-cyan-400/25 hover:bg-cyan-400/35 max-md:bg-cyan-400/45 text-amber-400/75 hover:text-amber-400/85 hover:scale-105 p-1 button cursor-pointer transition-transform duration-300 ease"
                                   itemClassName=" w-12 h-12 rounded-full flex items-center justify-center bgkrono-700/63 cursor-pointer button fab-btn-plus-item "
                                   tooltipClassName="rounded-lg px-2.5 py-1 bg-slate-500/30 text-[12px] font-medium shadow-md shadow-black/30 border border-krono-0/10 backdrop-blur-sm"
                                   // radius = {90}
                                   // startAngle = {180}
                                   // endAngle = {260}
                                   gap={52}
                                   tooltipSide="left"
                              />
                              )}

                              </div>
                         )}

                         {!loading && spaceSection ==="settings" && (
                              <div className=' shrink-0 w-full flex flex-col justify-start items-center gap-4 p-3 max-md:p-2 bg-krono-750/60 border-[1.3px] border-krono-700/90 rounded-2xl ' >
                                   <form 
                                        onSubmit={(e)=>{
                                             e.preventDefault();
                                             updateSpace(space.id);
                                        }}
                                        onKeyDown={(e) => {
                                             if (e.key === "Enter") {
                                                  e.preventDefault();
                                             }
                                        }}
                                        className=' shrink-0 relative w-full flexflex-col grid grid-cols-1 justify-start items-center gap-2 p-3 rounded-2xl bg-krono-700/50 border-[1.3px]border-krono-700/90 ' 
                                        style={{scrollbarWidth: "none"}}
                                   >
                                        <div className=' shrink-0 w-full h-full flexflex-col grid grid-cols-2 max-md:grid-cols-1 gap-4 justify-start items-start p-1 ' >
                                             <div className=' w-full flex flex-row md:col-span-2 justify-start items-center gap-1.5 ' >
                                                  {/* <User size={18} strokeWidth={2} className=' text-krono-50/75 ' /> */}
                                                  <div className=' text-[16px] font-medium '>Général</div>
                                             </div>

                                             <label htmlFor='name' 
                                                  className=' md:col-span-1 h-full w-full flex flex-col justify-between bg-krono-700/40 border-[1.3px] border-krono-700/95 rounded-xl p-2 '>
                                                  <div className=' flex pl-1 mb-0.5 text-[14px] '><span>Nom</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                  <input 
                                                       type='text' 
                                                       id='name' 
                                                       placeholder='Stark'
                                                       className=' w-full focus:border-krono-700/95 focus:outline-0 bg-krono-750/30 border-[1.8px] border-krono-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                       required
                                                       value={infos.name || ""}
                                                       onChange={(e) => {
                                                            setInfos({...infos, ["name"]:e.target.value});
                                                            e.currentTarget.classList.remove("border-krono-400/65");
                                                            e.currentTarget.classList.add("border-krono-700/60");
                                                       }} 
                                                       onBlur={(e) => {
                                                            if (!infos.name) {
                                                                 toast.error("Veuillez remplir le champs Nom !");
                                                                 e.currentTarget.classList.add("border-krono-400/65");
                                                                 e.currentTarget.classList.remove("border-krono-700/60");
                                                            }
                                                       }}
                                                       disabled={loading}
                                                       style={
                                                            loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                       } 
                                                  />
                                             </label>  
                                             
                                             <label htmlFor='occupation' 
                                                  className=' md:col-span-1 w-full h-full flex flex-col justify-between gap-4 bg-krono-700/40 border-[1.3px] border-krono-700/95 rounded-xl p-2 '>
                                                  <div className=' flex pl-1 text-[13px] uppercase tracking-widest '><span>Occupation/Job</span></div>
                                                  
                                                  <input 
                                                       type='occupation' 
                                                       id='title' 
                                                       placeholder='Je dev un produit saas scalable | Je même une thèse sur... | Je suis érudiant'
                                                       className=' w-full text-[15px] bg-krono-750/20 font-medium focus:border-krono-700/95 focus:outline-0 border-[1.8px] border-krono-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                       required
                                                       value={infos.occupation || ""}
                                                       onChange={(e) => {
                                                            setInfos(prev=>({...prev, ["occupation"]:e.target.value}));
                                                       }} 
                                                       disabled={loading}
                                                       style={
                                                            loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                       }
                                                  />
                                             </label>

                                             <label htmlFor='domains' 
                                                  className=' md:col-span-1 w-full h-full flex flex-col justify-between gap-4 bg-krono-700/40 border-[1.3px] border-krono-700/95 rounded-xl p-2 '
                                             >
                                                  <div className=' flex pl-1 text-[13px] uppercase '><span>Domaine(s)</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                  
                                                  <div className='w-full flex flex-wrap gap-3.5 ' >
                                                       {infos.domains && infos.domains.map((d:string, idx:number)=>(
                                                            <div key={`space*domains*${d}_${idx}`} 
                                                                 className=" flex flex-row justify-center items-center gap-1.5 font-medium bg-krono-700/62 border-[1.3px] border-krono-700 rounded-full px-2 py-1 "
                                                            >
                                                                 <div>{d}</div>                                                                                                                                                                                    
                                                            
                                                                 <button 
                                                                      type="button"
                                                                      className=' text-red-400/65 bg-none hover:text-red-400/95 hover:shadow hover:shadow-red-500/75 hover:rotate-90 cursor-pointer button transition-all duration-400 ease '
                                                                      onClick={()=>{
                                                                           setInfos(prev=> (Array.isArray(prev.domains) ? {...prev, domains:[...prev.domains.filter((c:string, i:number)=> i !== idx)]} : {...prev, domains: []}))
                                                                      }} 
                                                                      disabled={loading}
                                                                      style={
                                                                           loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                      }
                                                                 >
                                                                      <X size={22} strokeWidth={2} />
                                                                 </button>                                                                                              
                                                            </div>
                                                       ))}
                                                  </div>
                                                  
                                                  <div className=' w-full flex gap-3 ' >
                                                       <input 
                                                            type='text' 
                                                            id='domains' 
                                                            placeholder='Saas / Optique / Fresque / Cloud'
                                                            className=' w-full text-[15px] bg-krono-750/20 font-medium focus:border-krono-700/95 focus:outline-0 border-[1.8px] border-krono-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                            value={currentDomain}
                                                            onChange={(e) => {
                                                                 setCurrentDomain(e.currentTarget.value)
                                                            }} 
                                                            onKeyDown={(e) => {
                                                                 if (e.key !== "Enter") return;
                                                                 if (currentDomain.trim() === "") return;

                                                                 setInfos(prev=>( Array.isArray(prev.domains) ? {...prev, domains:[...prev.domains, currentDomain]} : {...prev, domains:[currentDomain]} ));
                                                                 setCurrentDomain("");
                                                            }}
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       />

                                                       <button type='button' className=' w-12 flex justify-center items-center text-center bg-cyan-400/25 hover:bg-cyan-400/35 text-amber-400/75 hover:text-amber-400/85 hover:scale-105 p-1.5 rounded-xs button cursor-pointer '
                                                            onClick={(e) =>{
                                                                 e.preventDefault();
                                                                 if (currentDomain.trim() === "") return;

                                                                 setInfos(prev=>( Array.isArray(prev.domains) ? {...prev, domains:[...prev.domains, currentDomain]} : {...prev, domains:[currentDomain]} ));
                                                                 setCurrentDomain("");
                                                            }}
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       >
                                                            <Plus size={18} strokeWidth={2} className=' ' />
                                                       </button>
                                                  </div>
                                             </label>                
                                             
                                             <label htmlFor='goal' 
                                                  className=' md:col-span-1 w-full h-full flex flex-col justify-between bg-krono-700/40 border-[1.3px] border-krono-700/95 rounded-xl p-2 '>
                                                  <div className=' flex pl-1 mb-0.5 text-[14px] tracking-wider '><span>Objectif</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                  <textarea 
                                                       id='goal' 
                                                       placeholder='Ingénieur'
                                                       className=' w-full h-full focus:border-krono-700/95 focus:outline-0 bg-krono-750/30 border-[1.8px] border-krono-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                       required
                                                       value={infos.goal || ""}
                                                       onChange={(e) => {
                                                            setInfos({...infos, ["goal"]:e.target.value});
                                                            e.currentTarget.classList.remove("border-krono-400/65");
                                                            e.currentTarget.classList.add("border-krono-700/60");

                                                       }} 
                                                       onBlur={(e) => {
                                                            if (!infos.goal) {
                                                                 toast.error("Veuillez remplir le champs Objectif !");
                                                                 e.currentTarget.classList.add("border-krono-400/65");
                                                                 e.currentTarget.classList.remove("border-krono-700/60");
                                                            }
                                                       }}
                                                       // onFocus={()=>{resetBorder(proTitleRef)}}
                                                       disabled={loading}
                                                       style={
                                                            loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                       } 
                                                  />
                                             </label>
                                        </div>

                                        <div className='mdcol-end-2 shrink-0 w-full flex flex-row justify-end items-center gap-3 text-[14px]'>
                                             <button type="button" className='bg-amber-500/20 hover:bg-amber-500/35 border-[1.3px] border-transparent hover:border-amber-500/75 text-amber-400/75 hover:text-amber-400/95 font-semibold p-1.5 rounded-xl cursor-pointer button '
                                                  onClick={()=>{
                                                       handleSettingsClose();
                                                  }}
                                                  disabled={loading}
                                             >
                                                  <RefreshCcw size={18} strokeWidth={1.5} className=' ' />
                                             </button>

                                             <button type="submit" 
                                                  className=" w[65%] flex gap-2 bg-green-500/25 hover:bg-green-500/35 border-[1.3px] border-transparent hover:border-green-500/75 text-white font-semibold p-1.5 rounded-xl cursor-pointer button "
                                                  disabled={loading}
                                             >
                                                  <Save size={18} strokeWidth={1.5} /> Enregistrer
                                             </button>
                                        </div> 
                                   </form>
                                   
                                   <div className=" relative w-full flex flex-col justify-start items-center gap-4 p-3 bg-linear-to-tr from-krono-700/45 from-35% to-krono-400/30 text-[14px] overflow-hidden rounded-2xl isolate "  >
                                        <div className=" text-[16px] textkrono-400/75 z-10 "  >
                                            🚨 Attention zone dangereuse 🚨
                                        </div>
                                        
                                        <div className=" flex flex-row justify-center items-center gap-2 z-10 " >
                                             <div className=" text-[14px] font-medium" >Supprimer définitivement mon espace</div> 
                                             
                                             <Modal 
                                                  buttonClassName=""
                                                  buttonContent={
                                                       <button className=' rounded-lg p-1.5 text-red-400/75 bg-red-400/25 hover:bg-red-400/35 border-[1.3px] border-transparent hover:border-red-400/35 button cursor-pointer '>
                                                            <Trash size={18} strokeWidth={1.5} />
                                                       </button>
                                                  }
                                                  isOpen={openDeleteModal} 
                                                  setIsOpen={(isOpen) => {
                                                       setOpenDeleteModal(isOpen);
                                                  }}
                                             >
                                                  <div className=' isolate relative w-[40vw] h[75vh] min-[485px]:max-md:w-[70vw] max-[485px]:w-[90vw] flex flex-col justify-start items-center gap-3 p-4 bg-amber-400/7 bgkrono-950/6 backdrop-blur-sm text-gray-50/90 textkrono-10 border-[1.3px]border-amber-500/75 rounded-2xl overflow-auto snap-y snap-mandatory'
                                                       style={{scrollbarWidth: "none"}}
                                                  >
                                                       <div className=' text-[18px] text-center z-10 '>
                                                            <span className=' text-amber-400/75 ' > IDENTITÉ • {space.name} </span><br />
                                                            Supprimer une identité est une action irréversible. <br />
                                                            Toutes les données associées à cette identité seront définitivement perdues. <br />
                                                            <br />Êtes-vous sûr de vouloir continuer ?
                                                       </div>
                              
                                                       <div className=' w-full flex flex-row justify-center items-center gap-6 z-10 ' >
                                                            <button type='button' className='bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-10/90 text-red-400/60 font-semibold p-2 rounded-xl cursor-pointer button '
                                                                 onClick={()=>{
                                                                      deleteSpace(space.id);
                                                                      // setOpenDeleteModal(false);
                                                                      router.push("/dashboard");
                                                                 }}
                                                            >
                                                                 Oui, supprimer
                                                            </button>
                              
                                                            <button className='bg-amber-500/15 hover:bg-amber-500/25 border-[1.3px] border-transparent hover:border-amber-500/75 text-amber-400/75 hover:text-amber-400/95 font-semibold py-2 px-4 rounded-xl cursor-pointer button '
                                                                 onClick={()=>{
                                                                      setOpenDeleteModal(false);
                                                                 }}
                                                            >
                                                                 Non, annuler
                                                            </button>
                                                       </div>

                                                       <div className={` absolute top-38 left-15 w-20 h-20 rounded-full blur-[15px] opacity0 bg-radial from-gray-200/25 to-transparent z-0 `} />
                                                       <div className={` absolute -bottom-8 -right-8 w-45 h-35 rounded-full blur-[20px] opacity0 bg-radial from-krono-400/25 to-transparent z-0 `} />
                                                  </div>                            
                                             </Modal>
                                        </div>

                                        <div className={` absolute -bottom-12 -left-12 w-20 h-20 rounded-full blur-[15px] opacity0 bg-radial from-gray-200/25 to-transparent z-0 `} />
                                        {/* <div className={` absolute -bottom-8 -right-8 w-45 h-35 rounded-full blur-[20px] opacity0 bg-radial from-krono-400/25 to-transparent z-0 `} /> */}
                                   </div>
                              </div>
                         )}
                    </div> 
               </DotsBackground>            
          </div>
     )
}

export default page
