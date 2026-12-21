"use client";
import React from 'react'
import { useAuth } from '@/hooks/useAuth';
import Image from "next/image";
import { Activity, ArrowDownToLine, ArrowRight, ArrowUpRight, Award, Briefcase, BriefcaseBusiness, Calculator, Calendar, ChartPie, Check, CheckCircle, ChevronLeft, ChevronRight, Cog, Drama, Eye, Feather, Files, FileText, FileUp, Flag, Folder, FolderOpen, GalleryHorizontal, Goal, HatGlasses, ImageIcon, ImagePlus, LayoutPanelTop, Loader2, Lock, LockOpen, Mouse, MousePointer, Pencil, PencilLine, Percent, Plus, Reply, Rocket, Share2, Sparkle, Speech, SportShoe, Stars, Tag, TimerReset, Toolbox, Trash, User2, Wrench, X, XOctagon, Zap } from 'lucide-react';
import Charts from '../components/Dashboard/Charts';
import { toast } from 'react-toastify';
import { getProjectsById } from '@/utils/projects';
import Modal from '../components/Modal';
import ListePuces from '../components/ListePuces';
import Circle from '../components/Circle';
import SideBar from '../components/SideBar';
import MouseHalo from '../components/MouseHalo';
import { createSpaceByUserId, getSpacesById, updateSpaceById } from '@/utils/spaces';
import { getMainResumes, getPortfolio } from '@/utils/docs';
import NetworkGrow from '../components/NetworkGrow';
import Select from '../components/Select';
import { Filling } from '../components/Filling';
import { createProfilById, ProfilData } from '@/utils/profil';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ResumeIcon } from '../components/ResumeIcon';
import PortfolioIcon from '../components/PortfolioIcon';
import { formatDate } from '@/hooks/formatDate';
import { getApplications } from '@/utils/applications';
import { FloatingParticles } from '../components/FloatingParticles';

interface MetaData {
     title: "",
     description: "",
     image: "",
     link: "",
     skills: string[],
     period: string,
     gallery: string[],
     participants: string[],
     docsSup: string[],
}

const page = () => {
     const router = useRouter();
     const { user, isAuthenticated, isLoading, role } = useAuth();
     const [loading, setLoading] = React.useState<boolean>(false);
     const [openModals, setOpenModals] = React.useState<{[key: string]: boolean}>({});
     
     const goalRef = React.useRef<HTMLDivElement>(null);
     const [section, setSection] = React.useState<"goal" | "identity" | "positionnement" | "sum">("goal");
     const [other, setOther] = React.useState<boolean>(false);
     const [newSpace, setNewSpace]= React.useState<{name:string, goal:string, title:string, level:"junior" | "intermediate" | "senior" | "expert" | null, occupation:string, domains:string[]}>({name:"", goal:"", title:"", occupation:"", domains:[], level:null});
     const [currentDomain, setCurrentDomain]= React.useState<string>("");

     const [suggestions, setSuggestions] = React.useState<string[]>([]);

     const [portfolios, setPortfolios] = React.useState<Record<string, any>[]>([]);
     const getPortfolios = async (ids: string[]) =>{
          const resp = await Promise.all(ids.map(id => getPortfolio(id) ));
          setPortfolios(resp.map(r => r.data ? r.data : {}));
     };

     const [mainCvs, setMainCVs] = React.useState<Record<string, any>[]>([]);
     const getMainCVs = async (ids: string[]) =>{
          const resp = await Promise.all(ids.map(id => getMainResumes(id)));
          setMainCVs(resp.map(r => r.data ? r.data : {}));
     };

     const [applications, setApplications] = React.useState<Record<string, any>[]>([]);
     const getApps = async () => {
          const resp = await getApplications();
          setApplications(resp.data);
          return resp.data
     };

     const [spaces, setSpaces] = React.useState<Record<string,any>[]>([{}]);
     const getSpaces = async () =>{
          const resp = await getSpacesById();
          setSpaces(Array.isArray(resp.data) ? resp.data : [resp.data]);
          return Array.isArray(resp.data) ? resp.data : [resp.data]
     };

     const [lastOpeningSpaces, setLastOpeningSpaces] = React.useState<Record<string, any>[]>([]);

     const [activities, setActivities] = React.useState<Record<string, any>[]>([]);

     const createProfil = async (id:string, title:string, level:"junior" | "intermediate" | "senior" | "expert" | null) => {
          try {
               const profilData:ProfilData = {
                    is_main: true,
                    first_name: "",
                    last_name: "",
                    headline: title || "",
                    level: level || undefined,
                    bio: "",
                    email: undefined,
                    phone: undefined,
                    website: undefined,
                    avatarId: undefined,
                    social_links: {
                         linkedin: "",
                         github: "",
                         twitter: "",
                    },
                    availability: undefined
               };

               const resp = await createProfilById(id, profilData);
               return resp
          } catch (error) {
               console.error("Erreur profil:", error)
               throw error;
          }
     };
     
     const createSpace = async ({name, goal, title, level, occupation, domains}:{name:string, goal:string, title:string, level:"junior" | "intermediate" | "senior" | "expert" | null, occupation:string, domains:string[]}) =>{
     const spaceLoading = toast.loading("Veuillez patientez...");
     
     if (!name || !goal || !title || !occupation || !domains.length) {
          setSection("goal");
          toast.update(spaceLoading, {
          render:"Veuillez remplir tous les champs obligatoires.",
          type:"error",
          isLoading:false,
          autoClose: 3000,
          closeButton:true
          })
          return;
     }

     if (!domains.length) {
          toast.error("Veuillez ajouter un domaine !");
          setSection("positionnement")
     }

     try {
          const resp = await createSpaceByUserId({name, goal, occupation, domains});
          const respP = await createProfil(resp.data, title, level);
          await updateSpaceById(resp.data, {name:name, goal:goal, occupation:occupation, domains:domains, profil_id:respP.data})
          
          getSpaces();
          toast.update(spaceLoading, {
          render:"Nouvel espace crée avec succès!",
          type:"success",
          isLoading:false,
          autoClose: 3000,
          closeButton:true
          });
          
          router.push(`/spaces/${resp.data}`);

     } catch (error) {
          console.error("Erreur création espace:", error);
          toast.update(spaceLoading, {
          render:"Erreur lors de la création de l'espace.",
          type:"error",
          isLoading:false,
          autoClose: 3000,
          closeButton:true
          })
     }
     };

     const handleClose = () => {
          setCurrentDomain("");
          setOther(false);
          setNewSpace({name:"", goal:"", title:"", occupation:"", domains:[], level:null});
          setSection("goal"); 
          setOpenModals(prev=>Object.keys(prev).reduce((acc, key) => ({ ...acc, [`${key}`]:false }), {}));
     };
     

     React.useEffect(() => {
          if (!user?.id) return;

          const load_data = async () => {
               setLoading(true);

               const spacesData = await getSpaces();

               const [cvData, portfolioData, applicationsData] = await Promise.all([          
               getMainCVs(spacesData.map(s => s.resume_id && s.resume_id).filter((v): v is string => !!v)),
               getPortfolios(spacesData.map(s => s.portfolio_id && s.portfolio_id).filter((v): v is string => !!v)),
               getApps(),
               ]);

               setLoading(false);
          };
          
          load_data();
     },[user?.id]);

     // Mettre à jour les activités quand les données changent
     React.useEffect(() => {
          const sps: Record<string, any>[] = spaces.map((s) => ({ ...s, type: "space" }));
          
          const allSeenSpaces = [
               ...(sps || [])
          ].sort((a, b) => new Date(b?.last_opening).getTime() - new Date(a?.last_opening).getTime());

          setLastOpeningSpaces(allSeenSpaces);
     },[spaces]);

     // Mettre à jour les activités quand les données changent
     React.useEffect(() => {
          const ptf: Record<string, any>[] = portfolios.map((p) => ({ ...p, type: "portfolio" }));
          const cvs: Record<string, any>[] = mainCvs.map((cv) => ({ ...cv, type: "cv" }));
          const sps: Record<string, any>[] = spaces.map((s) => ({ ...s, type: "space" }));
          const apps: Record<string, any>[] = applications.map((a) => ({ ...a, type: "application" }));

          const allActivities = [
               ...(ptf || []), 
               ...(cvs || []), 
               ...(sps || []),
               ...(apps || [])
          ].sort((a, b) => new Date(b?.updated_at).getTime() - new Date(a?.updated_at).getTime());

          setActivities(allActivities || []);
     },[portfolios, mainCvs, spaces, applications]);

     React.useEffect(()=>{
          if (goalRef.current && other) {
               const lastChild = goalRef.current.lastElementChild;
               lastChild?.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          
     }, [other]);

     return (
          <MouseHalo opacity={0.09} diameter={125} >
               <div className='theme_1 relative w-full flex flex-row items-stretch bgkrono-1000 min-hscreen' >
                    <div className="absolute inset-0 h-full w-full bg-[linear-gradient(to_right,#55627034_1px,transparent_0.8px),linear-gradient(to_bottom,#55627034_1px,transparent_0.8px)] bg-size-[56px_56px] mask[radial-gradient(ellipse_50%_90%_at_50%_50%,#000_88%,transparent_100%)] -z-50"/>
               
                    {/* Sidebar */}
                    <SideBar 
                         currentSection={"dashboard"} 
                         ContainerClassName=" z-20"
                         SBclassName='' 
                    />
                    {/* <FloatingParticles /> */}
               
                    {/* Content */}
                    {loading 
                    ? (
                         <div className=' h-screen w-full fixed top-0 right-0 flex justify-center items-center bg-krono-navy-1000/50 backdrop-blur-[1px] z30 ' >
                              <Loader2 size={46} strokeWidth={2} className=' text-krono-amber-400/90 animate-spin transition-all duration-300 ease ' />
                         </div>
                    )

                    :(
                         <div className=' w-full h-screen flex flex-col justify-start items-start gap-8 p-6 max-[960px]:p-2 max-[960px]:pt-7 text-krono-gray-200 font-dm_sans overflow-auto scroll-auto '>   
                         {/* <div className="absolute inset-0 h-full w-full bg-[linear-gradient(to_right,#55627034_1px,transparent_1px),linear-gradient(to_bottom,#55627034_1.3px,transparent_1.3px)] bg-size-[56px_56px] mask-[radial-gradient(ellipse_50%_90%_at_50%_50%,#000_88%,transparent_100%)] -z-50"/> */}
                         
                              <div className=' shrink-0 w-full flex flex-col justify-center max-[485px]:items-center items-start gap-3 relative my-3'>
                                   <div className=' w-full flex flex-row max-[485px]:flex-col justify-between items-center gap-3 text-3xl font-bricolage_grotesque '>
                                        <div className=' flex flex-row justify-start items-center gap-[0.3em] text-3xl ' >
                                             {user?.name ? `Salut ${user?.name}` : ""}
                                             {user?.name && (
                                                  <Image
                                                       src="/assets/hover-pinch-0.gif"
                                                       width={40}
                                                       height={40}
                                                       loading='eager'
                                                       alt='hand icon animated'
                                                       className=''
                                                  />
                                             )}
                                        </div>

                                        <div className=''>
                                             <Modal
                                                  buttonClassName=''
                                                  buttonContent ={
                                                       <button 
                                                            className='slide-left flex flex-row justify-start items-center gap-[0.3em] text-center text-[16px] font-medium text-krono-emerald-500/70 hover:text-krono-emerald-500/80 bg-krono-emerald-500/20 hover:bg-krono-emerald-500/25 rounded-lg border border-transparent hover:border-krono-emerald-500/85 py-1.75 px-2.25 cursor-pointer button transition-all duration-300 ease '
                                                            onClick={()=>{
                                                            }}
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       >
                                                            Créer une nouvelle identité
                                                       </button>
                                                  }
                                                  modalBackgroundActions={handleClose}
                                                  isOpen={openModals["create_new_space"] || false}
                                                  setIsOpen={(isOpen) => {
                                                       setOpenModals(prev => ({...prev, [`create_new_space`]: isOpen}));
                                                  }}
                                             >
                                                  <div className=' w-[60vw] h-[80vh] max-md:w-[90vw] maxmdh-[88vh] flex flex-col justify-start items-center gap-3 p-3 bg-krono-navy-1000/10 backdrop-blur-sm text-krono-gray-200 border-[1.5px] border-krono-navy-700/90 rounded-2xl overflowauto snapy snapmandatory'
                                                       style={{scrollbarWidth: "none"}}
                                                  >
                                                       <div className=' w-full flex justify-between items-center gap-4 text-center text-[16px] font-medium '>
                                                            {/* Bouton précédent */}
                                                            <button
                                                                 type="button"
                                                                 onClick={(e)=>{
                                                                      e.preventDefault();
                                                                      setSection(prev=> prev === "sum" ? "positionnement" : prev === "positionnement" ? "identity" : prev === "identity" ? "goal" :"goal");
                                                                 }}
                                                                 className={`w-10 flex justify-center items-center active:-translate-x-1.5 bg-krono-navy-700/90 p-1.5 rounded-lg z-10 transition-all duration-300 ease cursor-pointer `}
                                                                 disabled={loading || section == "goal"}
                                                                 style={
                                                                      loading || section == "goal" ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            >
                                                                 <ChevronLeft size={26} strokeWidth={2.5} />
                                                            </button>
                                                            
                                                            <div className=' w-full flex flex-col justify-start items-center gap-1.5 ' >
                                                                 <div className=' w-full text-center text-[16px] text-krono-amber-400 font-medium uppercase ' >{section === "goal" ? "1/4" : section === "identity" ? "2/4" : section === "positionnement" ? "3/4" : section === "sum" ? "4/4" : ""}</div>
                                                                 
                                                                 {/* Progress Bar */}
                                                                 <div className=' w-full h-1.5 rounded-lg bg-krono-navy-700 ' >                                                                 
                                                                      <div className={` h-full rounded-lg bg-amber-400/85 transition-all duration-300 ease ${section === "goal" ? " w-[25%] " : section === "identity" ? " w-[50%] " : section === "positionnement" ? " w-[75%] " : section === "sum" ? " w-full " : "" } `} />
                                                                 </div> 
                                                            </div>                                                            

                                                            {/* Bouton suivant */}
                                                            <button
                                                                 type="button"
                                                                 onClick={(e)=>{
                                                                      e.preventDefault();
                                                                      setSection(prev=> prev === "goal" ? "identity" : prev === "identity" ? "positionnement" : prev === "positionnement" ? "sum" :"sum");
                                                                 }}
                                                                 className={` w-10 flex justify-center items-center active:translate-x-1.5 z-10 text-krono-navy-800 bg-krono-amber-400/90 p-1.5 rounded-lg transition-all duration-300 ease cursor-pointer `}
                                                                 disabled={loading || section == "sum"}
                                                                 style={
                                                                      loading || section == "sum" ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            >
                                                                 <ChevronRight size={26} strokeWidth={2.5} />
                                                            </button>  
                                                       </div>

                                                       <form
                                                            onSubmit={(e)=>{
                                                                 e.preventDefault();
                                                                 createSpace(newSpace);
                                                            }}
                                                            onKeyDown={(e) => {
                                                                 if (e.key === "Enter") {
                                                                      e.preventDefault();
                                                                 }
                                                            }}
                                                            className='relative w-full h-full flex flex-col gap-4 p-1.5 overflow-auto scroll-auto snap-y snap-mandatory '
                                                            // style={{scrollbarWidth: "none"}}
                                                       >
                                                            {section === "goal" && (
                                                                 <div ref={goalRef} className=' w3/4 flex flex-col justify-start items-center gap-4 ' >
                                                                      <div className=' w-full' >
                                                                           <div className=' flex items-center gap-2 text-[18px] font-medium text-start ' >
                                                                                <Goal size={20} strokeWidth={2} className=' text-krono-amber-400/90' /> Quel objectif visez-vous en créant cette identité?        
                                                                           </div>

                                                                           <div className=' text-[14px] text-start text-krono-gray-500 ' >
                                                                                Nous construirons une identité professionnelle adaptée à ce que vous voulez accomplir.
                                                                           </div>
                                                                      </div>

                                                                      <div className={` w-full flex justify-between items-center gap-2 p-1.5 border-[1.3px] rounded-xl backdrop-blur-xs cursor-pointer ${newSpace.goal === "Décrocher un emploi" ? " border-transparent bg-krono-amber-400/30" : " border-krono-navy-700/90 bg-krono-navy-700/60"}`} 
                                                                           onClick={()=>{
                                                                                setNewSpace(prev=>({...prev, goal:"Décrocher un emploi"}));
                                                                                setOther(false)
                                                                           }}
                                                                      >
                                                                           <div className=' w-full flex justify-start items-center gap-3 text-[14px] ' >
                                                                                <div className={` flex justify-center items-center rounded-full p-2.5 backdrop-blur-xs ${newSpace.goal === "Décrocher un emploi" ? " text-krono-amber-400/90" : ""}`} >
                                                                                     <Briefcase size={20} strokeWidth={1.5} />
                                                                                </div>

                                                                                <div className='  ' >
                                                                                     <div>Décrocher un emploi</div>

                                                                                     <div className=' text-krono-gray-500 ' >
                                                                                          Optimiser mon profil pour une candidature ou une recherche d'opportunité
                                                                                     </div>
                                                                                </div>                                                                                                                                                                
                                                                           </div>
                                                                                
                                                                           <div className={` flex justify-center items-center rounded-full p-1 backdrop-blur-xs border-[1.3px] ${newSpace.goal === "Décrocher un emploi" ? "bg-krono-amber-400/65 text-krono-navy-800/90 border-transparent" : " w-6 h-6 border-krono-navy-700/90"}`} >
                                                                                {newSpace.goal === "Décrocher un emploi" && (
                                                                                     <Check size={18} strokeWidth={2} />   
                                                                                )}
                                                                           </div>
                                                                      </div>

                                                                      <div className={` w-full flex justify-between items-center p-1.5 border-[1.3px] rounded-xl backdrop-blur-xs cursor-pointer ${newSpace.goal === "Partager mon travail" ? " border-transparent bg-krono-amber-400/30" : " border-krono-navy-700/90 bg-krono-navy-700/60"}`} 
                                                                           onClick={()=>{
                                                                                setNewSpace(prev=>({...prev, goal:"Partager mon travail"}));
                                                                                setOther(false)
                                                                           }}
                                                                      >
                                                                           <div className=' w-full flex justify-start items-center gap-3 text-[14px] ' >
                                                                                <div className={` flex justify-center items-center rounded-full p-2.5 backdrop-blur-xs ${newSpace.goal === "Partager mon travail" ? " text-krono-amber-400/90" : ""}`} >
                                                                                     <Share2 size={20} strokeWidth={1.5} />
                                                                                </div>

                                                                                <div className='  ' >
                                                                                     <div>Partager mon travail</div>
                                                                                     <div className=' text-krono-gray-500 ' >                                                                                          
                                                                                          Exposer mes projets, réalisations et compétences au public
                                                                                     </div>
                                                                                </div>                                                                                                                      
                                                                           </div>
                                                                           
                                                                           <div className={` flex justify-center items-center rounded-full p-1 backdrop-blur-xs border-[1.3px] ${newSpace.goal === "Partager mon travail" ? "bg-krono-amber-400/65 text-krono-navy-800/90 border-transparent" : " w-6 h-6 border-krono-navy-700/90"}`} >
                                                                                {newSpace.goal === "Partager mon travail" && (
                                                                                     <Check size={18} strokeWidth={2} />   
                                                                                )}
                                                                           </div>
                                                                      </div>
                                                                      
                                                                      <div className={` w-full flex justify-between items-center p-1.5 border-[1.3px] rounded-xl backdrop-blur-xs cursor-pointer ${newSpace.goal === "Développer mon activité" ? " border-transparent bg-krono-amber-400/30" : " border-krono-navy-700/90 bg-krono-navy-700/60"}`} 
                                                                           onClick={()=>{
                                                                                setNewSpace(prev=>({...prev, goal:"Développer mon activité"}));
                                                                                setOther(false)
                                                                           }}
                                                                      >
                                                                           <div className=' w-full flex justify-start items-center gap-3 text-[14px] ' >
                                                                                <div className={` flex justify-center items-center rounded-full p-2.5 backdrop-blur-xs ${newSpace.goal === "Développer mon activité" ? " text-krono-amber-400/90" : ""}`} >
                                                                                     <Rocket size={20} strokeWidth={1.5} />
                                                                                </div>
                                                                                <div className='  ' >
                                                                                     <div>Développer mon activité</div>
                                                                                     <div className=' text-krono-gray-500 ' >
                                                                                          Attirer des clients, missions, collaborations ou opportunités freelance
                                                                                     </div>
                                                                                </div>                                                                                                                                                                
                                                                           </div>
                                                                           
                                                                           <div className={` flex justify-center items-center rounded-full p-1 backdrop-blur-xs border-[1.3px] ${newSpace.goal === "Développer mon activité" ? "bg-krono-amber-400/65 text-krono-navy-800/90 border-transparent" : " w-6 h-6 border-krono-navy-700/90"}`} >
                                                                                {newSpace.goal === "Développer mon activité" && (
                                                                                     <Check size={18} strokeWidth={2} />   
                                                                                )}
                                                                           </div>
                                                                      </div>                                                                      
                                                                      
                                                                      <div className={` w-full flex justify-between items-center p-1.5 border-[1.3px] rounded-xl backdrop-blur-xs cursor-pointer ${newSpace.goal === "Développer mon réseau" ? " border-transparent bg-krono-amber-400/30" : " border-krono-navy-700/90 bg-krono-navy-700/60"}`} 
                                                                           onClick={()=>{
                                                                                setNewSpace(prev=>({...prev, goal:"Développer mon réseau"}));
                                                                                setOther(false)
                                                                           }}
                                                                      >
                                                                           <div className=' flex justify-between items-center gap-4 text-[14px] ' >
                                                                                <div className={` flex justify-start items-center rounded-full p-2.5 backdrop-blur-xs ${newSpace.goal === "Développer mon réseau" ? " text-krono-amber-400/90" : ""}`} >
                                                                                     <NetworkGrow size={18} strokeWidth={2} className="" />                                                                                     
                                                                                </div>

                                                                                <div className='  ' >
                                                                                     <div>Développer mon réseau</div>
                                                                                     <div className=' text-krono-gray-500 ' >
                                                                                          Me présenter, rencontrer des professionnels et créer de nouvelles opportunités
                                                                                     </div>
                                                                                </div>                                                                                                                  
                                                                           </div>
                                                                           
                                                                           <div className={` w4 h4 flex justify-center items-center rounded-full p-1 backdrop-blur-xs border-[1.3px] ${newSpace.goal === "Développer mon réseau" ? "bg-krono-amber-400/65 text-krono-navy-800/90 border-transparent" : " w-6 h-6 border-krono-navy-700/90"}`} >
                                                                                {newSpace.goal === "Développer mon réseau" && (
                                                                                     <Check size={18} strokeWidth={2} />   
                                                                                )}
                                                                           </div>
                                                                      </div>
                                                                      
                                                                      <div className={` w-full flex justify-between items-center p-1.5 border-[1.3px] rounded-xl backdrop-blur-xs cursor-pointer ${other ? " border-transparent bg-krono-amber-400/30" : " border-krono-navy-700/90 bg-krono-navy-700/60"}`} 
                                                                           onClick={()=>{
                                                                                setOther(true);
                                                                                setNewSpace(prev=>({...prev, goal:""}))
                                                                           }}
                                                                      >
                                                                           <div className=' flex justify-between items-center gap-4 text-[14px] ' >
                                                                                <div className={` flex justify-start items-center rounded-full p-2.5 backdrop-blur-xs ${other ? " text-krono-amber-400/90" : ""}`} >
                                                                                     <LayoutPanelTop size={18} strokeWidth={2} className="" />                                                                                     
                                                                                </div>
                                                                                <div className='  ' >
                                                                                     Autre
                                                                                </div>                                                                                                                                                                
                                                                           </div>
                                                                                
                                                                           <div className={` w4 h4 flex justify-center items-center rounded-full p-1 backdrop-blur-xs border-[1.3px] ${other ? "bg-krono-amber-400/65 text-krono-navy-800/90 border-transparent" : " w-6 h-6 border-krono-navy-700/90"}`} >
                                                                                {other && (
                                                                                     <Check size={18} strokeWidth={2} />   
                                                                                )}
                                                                           </div>
                                                                      </div>

                                                                      {other && (
                                                                           <label htmlFor='spaceGoal' 
                                                                                className=' w-3/4 max-md:w-full slide-bottom md:col-span-2 md:col-start-1 font-medium -mt-3.5'
                                                                           >
                                                                                <div className=' pl-1 mb-0.5 text-[13px] uppercase '>Entrer votre objectif</div>
                                                                                
                                                                                <textarea 
                                                                                     id='spaceGoal' 
                                                                                     placeholder="Décrivez l'objectif visé par cette identité"
                                                                                     className=' w-full text-[15px] focus:border-krono-amber-400/70 focus:outline-0 border-[1.5px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                     // rows={5} 
                                                                                     value={newSpace.goal}
                                                                                     onChange={(e) => {
                                                                                          setNewSpace(prev=>({...prev, ["goal"]:e.target.value}));
                                                                                     }}
                                                                                     disabled={loading}
                                                                                     style={
                                                                                          loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                     }
                                                                                />
                                                                           </label> 
                                                                      )}
                                                                 </div>
                                                            )}

                                                            {section === "identity" && (
                                                                 <div className=' w-full flex flex-col justify-start items-start gap-4 '>
                                                                      <div className='w-full' >
                                                                           <div className=' flex items-center gap-2 text-[18px] font-medium text-start ' >
                                                                                <User2 size={20} strokeWidth={2} className=' text-cyan-500' /> Comment souhaitez-vous vous présenter ?        
                                                                           </div>
                                                                           
                                                                           <div className=' text-[14px] text-start text-krono-gray-500 ' >
                                                                                Ce nom sera utilisé pour identifier votre espace.
                                                                           </div>                                                                  
                                                                      </div>
                                                                      
                                                                      <label htmlFor='spaceName' 
                                                                           className=' w-full bg-krono-navy-700/40 p-2 rounded-xl font-medium'
                                                                      >
                                                                           <div className=' flex pl-1 mb-0.5 text-[14px] '><span>Nom de votre identité</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                           <input 
                                                                                type='text' 
                                                                                id='spaceName' 
                                                                                placeholder='Nommer cette identité, ex:Ingnieur Data...'
                                                                                required
                                                                                className=' w-full text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                value={newSpace.name}
                                                                                onChange={(e) => {
                                                                                     setNewSpace(prev=>({...prev, ["name"]: e.target.value}));
                                                                                }}
                                                                                disabled={loading}
                                                                                style={
                                                                                     loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                }
                                                                           />
                                                                      </label>  
                                                                 </div>
                                                            )}

                                                            {section === "positionnement" && (
                                                                 <div className=' w-full flex flex-col justify-start items-start gap-4 '>
                                                                      <div className='w-full'>
                                                                           <div className=' text-[18px] font-medium text-start ' >
                                                                                Parlez-nous un peu de cette identité        
                                                                           </div>
                                                                                
                                                                           <div className=' text-[14px] text-start text-krono-gray-500 ' >
                                                                                Cela permettra à Krōno de personnaliser vos recommandations.
                                                                           </div>  
                                                                      </div>

                                                                      <label htmlFor='title' 
                                                                           className='w-full flex flex-col gap-4 bg-krono-navy-700/40 border-[1.3px] border-krono-navy-700/95 rounded-xl p-2 '
                                                                      >
                                                                           <div className=' flex pl-1 text-[13px] uppercase '><span>Titre</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                           
                                                                           <div className=' w-full flex flex-col justify-start items-center gap-2.5 text-[14px] ' >
                                                                                <div className=' w-full text-start text-krono-gray-500/90 ' >
                                                                                     Un de ces titre pourrait vous mettre sur la bonne piste
                                                                                </div>

                                                                                <div className='w-full flex flex-wrap gap-3.5 ' >
                                                                                     {["Ingénieur logiciel", "Chercheur en", "Artiste", "Développeur web", "Rédacteur web"].map((t, idx)=>(
                                                                                     <div key={`${t}_${idx}`} 
                                                                                          className=" font-medium bg-krono-navy-700/62 border-[1.3px] border-krono-navy-700 rounded-full px-2 py-1 cursor-pointer button "
                                                                                          onClick={()=>{
                                                                                          setNewSpace(prev=>({...prev, title:t}))
                                                                                          }}
                                                                                     >
                                                                                          <div>{t}</div>                                                                                                                                                                                    
                                                                                     </div>
                                                                                     ))}
                                                                                </div>
                                                                           </div>
                                                                                
                                                                           <input 
                                                                                type='text' 
                                                                                id='title' 
                                                                                placeholder='Ingénieur / Chercheur / Artiste / Dev'
                                                                                className=' w-full text-[15px] bg-krono-navy-800/20 font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                required
                                                                                value={newSpace.title}
                                                                                onChange={(e) => {
                                                                                     setNewSpace(prev=>({...prev, ["title"]:e.target.value}));
                                                                                }} 
                                                                                onBlur={() => {
                                                                                     if (!newSpace.title) {
                                                                                     toast.error("Veuillez remplir le champs Titre !");
                                                                                     // setErrorBorder(docTitleRef);
                                                                                     }
                                                                                }}
                                                                                disabled={loading}
                                                                                style={
                                                                                     loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                }
                                                                           />
                                                                      </label>

                                                                      <label htmlFor='level' 
                                                                           className='w-full flex flex-col gap-4 bg-krono-navy-700/40 border-[1.3px] border-krono-navy-700/95 rounded-xl p-2 '
                                                                      >
                                                                           <div className=' flex pl-1 text-[13px] uppercase '><span>Niveau</span></div>
                                                                           <div className=' w-full text-start text-krono-gray-500/90 ' >
                                                                                Dans ce domaine, quel serait votre niveau ?
                                                                           </div>

                                                                           <Select 
                                                                                values={['Junior', "Intermédiaire", 'Senior', 'Expert']}
                                                                                value={newSpace.level ? `${newSpace.level.includes("junior") ? "Junior" : newSpace.level.includes("intermediate") ? "Intermédiaire" : newSpace.level.includes("senior") ? "Senior" : "Expert"}` : "Sélectionner un niveau"}
                                                                                onSelect={(selected)=>{
                                                                                     const newLevel = selected.includes("Junior") ? "junior" : selected.includes("Intermédiaire") ? "intermediate" : selected.includes("Senior") ? "senior" : "expert";
                                                                                     setNewSpace(prev => ({...prev, level:newLevel}));
                                                                                }}
                                                                                dropdownClassName={"w-full flex flex-row justify-center items-center "}
                                                                                triggerClassName={" w-full flex flex-row justify-between items-center gap-2 text-[14px] bg-krono-navy-800/15 border-[1.5px] border-krono-navy-700/90 p-1.5 rounded-lg cursor-pointer transition duration-300 ease"}
                                                                                ulClassName={"slide-top h-[9rem] bottom-full w-full flex flex-col gap-1 bg-krono-navy-700/95 rounded-lg shadow-black/35 shadow-[0_5px_12px_-1px] shadowlg p-1 overflow-y-auto scroll-auto scrollbar-thin scrollbar-thumb-krono-gray-500/50 scrollbar-track-krono-navy-700/50 "}
                                                                                liClassName={" w-full justify-between bg-krono-navy-800/30 p-1.5 text-[12px] border-[1.3px] border-transparent hover:border-krono-gray-200/30 rounded-lg transition duration-300 esae "}
                                                                                liSelectedClassName={" w-full justify-between bg-krono-navy-800/50 p-1.5 text-[13px] rounded-lg transition duration-300 esae "}
                                                                           />
                                                                      </label>

                                                                      <label htmlFor='occupation' 
                                                                           className='w-full flex flex-col gap-4 bg-krono-navy-700/40 border-[1.3px] border-krono-navy-700/95 rounded-xl p-2 '
                                                                      >
                                                                           <div className=' flex pl-1 text-[13px] uppercase '><span>Occupation/Job</span></div>
                                                                           
                                                                           <div className=' text-start text-[14px] text-krono-gray-500/90 ' >
                                                                                En une phrase, que faites-vous ?
                                                                           </div>
                                                                           
                                                                           <input 
                                                                                type='occupation' 
                                                                                id='title' 
                                                                                placeholder='Je dev un produit saas scalable | Je même une thèse sur... | Je suis érudiant'
                                                                                className=' w-full text-[15px] bg-krono-navy-800/20 font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                required
                                                                                value={newSpace.occupation}
                                                                                onChange={(e) => {
                                                                                     setNewSpace(prev=>({...prev, ["occupation"]:e.target.value}));
                                                                                }} 
                                                                                disabled={loading}
                                                                                style={
                                                                                     loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                }
                                                                           />
                                                                      </label>

                                                                      <label htmlFor='domains' 
                                                                           className='w-full flex flex-col gap-4 bg-krono-navy-700/40 border-[1.3px] border-krono-navy-700/95 rounded-xl p-2 '
                                                                           
                                                                      >
                                                                           <div className=' flex pl-1 text-[13px] uppercase '><span>Domaine(s)</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                      
                                                                           <div className=' w-full flex flex-col justify-start items-center gap-2.5 text-[14px] ' >
                                                                           <div className=' w-full text-start text-krono-gray-500/90 ' >
                                                                                Un de ces tag pourrait vous inspirer
                                                                           </div>

                                                                           <div className='w-full flex flex-wrap gap-3.5 ' >
                                                                                {newSpace.domains && newSpace.domains.map((d, idx)=>(
                                                                                     <div key={`${d}_${idx}`} 
                                                                                          className=" flex flex-row justify-center items-center gap-1.5 font-medium bg-krono-navy-700/62 border-[1.3px] border-krono-navy-700 rounded-full px-2 py-1 "
                                                                                     >
                                                                                          <div>{d}</div>                                                                                                                                                                                    
                                                                                     
                                                                                          <button 
                                                                                               type="button"
                                                                                               className=' text-red-400/65 bg-none hover:text-red-400/95 hover:shadow hover:shadow-red-500/75 hover:rotate-90 cursor-pointer button transition-all duration-400 ease '
                                                                                               onClick={()=>{
                                                                                                    setNewSpace(prev=> (Array.isArray(prev.domains) ? {...prev, domains:[...prev.domains.filter((c, i)=> i !== idx)]} : {...prev, domains: []}))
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
                                                                           </div>
                                                                           
                                                                           <div className=' w-full flex gap-3 ' >
                                                                                <input 
                                                                                     type='text' 
                                                                                     id='domains' 
                                                                                     placeholder='Saas / Optique / Fresque / Cloud'
                                                                                     className=' w-full text-[15px] bg-krono-navy-800/20 font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                     value={currentDomain}
                                                                                     onChange={(e) => {
                                                                                          setCurrentDomain(e.currentTarget.value)
                                                                                     }} 
                                                                                     onKeyDown={(e) => {
                                                                                          if (e.key !== "Enter") return;
                                                                                          if (currentDomain.trim() === "") return;

                                                                                          setNewSpace(prev=>({...prev, domains:[...prev.domains, currentDomain]}));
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

                                                                                          setNewSpace(prev=>({...prev, domains:[...prev.domains, currentDomain]}));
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
                                                                 </div>
                                                            )}

                                                            {section === "sum" && (
                                                                 <div className=' w-full h-full flex flex-col justify-between items-start gap-4 '>
                                                                      <div className=' w-full h-full flex flex-col justify-start items-start gap-4 '>
                                                                           <div className=' w-full text-[16px] text-center uppercase ' >Récap</div>
                                                                                     
                                                                           <div className=' w-full flex flex-col justify-start items-start gap-3 p-2 rounded-xl border-[1.3px] border-krono-navy-700/90 bg-krono-navy-700/50 font-bricolage_grotesque ' >
                                                                                {newSpace.name !== "" && (
                                                                                     <div className=' w-full flex gap-4 justify-start items-center' >
                                                                                          <div className={`w-3 h-3 flex justify-center items-center rounded-full bg-krono-emerald-500/80 isolate relative`}>
                                                                                               <span className={` absolutetop-1/2-translate-y-1/2left-1/2-translate-x-1/2 w-4 h-3 rounded-full transition-all duration-600 ease animate-ping z-10 bg-krono-emerald-500/80 `} />
                                                                                          </div>

                                                                                          Espace: {newSpace.name}
                                                                                     </div>
                                                                                )}

                                                                                {newSpace.title !== "" && (
                                                                                     <div className=' w-full flex items-center gap-2' >
                                                                                          <HatGlasses size={20} strokeWidth={2} className=' text-krono-amber-400/90' />
                                                                                          {newSpace.title}{newSpace.level && ` • ${newSpace.level}`}
                                                                                     </div>
                                                                                )}

                                                                                {newSpace.occupation !== "" && (
                                                                                     <div className=' w-full flex items-center gap-2' >
                                                                                          <Wrench size={20} strokeWidth={2} className=' text-krono-amber-400/90' />
                                                                                          {newSpace.occupation}
                                                                                     </div>
                                                                                )}

                                                                                {newSpace.goal !== "" && (
                                                                                     <div className=' w-full flex items-center gap-2' >
                                                                                          <Goal size={20} strokeWidth={2} className=' text-krono-amber-400/90' />
                                                                                          {newSpace.goal}
                                                                                     </div>
                                                                                )}

                                                                                {newSpace.domains.length > 0 && (
                                                                                     <div className=' w-full flex items-center gap-2' >
                                                                                          <Tag size={20} strokeWidth={2} className=' text-krono-amber-400/90' />
                                                                                          {newSpace.domains.map((d, idx)=>(
                                                                                               <div key={`recap_${d}_${idx}`} >{`${d} •`}</div>
                                                                                          ))}
                                                                                     </div>
                                                                                )} 
                                                                           </div>
                                                                      </div>

                                                                      <div className=' w-full flex flex-row justify-end items-center gap-4 text-[13px] '>
                                                                           <button type='button' className=' bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-gray-200/90 text-red-400/60 font-semibold py-2 px-4 rounded-xl cursor-pointer button ' 
                                                                                onClick={()=>{
                                                                                     handleClose();
                                                                                }}
                                                                                disabled={loading}
                                                                                style={
                                                                                     loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                }
                                                                           >Annuler</button>

                                                                           <button type="submit" 
                                                                                className=" w[65%] bg-green-500/15 hover:bg-green-500/20 border-[1.3px] border-transparent hover:border-green-500/75 text-white font-semibold py-2 px-4 rounded-xl cursor-pointer button "
                                                                                disabled={loading}
                                                                                style={
                                                                                     loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                }
                                                                           >Créer cet espace</button>
                                                                      </div>  
                                                                 </div>
                                                            )}
                                                       </form>
                                                  </div>
                                             </Modal>
                                        </div>
                                   </div>
                                   
                                   <div className=' w-full flex justify-center items-center font-bricolage_grotesque ' >
                                        <div className=" slide-top flex flex-row justify-center items-center gap-1.5 text-center text-[16px] hover:-rotate-2 rounded-2xl p-1 bg-yellow-400/25 border border-krono-amber-400/65 animate-bounce transition-all duration-300 ease ">
                                             <Zap size={22} strokeWidth={1.5} className=' text-transparent fill-amber-400' />
                                             <div>Voici ce qui se passe dans vos différentes identités professionnelles !</div>
                                             <Zap size={22} strokeWidth={1.5} className=" text-transparent fill-amber-400" />
                                        </div>
                                        {/* <div className=' w-full text-[14px] text-start max-md:text-center ' >
                                             ⚡Prêt à créer quelque chose d'exceptionnel aujourd'hui!
                                        </div> */}            
                                   </div>
                                   
                              </div>

                              <div className=' shrink-0 w-full grid grid-cols-2 max-[880px]:grid-cols-1 gap-4 p-4 min-[485px]:max-md:p-2 max-[485px]:p-1.5 justify-start items-start bg-krono-navy-800/83 border-[1.3px] border-krono-navy-700/90 rounded-2xl ' >
                                        
                                   <div className=' min-[880px]:col-span-2 w-full flex flex-col justify-center items-start gap-3 ' >                                   
                                        <div className=' w-full flex flex-row justify-between items-center gap-2.5 ' >
                                             <div className=' flex flex-row justify-center items-center gap-2 text-[16px] ' >
                                                  <div className=' p-2 rounded-lg bg-violet-400/25 text-violet-400/75 ' ><TimerReset size={20} strokeWidth={2} className=' ' /></div>
                                                  <div className=' font-medium ' >Reprenez là où vous en étiez!</div>
                                             </div>
                                        </div>
                                        
                                        <div className=' w-full flex flex-col justify-start items-center gap-3 p-2 border-[1.3px] border-dashed border-krono-navy-700/90 rounded-xl  ' >
                                             {!loading 
                                             ? lastOpeningSpaces.length > 0 && lastOpeningSpaces.slice(0, 1).map((act, i) => {
                                                  const cv = mainCvs.find(cv=> cv.id === act.resume_id);
                                                  const ptf = portfolios.find(p=> p.id === act.portfolio_id);
                                                  
                                                  return (
                                                       <div key={`${act.created_at}µ${act.id}_${i}`} 
                                                            className=' w-full grid grid-cols-2 max-md:grid-cols-1 gap-2.5 p-1.5 bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700/90 rounded-lg ' 
                                                       >
                                                            <div className='md:col-span-2 w-full flex flex-row max-md:flex-col justify-between items-center max-md:items-start gap-3 p-1.5 bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-lg ' >
                                                                 <div className=' flex flex-row justify-center items-center gap-2 text-[15px] ' >
                                                                      <div className=' p-2 bg-krono-emerald-500/25 text-krono-emerald-500/75 rounded-lg  '>
                                                                           <Drama size={22} strokeWidth={2} />
                                                                      </div>
                                                                      
                                                                      <div className=' font-medium ' >
                                                                           Espace • {act.name}
                                                                      </div>
                                                                 </div>
                                                                      
                                                                 <div className=' flex flex-row justify-between items-center gap-3 ' >                        
                                                                      <div className=' flex flex-row justify-center items-center gap-1.5 ' >
                                                                                <Eye size={16} strokeWidth={1.5} className=' text-slate-400' />
                                                                           <div className=' text-[13px] text-krono-white/60 ' >
                                                                                {formatDate(new Date(act?.updated_at), new Date(act?.last_opening), undefined, undefined, "Visité le : ")}
                                                                           </div>
                                                                      </div>

                                                                      <Link className=' flex flex-row justify-center items-center gap-1.5 p-1.5 text-[14px] font-medium hover:text-krono-navy-800/90 bg-slate-400/80 hover:bg-slate-400/90 backdrop-blur-[1px] rounded-lg cursor-pointer hover:-translate-y-1 transition-all duration-300 ease ' 
                                                                           href={`/spaces/${act.id}`}
                                                                      >
                                                                           <div className=' text-[15px]' >Continuer</div>
                                                                           <div><Reply size={18} strokeWidth={2} className=' rotate-y-180 ' /></div>
                                                                      </Link>
                                                                 </div>
                                                            </div>

                                                            <div className=' group/r_icon isolate relative w-full flex flex-col justify-start items-start gap-3 p-2 bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700/90 rounded-lg overflow-hidden ' >
                                                                 <div className='w-full flex justify-start items-center gap-2 text-start text[15px] z-10 '>
                                                                      <div className=' p-1.5 bg-amber-400/25 text-amber-400/75 rounded-lg  '><FileText size={20} strokeWidth={1.5}/></div>
                                                                      <div>CV Principal</div>
                                                                      <div className={`${cv ? cv.is_published ? " text-krono-emerald-500" : "text-krono-amber-400/80 line-through " : "text-red-400/70"}`} >
                                                                           {cv ? "publique" : "Aucun CV associé"}
                                                                      </div>
                                                                 </div>

                                                                 <div className='w-full gap-1.5 flex items-center justify-start text-start text-[14px] text-krono-gray-500/90 z-10 '>
                                                                      <Calendar size={14} strokeWidth={1.5} className=' text-slate-400' />
                                                                      <div className=' flex justify-start items-center ' >
                                                                           {cv && `Dernière modification: ${new Date(cv?.updated_at).toLocaleString().split(" ")[0].split(",")[0]}`}
                                                                      </div>
                                                                 </div>

                                                                 <div className=' w-full flex justify-between items-center gap-3 z-10 ' >
                                                                      <div className=' flex justify-center items-center gap-1.5 p-2 text-[14px] font-medium bg-krono-gray-200/15 max-[485px]:bg-krono-gray-200/35 backdrop-blur-[1px] rounded-lg ' >
                                                                           <div>score ATS estimé: </div>
                                                                           <div className={` text-krono-emerald-500 text-[16px] font-bold animate-bounce `} >85%</div>
                                                                      </div>                        

                                                                      {cv &&
                                                                           <Link href={`/spaces/${act.id}/resume/${cv?.id}`}
                                                                                className=' flex justify-center items-center gap-2 px-2 py-1 bg-krono-navy-800/50 max-[485px]:bg-krono-navy-800/65 backdrop-blur-[1px] rounded-lg cursor-pointer button border-[1.3px] border-transparent hover:border-current hover:-translate-y-1 transition-all duration-300 ease z-0 ' 
                                                                           >
                                                                                <PencilLine size={16} strokeWidth={1.5} className=' fill-current' />
                                                                                <div className=' text-[16px] ' >
                                                                                     Editer                          
                                                                                </div>
                                                                           </Link>
                                                                      }
                                                                 </div>

                                                                 <ResumeIcon
                                                                      className=" absolute bottom-2.5 right-21 max-md:right-5 -rotate-10 opacity-65 max-[485px]:opacity-28 group-focus/r_icon:rotate-0 group-hover/r_icon:rotate-0 group-active/r_icon:rotate-0 group-hover/r_icon:border-solid group-focus/r_icon:border-solid border-dashed transition-all duration-300 ease -z-10 " 
                                                                 />

                                                                 <div className=" absolute top-px left-1 w-10 h-26 rounded-full blur-[24px] opacity0 bg-radial from-amber-400/55 to-transparent z-0 " />
                                                                 <div className=" absolute -bottom-20 -right-16 w-58 h-30 rounded-full blur-[40px] opacity0 bg-radial from-amber-400/70 to-transparent z-0 " />
                                                            </div>

                                                            <div className=' group/p_icon isolate relative w-full flex flex-col justify-start items-start gap-3 p-2 bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700/90 rounded-lg overflow-hidden ' >
                                                                 <div className='w-full flex justify-start items-center gap-2 text-start text[15px] z-10 '>
                                                                      <div className=' p-1.5 bg-krono-blue-500/25 text-krono-blue-500/75 rounded-lg  '>
                                                                           <BriefcaseBusiness size={20} strokeWidth={1.5}/>
                                                                      </div>
                                                                      <div>Portfolio</div>
                                                                      <div className={`${ptf ? ptf.is_published ? " text-krono-emerald-500" : "text-krono-amber-400/80 line-through " : "text-red-400/70"}`} >
                                                                           {ptf ? "publique" : "Aucun portfolio associé"}
                                                                      </div>
                                                                 </div>

                                                                 <div className='w-full gap-1.5 flex items-center justify-start text-start text-[14px] text-krono-gray-500/90 z-10 '>
                                                                      <Calendar size={14} strokeWidth={1.5} className=' text-slate-400' />
                                                                      <div className=' flex justify-start items-center ' >
                                                                           {ptf && `Dernière modification: ${new Date(ptf.updated_at).toLocaleString().split(" ")[0].split(",")[0]}`}
                                                                      </div>
                                                                 </div>

                                                                 <div className=' w-full flex justify-between items-center gap-3 z-10 ' >
                                                                      <div className=' flex justify-center items-center gap-2 p-2 text-[14px] font-medium bg-krono-gray-200/15 max-[485px]:bg-krono-gray-200/35 backdrop-blur-[1px] rounded-lg '>
                                                                           <div><FolderOpen size={18} strokeWidth={2} /></div>
                                                                           <div className={` text-krono-emerald-500 text-[16px] font-bold animate-bounce `} >{ptf?.meta_data?.projectsId?.length ?? 0}</div>
                                                                      </div>

                                                                      {ptf &&
                                                                           <Link href={`/spaces/${act.id}/portfolio/${ptf?.id}`}
                                                                                className=' flex justify-center items-center gap-2 px-2 py-1 bg-krono-navy-800/50 max-[485px]:bg-krono-navy-800/65 backdrop-blur-[1px] rounded-lg cursor-pointer button border-[1.3px] border-transparent hover:border-current hover:-translate-y-1 transition-all duration-300 ease z-0 ' 
                                                                           >
                                                                                <PencilLine size={16} strokeWidth={1.5} className=' fill-current' />
                                                                                <div className=' text-[16px] ' >
                                                                                     Editer                          
                                                                                </div>
                                                                           </Link>
                                                                      }
                                                                 </div>

                                                                 <PortfolioIcon
                                                                      className=" absolute bottom-2.5 right-21 max-md:right-5 -rotate-10 opacity-65 max-[485px]:opacity-28 group-focus/p_icon:rotate-0 group-hover/p_icon:rotate-0 group-active/p_icon:rotate-0 group-hover/p_icon:border-solid group-focus/p_icon:border-solid border-dashed transition-all duration-300 ease -z-10 " 
                                                                 />

                                                                 <div className=" absolute top-px left-1 w-10 h-26 rounded-full blur-[22px] opacity0 bg-radial from-krono-blue-500/75 to-transparent z-0 " />
                                                                 <div className=" absolute -bottom-20 -right-16 w-60 h-32 rounded-full blur-[36px] opacity0 bg-radial from-krono-blue-500/90 to-transparent z-0 " />
                                                            </div>

                                                       </div>
                                                  )
                                             })

                                             :(
                                                  <div className=' w-full flex justify-center items-center ' >
                                                       <Loader2 size={36} strokeWidth={2} className=' text-krono-amber-400/90 animate-spin transition-all duration-300 ease ' />
                                                  </div>
                                             )
                                             }
                                        </div>
                                   </div>

                                   <div className=' min-[880px]:col-span-2 w-full flex flex-col justify-start items-start gap-3 p-2 bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-lg ' >
                                        <div className=' w-full flex flex-row justify-center items-center gap-2 text-[16px] ' >
                                             <div>VUE GLOBALE DE VOS ESPACES</div> 
                                             <div className=' font-medium text-[18px] ' >({spaces.length})</div>
                                        </div>
                                   
                                        <div className=' w-full grid grid-cols-1 min-[485px]:grid-cols-2 flexflex-row flexwrap justify-start items-start gap-3 p2.75 ' >
                                        {!loading 
                                             ? JSON.stringify(spaces) !== JSON.stringify([]) && spaces.length > 0
                                                  ? spaces.sort((a, b) => new Date(b?.updated_at).getTime() - new Date(a?.updated_at).getTime()).map((s, i)=> {
                                                       const cv = mainCvs.find(cv=> cv.id === s.resume_id);
                                                       const ptf = portfolios.find(p=> p.id === s.portfolio_id);

                                                       return (
                                                       <div key={`${s.id}_${i}`} className=' relative w-full flex flex-col justify-start items-start gap-2 bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-lg overflow-hidden ' >                                                            
                                                            <div className=' w-full flex max-md:flex-col justify-between items-center max-md:items-start gap-2 px-2 pt-2 ' >
                                                                 <div className=' flex justify-center items-center gap-2 text-[15px] ' >
                                                                      <div className=' p-2 bg-krono-emerald-500/25 text-krono-emerald-500/75 rounded-lg  '>
                                                                           <Drama size={20} strokeWidth={2} />
                                                                      </div>
                                                                      <div className=' font-medium ' >
                                                                           {s.name}
                                                                      </div>
                                                                 </div>

                                                                 <div className=' flex justify-center items-center gap-3 text-[13px] text-krono-white/60 ' >
                                                                      <Calendar size={16} strokeWidth={1.5} className=' text-slate-400' />
                                                                      <div>
                                                                           {formatDate(new Date(s?.created_at), new Date(s?.updated_at))}
                                                                      </div>
                                                                 </div>
                                                            </div>
                                                            
                                                            <div className=' w-full flex flex-col justify-start items-center gap-3 px-2 ' >
                                                                 <div className=' w-full text-[14px] text-krono-gray-500/90 line-clamp-1 ' >
                                                                      OBJECTIF: {s.goal}
                                                                 </div>
                                                            </div>
                                                            
                                                            <div className=' w-full flex flex-row justify-between items-center gap-3 px-2 ' >
                                                                 <div className=' w-full flex justify-start items-center gap-3 ' >
                                                                      <div className=' flex flex-row justify-start items-center gap-2 text-[14px] ' >
                                                                           <div className=' p-1 bgkrono-100/25 text-krono-amber-400/75 rounded-lg  '><FileText size={18} strokeWidth={1.5}/></div>
                                                                           <div>CV Principal</div>
                                                                      </div>

                                                                      <div className={` flex justify-center items-center gap-1 ${cv ? cv.is_published ? " text-krono-emerald-500" : "text-krono-amber-400/80 line-through " : "text-red-400/70"}`} >
                                                                           {cv ? "publique" : "Aucun cv associé"} 
                                                                           {cv?.is_published 
                                                                           ? cv && (<LockOpen size={16} strokeWidth={1.5} />) 
                                                                           : cv && (<Lock size={16} strokeWidth={1.5} />)
                                                                           }
                                                                      </div>
                                                                 </div>
                                                            </div>

                                                            <div className=' w-full flex flex-row justify-between items-center gap-3 px-2 pb-2 ' >
                                                                 <div className=' w-full flex justify-start items-center gap-3 ' >
                                                                      <div className=' flex flex-row justify-start items-center gap-2 text-[14px] ' >
                                                                           <div className=' p-1 bgkrono-250/25 text-krono-blue-500/75 rounded-lg  '><BriefcaseBusiness size={18} strokeWidth={1.5}/></div>
                                                                           <div>Portfolio</div>
                                                                      </div>

                                                                      <div className={` flex justify-center items-center gap-1 ${ptf ? ptf.is_published ? " text-krono-emerald-500" : "text-krono-amber-400/80 line-through " : "text-red-400/70"}`} >
                                                                           {ptf ? "publique" : "Aucun portfolio associé"} 
                                                                           {ptf?.is_published 
                                                                           ? ptf && (<LockOpen size={16} strokeWidth={1.5} />) 
                                                                           : ptf && (<Lock size={16} strokeWidth={1.5} />)
                                                                           }
                                                                      </div>
                                                                 </div>
                                                            </div>

                                                            <Link className=' absolute top-1/2 -translate-y-1/2 -right-5 w-30 flex justify-start items-center gap-1.5 p-2 text-center text-[14px] hover:text-krono-navy-800 font-[450] bg-krono-violet-500/25 hover:bg-slate-400/70 backdrop-blur-[1px] rounded-2xl cursor-pointer hover:-translate-x-1 transition-all duration-300 ease ' 
                                                                 href={`/spaces/${s.id}`}
                                                            >
                                                                 <div className=' ' >Rejoindre</div>
                                                                 <div><Reply size={18} strokeWidth={2} className=' rotate-y-180 ' /></div>
                                                            </Link>
                                                       </div>
                                                       )
                                                  })
                                                  : (
                                                       <div className=' min-[485px]:col-span-2 w-full flex justify-center items-center text-[14px] text-center text-krono-gray-500/90 ' >
                                                            Vous n'avez pas encore créé d'espaces. Créez-en un pour commencer à organiser vos identités professionnelles !
                                                       </div>
                                                  )
                                             : <div className=' min-[485px]:col-span-2 w-full h-full flex justify-center items-center ' >
                                                  <Loader2 size={36} strokeWidth={2} className=' text-krono-amber-400/90 animate-spin transition-all duration-300 ease ' />
                                             </div>
                                        }
                                        </div>
                                   </div>        

                                   <div className=' w-full h-full flex flex-col justify-start items-start gap-4 p-3 bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-lg ' >
                                   { !loading 
                                        ? (applications && applications.length > 0 
                                             ? (applications.map((app, idx) => {
                                             
                                             return ( 
                                                  <div key={`${app.id}_${idx}`}
                                                       className=" w-full flex flex-col justify-start items-start gap-3 p2 rounded-xl border-[1.3px] border-krono-navy-700/90 "
                                                  >
                                                       <div className=" w-full flex justify-between items-center gap-3 " >
                                                            <div className=" flex gap-2 justify-center items-center" >
                                                                 <div className=" w-fit p-1.5 bg-amber-200/30 text-amber-200/80 rounded-lg " >
                                                                      <Feather size={18} strokeWidth={1.5} />
                                                                 </div>

                                                                 <div className=" text-[13px] text-krono-gray-500/90 text-start" >
                                                                      {formatDate(app.created_at, app.updated_at)}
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
                                                                           <div className=" w-3 h-3 rounded-full bg-krono-blue-500 " />
                                                                           Enoyée
                                                                      </div>
                                                                 )}
                                                                 {app.status === "interview" && (
                                                                      <div className=" flex gap-1.5 justify-start items-center text-center " >
                                                                           <div className=" w-3 h-3 rounded-full bg-krono-amber-400/90 " />
                                                                           Entretien obtenu
                                                                      </div>
                                                                 )}
                                                                 {app.status === "offer" && (
                                                                      <div className=" flex gap-1.5 justify-start items-center text-center " >
                                                                           <div className=" w-3 h-3 rounded-full bg-krono-emerald-500/90 " />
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
                                                                           <div className=" w-3 h-3 rounded-full bg-krono-violet-500/90 " />
                                                                           Retirée
                                                                      </div>
                                                                 )}
                                                            </div>
                                                       </div>
                                                                                                                             
                                                       <div className=" w-full flex flex-col gap-1 text-[14px] text-start font-normal hyphens-auto " >
                                                            <div className=" text-krono-gray-500" >
                                                                 {app.company || ""}
                                                            </div> 
                                                            <div className=" text-[16px] font-medium " >
                                                                 {app.position || ""}
                                                            </div>
                                                       </div>
                                                  </div>
                                             )
                                             }))
                                             :(
                                             <div className=" w-full h-full flex flex-col justify-center items-center gap-3 p-1.5 " >
                                                  <div className=" p-1.5 bg-amber-200/30 text-amber-200/80 rounded-lg " >
                                                  <Feather size={20} strokeWidth={1.5} />
                                                  </div>

                                                  <div className=" " >
                                                  <div className=" text-center text-[14px] font-medium " >Aucune candidature</div>
                                                  <div className=" text-center text-[13px] " >Ajouter une nouvelle candidature en rejoignant un espace identité</div>
                                                  </div>  
                                             </div>
                                             )
                                        )
                                        :    <div className=' w-full h-full flex justify-center items-center ' >
                                                  <Loader2 size={36} strokeWidth={2} className=' text-krono-amber-400/90 animate-spin transition-all duration-300 ease ' />
                                             </div>
                                   } 
                                   </div>

                                   <div className=' w-full flex flex-col justify-between items-center gap-2.5 p-1.5 bg-krono-navy-700/45 border-[1.3px] border-krono-navy-700 rounded-lg ' >
                                        <div className=' w-full flex flex-row justify-between items-center gap-2 text-[15px] ' >
                                             <div className=' flex items-center gap-2 ' >
                                                  <div className=' p-2 rounded-lg bg-cyan-400/25 text-cyan-400/75 ' >
                                                       <TimerReset size={20} strokeWidth={2} className=' ' />
                                                  </div>
                                                  <div className=' uppercase text-start tracking-wider ' >Activités récentes</div>
                                             </div>              
                                        </div> 
                              
                                        <div className=' w-full flex flex-col justify-start items-center gap-3 p-1.5 bgkrono-700/50border-[1.3px]border-krono-navy-700 rounded-lg ' >
                                        {!loading 
                                             ? activities.length > 0 
                                                  ? activities.slice(0, 5).map((act, i) => {
                                                       const isPortfolio:boolean = act?.type === "portfolio" ? true : false;
                                                       const isResume:boolean = act?.type === "cv" ? true : false;
                                                       const isApp:boolean = act.type === "application" ? true : false;
                                                       const isSpace:boolean = act.type === "space" ? true : false;
                                                       
                                                       return (
                                                            <div key={`${act?.created_at}_${i}`} className=' w-full flex flex-row justify-between items-center gap-3 p-1 bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-lg ' >
                                                                 <div className=' flex flex-row justify-center items-center gap-2 text-[13px] ' >
                                                                      {isPortfolio && (<div className=' p-2 bg-krono-violet-500/25 text-krono-violet-500/75 rounded-lg  '><BriefcaseBusiness size={20} strokeWidth={2} /></div>)}
                                                                      {isResume && (<div className=' p-2 bg-amber-400/25 text-amber-400/75 rounded-lg  '><FileText size={20} strokeWidth={2}/></div>)}
                                                                      {isApp && (<div className=" p-2 bg-amber-200/30 text-amber-200/80 rounded-lg cursor-pointer button " ><Feather size={20} strokeWidth={2} /></div>)}
                                                                      {isSpace && (<div className=' p-2 bg-krono-emerald-500/25 text-krono-emerald-500/75 rounded-lg  '><Drama size={22} strokeWidth={2} /></div>)}

                                                                      <div className=' font-[450] ' >
                                                                           {(isPortfolio || isResume) && act?.title} 
                                                                           {isSpace && act?.name}
                                                                           {isApp && `${act?.company} • ${act?.position}`}
                                                                           {isPortfolio ? " ─ Portfolio" : isResume ? " ─ CV" : isApp ? "Candidature" : " ─ Espace"}
                                                                      </div>
                                                                 </div>
                                                                      
                                                                 <div className=' flex flex-row justify-center items-center gap-1.5 ' >
                                                                      <Calendar size={16} strokeWidth={1.5} className=' text-slate-400/90' />
                                                                      <div className=' flex flex-row justify-center items-center gap-1 text-[12px] text-krono-white/60 font-normal ' >
                                                                           {formatDate(new Date(act?.created_at), new Date(act?.updated_at))}
                                                                      </div>
                                                                 </div>
                                                            </div>
                                                       )}
                                                       )
                                                  :    <div className=' w-full flex flex-col justify-center items-center gap-4 text-[18px] text-center fontmedium  '>
                                                            <span>¯\_(ツ)_/¯</span>
                                                            <span>Votre historique est vide</span>
                                                       </div>
                                                  
                                             :    <div className=' w-full h-full flex justify-center items-center ' >
                                                  <Loader2 size={36} strokeWidth={2} className=' text-krono-amber-400/90 animate-spin transition-all duration-300 ease ' />
                                                  </div>
                                        }
                                        </div>
                                   </div> 
                              </div> 
                         </div>  
                    )
                    } 
               </div> 
          </MouseHalo>   
     )
}

export default page
