"use client"
import React from 'react'
import { useAuth } from '@/hooks/useAuth';
import DragAndDrop from '../../../../components/DragAndDrop';
import Modal from '../../../../components/Modal';
import Image from "next/image";
import { toast } from 'react-toastify';
import { ArrowRight, ArrowUpRightFromSquare, Award, Briefcase, BriefcaseBusiness, Building2, Calendar, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeftRight, Eye, EyeIcon, EyeOff, File, FileBadge, Files, FileText, FileUp, FolderOpen, GalleryHorizontal, Globe, GraduationCap, ImageIcon, ImageUp, Layout, LayoutList, Link, Loader2, Lock, Mail, Palette, PencilLine, Phone, Plus, Save, Search, Shield, Star, Trash, University, User, UserIcon, Wrench, X } from 'lucide-react';
import { createResumeById, deleteDocumentById, getResumesById, ResumeData, updateResumeById } from '@/utils/docs';
import { createProjectsById, deleteProjectById, getProjectsById, projectData } from '@/utils/projects';
import { createSkillById, deleteSkillById, getSkillsById, updateSkillById } from '@/utils/skills';
import { getColorTheme, getStructure, getTemplate } from '@/utils/styles';
import { createProfilById, deleteProfilById, getProfilById, ProfilData, updateProfilById } from '@/utils/profil';
import { RangeMonths } from '../../../../components/RangeMonths';
import Select from '../../../../components/Select';
import { createEducationById, deleteEducationById, EducationData, getEducationsById, updateEducationById } from '@/utils/educations';
import { createExperienceById, deleteExperienceById, ExperienceData, getExperiencesById, updateExperienceById } from '@/utils/experiences';
import { AwardData, createAwardById, deleteAwardById, getAwardsById, updateAwardById } from '@/utils/awards';
import Toggle from '../../../../components/Toggle';
import { createInterestById, deleteInterestById, getInterestsById, InterestData, updateInterestById } from '@/utils/interests';
import { createLanguageByUserId, deleteLanguageById, getLanguagesByUserId, updateLanguageById } from '@/utils/languages';
import Carroussel from '../../../../components/Carroussel';
import { createProjectAssetById, updateProjectAssetById } from '@/utils/projects_assets';
import SideBar from '../../../../components/SideBar';
import { useParams, useRouter } from 'next/navigation';
import { getSpacesById, updateSpaceById } from '@/utils/spaces';
import Vault from '@/app/components/Vault';
import AISuggestionPopover, { AIAssistResponse } from '@/app/components/ai/AISuggestionPopover';
import { AIWandSparkles, WandSubmit } from '@/app/components/ai/AIWandSparkles';
import { AIGenerationSuccess, AssistRequest } from '@/app/api/ai/assist/route';
import { updateAiGenerationById } from '@/utils/ai-generations';
import { ScrollReveal } from '@/app/components/ScrollReveal';
import { createEngagementById, EngagementData, getEngagementsById, updateEngagementById } from '@/utils/engagements';
import { createReferenceById, getReferencesById, ReferenceData, updateReferenceById } from '@/utils/references';
import NetworkGrow from '@/app/components/NetworkGrow';
import { generateAndStoreResumePdf, ResumeStructureList, StoredPdfResult } from '@/app/components/resume/ResumeRenderer';
import type { ResumeData as ResumeRenderData } from '@/app/components/resume/ResumeRenderer';
import ResumePreview from '@/app/components/resume/ResumePreview';
import { Checkbox } from '@/app/components/Checkbox';

interface InfosData {
     docTitle:string , 
     description:string | undefined, 
     firstName:string , 
     lastName:string , 
     title:string , 
     bio:string , 
     email:string , 
     tel:string , 
     location:string , 
     web:string | undefined, 
     gitHub:string | undefined, 
     linkedIn:string | undefined, 
     twitterX:string | undefined, 
     isPublic:boolean, 
     availability:string
};

const fmtMonth = (d: Date | null | undefined): string | undefined =>{
     const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
     
     if (!d) return undefined;

     const date = typeof d === "string" ? new Date(d) : d;
     if (Number.isNaN(date.getTime())) return undefined;

     return capitalize(date.toLocaleDateString("fr-FR", {month: "long", year: "numeric" }));   
};

const RangeMonthsDropDown = ({containerClassName, triggerContent, triggerClassName, contentDrop, dropPosition}: {containerClassName?: string, triggerContent: React.ReactNode, triggerClassName?: string, contentDrop: React.ReactNode, dropPosition?: 'bottom'|'top'}) => {
     const [open, setOpen] = React.useState<boolean>(false);
     const [position, setPosition] = React.useState<'bottom'|'top'>(dropPosition || 'bottom');
     const ddIdRef = React.useRef<string>(crypto.randomUUID().trim());
     const dd_id = ddIdRef.current;

     const containerRef = React.useRef<HTMLDivElement | null>(null);
     const contentRef = React.useRef<HTMLDivElement | null>(null);

     React.useEffect(() => {
          const onDocClick = (e: MouseEvent) => {
               const isDropdownTrigger = (e.target as HTMLElement).closest(`.dropdown-container-${ddIdRef.current}`);
               if (!isDropdownTrigger) {
                    setOpen(false);
               }
          };
          document.addEventListener("click", onDocClick);
          return () => document.removeEventListener("click", onDocClick);
     }, []);

     React.useEffect(() => {
          if (!open) return;
          const container = containerRef.current;
          const content = contentRef.current;
          if (!container || !content) return;

          const rect = container.getBoundingClientRect();
          const contentHeight = content.offsetHeight || 0;
          const containerParent = container.parentElement;
          // const spaceBelow = window.innerHeight - rect.bottom;
          const spaceBelow = containerParent && dropPosition ? containerParent.offsetHeight - rect.bottom : window.innerHeight - rect.bottom;
          const spaceAbove = rect.top;

          // Choisit bottom si suffisamment d'espace en bas, sinon top
          const preferBottom = spaceBelow >= contentHeight || spaceBelow >= spaceAbove;
          if (dropPosition === undefined) setPosition(preferBottom ? 'bottom' : 'top');
     }, [open]);

     return (
          <div ref={containerRef} className={`relative dropdown-container-${dd_id} ${containerClassName ? containerClassName : ""}`} >
               <div
                    className={` ${triggerClassName ? triggerClassName : ""}`}
                    onClick={(e)=>{
                         e.stopPropagation();
                         setOpen(prev => !prev);
                    }}
               >
                    {triggerContent}
               </div>

               {open && (
                    <div
                         ref={contentRef}
                         className={
                              position === 'bottom'
                              ? 'absolute mt-1 top-full right-1/2 translate-x-1/2 z-10 slide-bottom'
                              : 'absolute mb-1 bottom-full right-1/2 translate-x-1/2 z-10 slide-top'
                         }
                         style={{minWidth: '220px'}}
                    >
                         {contentDrop}
                    </div>
               )}
          </div>
     )
};

interface ExpeEngaDescriptionAIProps {
     experienceId: string;
     placeholder?: string;
     className?: string;
     infos: string;
     loading: boolean;
     setInfos: (infos: string) => void;
     onSubmit: (payload: WandSubmit) => void;
     onKeep: (suggestion: AIAssistResponse | null) => void;
     onRetry: (suggestion: AIAssistResponse | null) => void;
     onIgnore: (suggestion: AIAssistResponse | null) => void;
     open: boolean;
     setOpen: (open: boolean) => void;
     suggestion: AIAssistResponse | null;
}

interface ProjectDescriptionAIProps {
     pjtId: string;
     infos: string;
     loading: boolean;
     setInfos: (infos: string) => void;
     onSubmit: (payload: WandSubmit) => void;
     onKeep: (suggestion: AIAssistResponse | null) => void;
     onRetry: (suggestion: AIAssistResponse | null) => void;
     onIgnore: (suggestion: AIAssistResponse | null) => void;
     open: boolean;
     setOpen: (open: boolean) => void;
     suggestion: AIAssistResponse | null;
}
 
function ProjectDescriptionAI({
     pjtId,
     infos,
     loading,
     setInfos,
     onSubmit,
     open,
     setOpen,
     onKeep,
     onRetry,
     onIgnore,
     suggestion
}: ProjectDescriptionAIProps) {
     const textareaRef = React.useRef<HTMLTextAreaElement>(null);

     return (
          <label htmlFor='projectDescription' 
               className=' relative md:col-span-2 md:col-start-1 font-medium'>
               <div className=' flex pl-1 mb-0.5 text-[13px] '>Description <span className=' text-red-400/65 font-bold ' >&nbsp;*</span></div>
               <textarea 
                    id='projectDescription' 
                    placeholder='Décrivez le projet ainsi que ses objectifs, les technologies utilisées, les difficultés rencontrées...'
                    className=' w-full text-[15px] focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                    ref={textareaRef}
                    rows={4} 
                    required
                    value={infos || ""}
                    onChange={(e) => {
                         setInfos(e.target.value);
                         // resetBorder(bioRef);
                    }}
                    onBlur={(e) => {
                         if (!infos) {
                              toast.error("Veuillez remplir le champs Description!");
                              // setErrorBorder(bioRef);
                         }
                    }}
                    // onFocus={()=>{resetBorder(bioRef)}}
                    disabled={loading}
                    style={
                         loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                    }
               />
               <AIWandSparkles
                    targetRef={textareaRef}
                    type="project"
                    field="description"
                    tooltip="Générer une description pour ce project"
                    enabled={true}
                    loading={loading}
                    className=' absolute bottom-3 right-2 '
                    wandClassName={` w-fit bg-cyan-400/60 text-krono-gray-200 hover:text-amber-400 active:text-amber-400 backdrop-blur-[4px] rounded-full p-1.5 hover:scale-110 active:scale-110 -rotate-25 hover:rotate-0 active:rotate-0 cursor-pointer shadow shadow-black/30 active:translate-y-1 transition-all duration-250 ease-cubic-bezier disabled:pointer-events-none `}
                    toolsClassName=' absolute bottom-[290%] right-[120%] max-[985px]:min-[485px]:right-1 max-[485px]:-right-2 mb-4 slide-top max w-[40rem] max-[985px]:md:w-[30rem] max-md:min-[485px]:w-[80vw] max-[485px]:w-[75vw] flex justify-start items-center gap-2 p-1.5 bg-krono-navy-800/35 backdrop-blur-[3px] border-[1.3px] border-krono-gray-500/30 rounded-lg shadow shadow-black/30 transition-all duration-200 ease-cubic-bezier '
                    inputClassName=' absolute top-full right-1/2 translate-x-1/2 mb-1 slide-bottom w-[96%] flex flex-col justify-start items-center gap-2 p-1.5 bg-krono-navy-700/85 backdrop-blur-[2px] border-[1.3px] border-krono-gray-500/10 rounded-lg shadow shadow-black/30 transition-all duration-200 ease-cubic-bezier '
                    size={20}
                    onSelect={() => {
                         const input = textareaRef.current;
                         if (!input) return;

                         input.classList.remove("border-krono-gray-500/10");
                         input.classList.remove("border-krono-gray-500/30");
                         input.classList.add("border-cyan-400/65");
                    }}
                    onDeSelect={() => {
                         const input = textareaRef.current;
                         if (!input) return;

                         input.classList.add("border-krono-gray-500/10");
                         input.classList.add("border-krono-gray-500/30");
                         input.classList.remove("border-cyan-400/65");
                    }}
                    onSubmit={onSubmit}
               />
               <AISuggestionPopover
                    anchorRef={textareaRef}
                    className=' min-[485px]:-bottom-3/10 max-[485px]:top-1/4 w-[35rem] max-[865px]:w-[25rem] max-[485px]:w-[85vw]'
                    suggestion={suggestion}
                    open={open}         
                    setOpen={setOpen}   
                    onKeep = {onKeep}
                    onRetry = {onRetry}
                    onIgnore ={onIgnore}   
                    showTrail={false}  
               />
          </label> 
     );
}
 
function ExpeEngaDescriptionAI({
     experienceId,
     placeholder,
     className,
     infos,
     loading,
     setInfos,
     onSubmit,
     open,
     setOpen,
     onKeep,
     onRetry,
     onIgnore,
     suggestion
}: ExpeEngaDescriptionAIProps) {
     const textareaRef = React.useRef<HTMLTextAreaElement>(null);

     return (
          <label htmlFor='bio' 
               className=' relative isolate md:col-span-2 '
          >
               <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span>Description & Réalisations</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
               <textarea 
                    id='bio' 
                    ref={textareaRef}
                    placeholder={`${placeholder ? placeholder : `• Réalisation\n• Responsabilité\n• Résultat mesurable...`}`}
                    className={`${className ? className : ' font-medium w-full text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '}`}
                    rows={4} 
                    required
                    value={infos || ""}
                    onChange={(e) => {
                         setInfos(e.target.value);
                         // resetBorder(bioRef);
                    }}
                    onKeyDown={(event) => {
                         if (event.key !== "Enter") return;
                    
                         event.preventDefault();
                    
                         const textarea = event.currentTarget;
                         const { selectionStart, selectionEnd, value } = textarea;
                    
                         const before = value.slice(0, selectionStart);
                         const after = value.slice(selectionEnd);
                    
                         const insertion = `\n• `;
                    
                         const nextValue = before + insertion + after;
                         setInfos(nextValue);
                    
                         requestAnimationFrame(() => {
                              const cursorPosition = selectionStart + insertion.length;
                              textarea.setSelectionRange(cursorPosition, cursorPosition);
                         });
                    }}
                    onBlur={(e) => {
                         if (!infos) {
                              toast.error("Veuillez remplir le champs Bio!");
                              // setErrorBorder(bioRef);
                         }
                    }}
                    // onFocus={()=>{resetBorder(bioRef)}}
                    disabled={loading}
                    style={
                         loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                    }
               />
               <AIWandSparkles
                    targetRef={textareaRef}
                    type="resource"
                    field="description"
                    tooltip="Générer une description"
                    enabled={true}
                    loading={loading}
                    className=' absolute bottom-3 right-2 '
                    wandClassName={` w-fit bg-cyan-400/60 text-krono-gray-200 hover:text-amber-400 active:text-amber-400 backdrop-blur-[4px] rounded-full p-1.5 hover:scale-110 active:scale-110 -rotate-25 hover:rotate-0 active:rotate-0 cursor-pointer shadow shadow-black/30 active:translate-y-1 transition-all duration-250 ease-cubic-bezier disabled:pointer-events-none `}
                    toolsClassName=' absolute bottom-[290%] right-[120%] max-[985px]:min-[485px]:right-1 max-[485px]:-right-2 mb-4 slide-top max w-[42rem] max-[985px]:md:w-[30rem] max-md:min-[485px]:w-[80vw] max-[485px]:w-[75vw] flex justify-start items-center gap-2 p-1.5 bg-krono-navy-800/35 backdrop-blur-[3px] border-[1.3px] border-krono-gray-500/30 rounded-lg shadow shadow-black/30 transition-all duration-200 ease-cubic-bezier '
                    inputClassName=' absolute bottom-full right-1/2 translate-x-1/2 mb-1 slide-top w-[96%] flex flex-col justify-start items-center gap-2 p-1.5 bg-krono-navy-700/85 backdrop-blur-[2px] border-[1.3px] border-krono-gray-500/10 rounded-lg shadow shadow-black/30 transition-all duration-200 ease-cubic-bezier '
                    size={20}
                    onSelect={() => {
                         const input = textareaRef.current;
                         if (!input) return;

                         input.classList.remove("border-krono-navy-700/60");
                         input.classList.remove("border-krono-navy-700/95");
                         input.classList.add("border-cyan-400/65");
                    }}
                    onDeSelect={() => {
                         const input = textareaRef.current;
                         if (!input) return;

                         input.classList.add("border-krono-navy-700/60");
                         input.classList.add("border-krono-navy-700/95");
                         input.classList.remove("border-cyan-400/65");
                    }}
                    onSubmit={onSubmit}
               />
               <AISuggestionPopover
                    anchorRef={textareaRef}
                    className=' bottom-1/4 w-[35rem] max-[865px]:w-[25rem] max-[485px]:w-[85vw] '
                    suggestion={suggestion}
                    open={open}         
                    setOpen={setOpen}   
                    onKeep = {onKeep}
                    onRetry = {onRetry}
                    onIgnore ={onIgnore}     
               />
          </label> 
     );
}

const Page = () => {
     const params = useParams<{ spaceId: string; id2: string }>();
     const router = useRouter();
     const spaceId = Array.isArray(params.spaceId) ? params.spaceId[0] as string : params.spaceId;
     const id = Array.isArray(params.id2) ? params.id2[0] as string : params.id2;
     const { user, isAuthenticated, isLoading, role } = useAuth();
     const [authorized, setAuthorized] = React.useState(false);
     const [rsSection, setRsSection] = React.useState<string>("infos");
     const [loading, setLoading] = React.useState<boolean>(false);

     const [isOpen, setIsOpen] = React.useState<Record<string, boolean>>({});
     const [aiLoading, setAiLoading] = React.useState<Record<string, boolean>>({});
     const [assistSubmit, setAssistSubmit] = React.useState<Record<string, WandSubmit>>({});
     const [aiAssistResponse, setAIAssistResponse] = React.useState<AIAssistResponse>({} as AIAssistResponse);

     const [navIndex, setNavIndex] = React.useState<number>(0);
     const navIndexRef = React.useRef<HTMLDivElement>(null);
     const [newSkills, setNewSkills] = React.useState<Record<string, any>[]>([]);
     const [newProjects, setNewProjects] = React.useState<Record<string, any>[]>([]);
     const [addedPrevProjects, setAddedPrevProjects] = React.useState<Record<string, any>[]>([]);
     const [currentSkill, setCurrentSkill] = React.useState<string>("");
     const [currentParticipant, setCurrentParticipant] = React.useState<string>("");
     const [infos, setInfos] = React.useState<InfosData>({isPublic:false} as InfosData);
     const [templateId, setTemplateId] = React.useState<string>("");
     const [structureId, setStructureId] = React.useState<string>("");
          const [structureSelected, setStructureSelected] = React.useState<string>("");
     const [templateSelected, setTemplateSelected] = React.useState<string>("");
     const [colorThemeId, setColorThemeId] = React.useState<string>("");
     const [newLanguages, setNewLanguages] = React.useState<Record<string, any>>({"meta_data":[{name: `langue 1`, level:""}]});
     const [newXPs, setNewXPs] = React.useState<Record<string, any>[]>([]);
     const [newEducation, setNewEducation] = React.useState<Record<string, any>[]>([]);
     const [newAwards, setNewAwards] = React.useState<Record<string, any>[]>([]);
     const [newExtras, setNewExtras] = React.useState<Record<string, any>>({interest:{id: crypto.randomUUID(), meta_data: []}, certification:[]});
     const [newInterest, setNewInterest] = React.useState<Record<string, any>>({id: crypto.randomUUID(), meta_data: []});
     const [currentInterest, setCurrentInterest] = React.useState<string>("");
     const [newEngagements, setNewEngagements] = React.useState<Record<string, any>[]>([]);
     const [newReferences, setNewReferences] = React.useState<Record<string, any>[]>([]);
     const bioRef = React.useRef<HTMLTextAreaElement>(null);

     const resetBorder = (ref: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>) => {
          ref.current?.classList.remove('border-red-400/65')
          ref.current?.classList.add("border-krono-navy-700/60")
     };     
     const setErrorBorder = (ref: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>) => {
          ref.current?.classList.remove("border-krono-navy-700/60")
          ref.current?.classList.add('border-red-400/65')
     };
     const generateSlug = (title: string) => {
          return title
               .toLowerCase()
               .trim()
               .replace(/[^a-z0-9]+/g, '-') // Remplace les caractères non alphanumériques par des tirets
               .replace(/^-+|-+$/g, ''); // Supprime les tirets au début et à la fin
     }     
     const checkSlugExists = async (slug: string) => {
          const existingPortfolios = await getResumesById(user!.id);
          return existingPortfolios.data?.some((portfolio) => portfolio.slug === slug);
     };

     const maxUploadSizeMB = 3.5;
     const maxUploadFiles = 5;
     const validateEmail = (email: string) => {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          return emailRegex.test(email);
     };
     // fonction pour vérifier le format du numéro de téléphone
     const validatePhoneNumber = (phone: string) => {
          const phoneRegex = /^\+?[0-9\s\()]{7,}$/; // Accepte les chiffres, espaces, parenthèses et un "+" optionnel au début
          return phoneRegex.test(phone);
     };

     const [existingProfil, setExistingProfil] = React.useState<Record<string, any>>({});
     const getProfil = async () => {
          const resp = await getProfilById(spaceId);
          setExistingProfil(Array.isArray(resp.data) ? resp.data[0] : resp.data && resp.data);
     };
     const createUpdateProfil = async (profil_update?:any) => {
          try {
               if (!profil_update) {
                    const profilData:ProfilData = {
                         first_name: infos.firstName,
                         last_name: infos.lastName,
                         headline: infos.title,
                         bio: infos.bio,
                         email: infos.email,
                         phone: infos.tel,
                         location:infos.location,
                         website: infos.web,
                         avatarId: "",
                         social_links: {
                              linkedin: infos.linkedIn,
                              github: infos.gitHub,
                              twitter: infos.twitterX,
                         },
                         availability: infos.availability || "",
                    };
                    const resp = await createProfilById(spaceId, profilData);
                    return resp.data
               } else {
                    const profilData:ProfilData = {
                         last_name: profil_update?.last_name,
                         first_name: profil_update?.first_name,
                         headline: profil_update?.headline,
                         bio: profil_update?.bio,
                         email: profil_update?.email,
                         phone: profil_update?.phone,
                         location: profil_update?.location,
                         website: profil_update?.website,
                         avatarId: "",
                         social_links: {
                              linkedin: profil_update?.social_links?.linkedin,
                              github: profil_update?.social_links?.github,
                              twitter: profil_update?.social_links?.twitter,
                         },
                         availability: profil_update?.availability,
                    };
                    
                    const resp = await updateProfilById(profil_update?.id!, profilData);
                    return resp.data
               }
          } catch (error) {
               console.error("Erreur profil:", error);
               throw error;
          }
     };

     const [projects, setProjects] = React.useState<Record<string, any>[]>([]);
     const getProjects = async (pjtsId?:string[]) => {
          if (!Array.isArray(pjtsId)) return [];
               
          const resp = await getProjectsById(pjtsId)
          setProjects(resp.data);
          return resp
     };
     const createProjects = async (projects: Record<string, any>[]) => {
          const repPrjs:string[] = [];

          // Fonction helper pour convertir les fichiers en base64
          const convertFilesToBase64 = async (files: File[]) => {
               return Promise.all(
                    files.map(async (file) => ({
                         name: file.name,
                         type: file.type,
                         data: await new Promise<string>((resolve) => {
                              const reader = new FileReader();
                              reader.onload = () => resolve(reader.result as string);
                              reader.readAsDataURL(file);
                         })
                    }))
               )
          };
          const uploadFiles = async (files: File[]) => {
               if (!files.length) return [];
               const filesToUpload = await convertFilesToBase64(files);
               const respUpload = await fetch('/api/upload', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ files: filesToUpload, Id: user!.id }),
               });
               if (!respUpload.ok) {
                    const data = await respUpload.json();
                    toast.error(data.error || "Erreur lors de l'upload");
                    throw new Error(data.error || "Erreur lors de l'upload");
               }
               const data = await respUpload.json();
               return data.fileUrls || [];
          };
          const createProjectAsset = (url: string, type: string, role:string, order?: number, id?: string) => {
               try {
                    if (!id){
                         return createProjectAssetById({ asset_url: url, type: type, role: role, order: order });
                    }
                    return updateProjectAssetById(id, { asset_url: url, type: type, role: role, order: order });
               } catch (error) {
                    console.error("Error creating/updating project asset:", error);
                    throw new Error("Failed to create/update project asset");
               }               
          };

          for (const prj of projects) {
               if (!prj.title.trim() || !prj.description.trim()) {
                    toast.error("Veuillez remplir le titre et la description");
                    continue
               }
                    
               if(prj.coverImage.length > 1 && (prj.coverImage[0].size > maxUploadSizeMB * 1024 * 1024) ) {
                    toast.error(`L'image de couverture ne doit pas dépasser ${maxUploadSizeMB}MB`);
                    continue
               }
               
               if(prj.gallery.length > maxUploadFiles) {
                    toast.error(`Max ${maxUploadFiles} images (${maxUploadSizeMB}MB) pour la galerie`);
                    continue
               }
               
               if(prj.docsSup.length > maxUploadFiles) {
                    toast.error(`Max ${maxUploadFiles} docs (${maxUploadSizeMB}MB) pour la documentation`);
                    continue
               }

               const meta_data: projectData = {} as projectData;
               
               try {
                         
                    // Upload les images de couverture
                    let coverImageUrls = await uploadFiles(prj.coverImage);
                    
                    let galleryUrls = await uploadFiles(prj.gallery);
                    
                    let docsUrls = await uploadFiles(prj.docsSup);                    
                    
                    let coverAssetId: string | undefined = undefined;
                    if (coverImageUrls.length > 0) {
                         const created = await createProjectAsset(coverImageUrls, "image", "coverImage", 0);
                         coverAssetId = created.data;
                    }

                    let galleryAssetIds: string[] | undefined = undefined;
                    if (galleryUrls.length > 0) {
                         const galleryAssets = await Promise.all(
                              galleryUrls.map((url:string, idx:number) =>
                                   createProjectAsset(url, "image", "galleryImage", idx)
                              )
                         );
                         const ids = galleryAssets ? [...galleryAssets.map(a => a.data)] : []
                         galleryAssetIds = [...(galleryAssetIds || []), ...ids];
                    }

                    let docsAssetIds: string[] | undefined = undefined;
                    if (docsUrls.length > 0) {
                         const docsAssets = await Promise.all(
                              docsUrls.map((url:string, idx:number) =>
                                   createProjectAsset(url, "document", "documentation", idx)
                              )
                         );
                         const ids = docsAssets ? [...docsAssets.map(a => a.data)] : []
                         docsAssetIds = [...(docsAssetIds || []), ...ids];
                    }
               
                    meta_data.title = prj.title;
                    meta_data.description = prj.description;
                    meta_data.coverImageId = coverAssetId || undefined;
                    meta_data.link = prj.link || undefined;
                    meta_data.skills = prj.tags || undefined;
                    meta_data.period = `${prj.start_date ? fmtMonth(prj.start_date) : "----"} → ${prj.end_date !== null ? fmtMonth(prj.end_date) : prj.is_current ? "En cours" : "----"}`;
                    meta_data.start_date = prj.start_date || undefined;
                    meta_data.end_date = prj.end_date || undefined;
                    meta_data.galleryImagesId = galleryAssetIds || undefined;
                    meta_data.participants = prj.participants;
                    meta_data.docsSupId = docsAssetIds || undefined;
               
                    let resp = await createProjectsById(meta_data);
                         
                    repPrjs.push(resp.data)                 
                                             
               } catch (err: any) {
                    toast.error(err.message || "Une erreur est survenue. Veuillez réessayer.");
                    console.error("Login error:", err.message);
               }
          }
          return repPrjs;
     };

     const [existingSkills, setExistingSkills] = React.useState<Record<string, any>[]>([]);
     const getSkills = async (ids?: string[]) => {
          if (!Array.isArray(ids)) return;

          const resp = await getSkillsById(ids);
          setExistingSkills(resp.data);
     };
     const createUpdateSkills = async (skills: Record<string, any>[], isEdit?: boolean) => {
          const repSkills:string[] = [];
          if (!isEdit) {
               for (const skill of skills) {
                    await createSkillById(skill.type, skill.name, skill.level, skill.features)
                    .then((newSkill) => {
                         repSkills.push(newSkill.data);
                    });
               }
          } else {
               for (const skill of skills) {
                    await updateSkillById(skill.id, skill.type, skill.name, skill.level, skill.features)
                    .then((newSkill) => {
                         repSkills.push(newSkill.data);
                    });
               }
          }
          return repSkills;
     };

     const [existingInterests, setExistingInterests] = React.useState<Record<string, any>[]>([]);
     const getInterests = async (ids?:string[]) => {
          if (!Array.isArray(ids)) return;

          const resp = await getInterestsById(ids);
          setExistingInterests(resp.data);
     };     
     const createUpdateInterests = async (interest: Record<string, any>, isEdit?: boolean) => {
          const repIts:string[] = [];
          if (!isEdit) {               
               const it_data:InterestData = {
                    meta_data:interest.meta_data
               };
               await createInterestById(it_data)
               .then((newIt) => {
                    repIts.push(newIt.data);
               });
          } else {               
               const it_data:InterestData = {
                    meta_data:interest.meta_data
               };
               await updateInterestById(interest.id, it_data)
               .then((new_It) => {
                    repIts.push(new_It.data);
               });
          }
          return repIts;
     };

     const [existingLanguages, setExistingLanguages] = React.useState<Record<string, any>[]>([]);
     const getLanguages = async (ids:string[]) => {
          const resp = await getLanguagesByUserId(ids);
          setExistingLanguages(resp.data);
     };
     const createUpdateLanguages = async (languages: Record<string, any>[], isEdit?: boolean) => {
          const repLgs:string[] = [];
          if (!isEdit) {
               // for (const lg of languages) {
                    const lg_data = languages.map((l: Record<string, any>) => ({
                         name: l.name,
                         level: l.level
                    }));
                    const resp = await createLanguageByUserId(lg_data);
                    resp.data.map((id:string) => {
                         repLgs.push(id);
                    });
               // }
          } else {
               for (const lg of languages) {
                    const lg_data = lg.meta_data.map((l: Record<string, any>) => ({
                         name: l.name,
                         level: l.level
                    }));
                    await updateLanguageById(lg.id, lg_data)
                    .then((new_Lg) => {
                         repLgs.push(new_Lg.data);
                    });
               }
          }
          return repLgs;
     };

     const [existingXPs, setExistingXPs] = React.useState<Record<string, any>[]>([]);
     const getXPs = async (ids?:string[]) => {
          if (!Array.isArray(ids)) return;
          
          const resp = await getExperiencesById(ids);
          setExistingXPs(resp.data);
     };     
     const createUpdateXPs = async (XPs: Record<string, any>[], isEdit?: boolean) => {
          const repXPs:string[] = [];
          if (!isEdit) {
               for (const xp of XPs) {
                    const xp_data:ExperienceData = {
                         title: xp.title,
                         company: xp.company,
                         location: xp.location,
                         start_date: xp.start_date,
                         end_date: xp.end_date,
                         description: xp.description,
                         is_current: xp.is_current,
                    };
                    await createExperienceById(xp_data)
                    .then((newXP) => {
                         repXPs.push(newXP.data);
                    });
               }
          } else {
               for (const xp of XPs) {
                    const xp_data:ExperienceData = {
                         title: xp.title,
                         company: xp.company,
                         location: xp.location,
                         start_date: xp.start_date,
                         end_date: xp.end_date,
                         description: xp.description,
                         is_current: xp.is_current,
                    };
                    await updateExperienceById(xp.id, xp_data)
                    .then((new_XP) => {
                         repXPs.push(new_XP.data);
                    });
               }
          }
          return repXPs;
     };

     const [existingAwards, setExistingAwards] = React.useState<Record<string, any>[]>([]);
     const getAwards = async (ids?:string[]) => {
          if (!Array.isArray(ids)) return;

          const resp = await getAwardsById(ids);
          setExistingAwards(resp.data);
     };     
     const createUpdateAwards = async (aws: Record<string, any>[], isEdit?: boolean) => {
          const repAws:string[] = [];
          if (!isEdit) {
               for (const aw of aws) {
                    const aw_data:AwardData = {
                         title: aw.title,
                         issuer: aw.issuer,
                         obtaining_date: aw.obtaining_date,
                         description: aw.description,
                         url: aw.url,
                    };
                    await createAwardById(aw_data)
                    .then((newAw) => {
                         repAws.push(newAw.data);
                    });
               }
          } else {
               for (const aw of aws) {
                    const aw_data:AwardData = {
                         title: aw.title,
                         issuer: aw.issuer,
                         obtaining_date: aw.obtaining_date,
                         description: aw.description,
                         url: aw.url,
                    };
                    await updateAwardById(aw.id, aw_data)
                    .then((new_aw) => {
                         repAws.push(new_aw.data);
                    });
               }
          }
          return repAws;
     };

     const [existingReferences, setExistingReferences] = React.useState<Record<string, any>[]>([]);
     const getReferences = async (ids?:string[]) => {
          if (!Array.isArray(ids)) return;

          const resp = await getReferencesById(ids);
          setExistingReferences(resp.data);
     };     
     const createUpdateReferences = async (refs: Record<string, any>[], isEdit?: boolean) => {
          const repRefs:string[] = [];
          if (!isEdit) {
               for (const ref of refs) {
                    const ref_data:ReferenceData = {
                         name: ref.name,
                         title: ref.title,
                         structure: ref.structure,
                         contact: ref.contact,
                    };
                    await createReferenceById(ref_data)
                    .then((newRef) => {
                         repRefs.push(newRef.data);
                    });
               }
          } else {
               for (const ref of refs) {
                    const ref_data:ReferenceData = {
                         name: ref.name,
                         title: ref.title,
                         structure: ref.structure,
                         contact: ref.contact,
                    };
                    await updateReferenceById(ref.id, ref_data)
                    .then((new_ref) => {
                         repRefs.push(new_ref.data);
                    });
               }
          }
          return repRefs;
     };

     const [existingEngagements, setExistingEngagements] = React.useState<Record<string, any>[]>([]);
     const getEngagements = async (engsId?: string[]) => {
          if (!Array.isArray(engsId)) return;

          const resp = await getEngagementsById(engsId);
          setExistingEngagements(resp.data);
     };
     const createUpdateEngagements = async (engs: Record<string, any>[], isEdit?: boolean) => {
          const repEngs:string[] = [];
          if (!isEdit) {
               for (const eng of engs) {
                    const eng_data:EngagementData = {
                         title: eng.title,
                         organization: eng.organization,
                         role: eng.role,
                         type: eng.type,
                         startDate: eng.startDate,
                         endDate: eng.endDate,
                         description: eng.description,
                         isOngoing: eng.isOngoing,
                         url: eng.url,
                    };
                    await createEngagementById(eng_data)
                    .then((newEng) => {
                         repEngs.push(newEng.data);
                    });
               }
          } else {
               for (const eng of engs) {
                    const eng_data:EngagementData = {
                         title: eng.title,
                         organization: eng.organization,
                         role: eng.role,
                         type: eng.type,
                         startDate: eng.startDate,
                         endDate: eng.endDate,
                         description: eng.description,
                         isOngoing: eng.isOngoing,
                         url: eng.url,
                    };
                    await updateEngagementById(eng.id, eng_data)
                    .then((new_Eng) => {
                         repEngs.push(new_Eng.data);
                    });
               }
          }
          return repEngs;
     };

     const [existingEducation, setExistingEducation] = React.useState<Record<string, any>[]>([]);
     const getEducation = async (ids?:string[]) => {
          if (!Array.isArray(ids)) return;

          const resp = await getEducationsById(ids);
          setExistingEducation(resp.data);
     };
     const createUpdateEducation = async (eds: Record<string, any>[], isEdit?: boolean) => {
          const repEd:string[] = [];
          if (!isEdit) {
               for (const ed of eds) {
                    const ed_data:EducationData = {
                         is_certification: ed.is_certification,
                         school: ed.school,
                         degree: ed.degree,
                         college: ed.college,
                         location: ed.location,
                         obtaining_year: ed.obtaining_year,
                         is_current: ed.is_current,
                    };
                    await createEducationById(ed_data)
                    .then((new_ed) => {
                         repEd.push(new_ed.data);
                    });
               }
          } else {
               for (const ed of eds) {
                    const ed_data:EducationData = {
                         is_certification: ed.is_certification,
                         school: ed.school,
                         degree: ed.degree,
                         college: ed.college,
                         location: ed.location,
                         obtaining_year: ed.obtaining_year,
                         is_current: ed.is_current,
                    };
                    await updateEducationById(ed.id, ed_data)
                    .then((new_Ed) => {
                         repEd.push(new_Ed.data);
                    });
               }
          }
          return repEd;
     };  

     const [template, setTemplate] = React.useState<Record<string, any>[]>([]);
     const [colorTheme, setColorTheme] = React.useState<Record<string, any>[]>([]);
     const [structure, setStructure] = React.useState<Record<string, any>[]>([]);
     const getTemplateColorThemeStructure = async () => {
          const respTemplate = await getTemplate("resume");
          setTemplate(respTemplate);
          const respColorTheme = await getColorTheme();
          setColorTheme(respColorTheme);
          const respStructure = await getStructure();
          setStructure(respStructure);
     };

     const [resume, setResume] = React.useState<Record<string, any>>({});
     const getResume = async () =>{
          let resp = await getResumesById(spaceId, id);
          setResume(resp.data && resp.data[0]);
     }; 

     const [space, setSpace] = React.useState<Record<string, any>>({})
     const getSpace = async () =>{
          let resp;
          resp = await getSpacesById(spaceId, undefined);
          const currentSpace = Array.isArray(resp.data) ? resp.data[0] : resp.data;
          setSpace(currentSpace);
          return currentSpace;
     };

     const handleRsClose = () =>{
          setInfos({isPublic:false} as InfosData);
          setTemplateId("");
          setColorThemeId("");
          setNewSkills([]);
          setNewProjects([]);
          setNewLanguages({});
          setNewXPs([]);
          setNewProjects([]);
          setNewEducation([]);
          setNewAwards([]);
          setNewEngagements([]);
          setNewReferences([]);
          setNewInterest({id: crypto.randomUUID(), meta_data: []});
          setAddedPrevProjects([]);
          setCurrentParticipant("");
          setCurrentSkill("");
          setCurrentInterest("");
     };

     const buildPreviewResumeData = (): ResumeRenderData => ({
          id: resume?.id || id || "preview",
          structure: (
               structure.find(t => t.id === (structureId || resume?.structure_id))?.value ||
               structure.find(t => t.value === structureSelected || t.label === structureSelected)?.value ||
               "professional"
          ) as ResumeRenderData["structure"],
          template: (
               template.find(t => t.id === (templateId || resume?.template_id))?.slug ||
               "modern"
          ) as ResumeRenderData["template"],
          colorTheme: colorTheme.find(t => t.id === (colorThemeId || resume?.theme_id))?.name || "ocean-blue",
          profile: {
               firstName: infos.firstName || "",
               lastName: infos.lastName || "",
               headline: infos.title || "",
               summary: infos.bio || "",
               email: infos.email || "",
               phone: infos.tel || "",
               location: infos.location || "",
               website: infos.web || "",
               social_links: {
                    linkedIn: infos.linkedIn || "",
                    gitHub: infos.gitHub || "",
               },
          },
          experiences: newXPs.map((xp) => ({
               id: xp.id || xp.keyId || crypto.randomUUID(),
               company: xp.company || "",
               location: xp.location || "",
               title: xp.title || "",
               startDate: xp.start_date || undefined,
               endDate: xp.end_date || undefined,
               isCurrent: xp.is_current || false,
               description: xp.description || "",
          })),
          educations: newEducation.map((item) => ({
               id: item.id || item.keyId || crypto.randomUUID(),
               school: item.school || item.college || "",
               degree: item.degree || "",
               startDate: item.start_date || undefined,
               endDate: item.end_date || item.obtaining_year || undefined,
               isCurrent: item.is_current ?? item.is_curent ?? false,
               isCertification: item.is_certification || false,
          })),
          skills: newSkills.map((sk) => ({
               id: sk.id || sk.keyId || crypto.randomUUID(),
               name: sk.name || "",
               type: sk.type || "hard",
               level: sk.level || 0.1,
               features: sk.features || "",
               category: sk.category || "",
          })),
          awards: newAwards.map((aw) => ({
               id: aw.id || aw.keyId || crypto.randomUUID(),
               title: aw.title || "",
               issuer: aw.issuer || "",
               description: aw.description || "",
               obtaining_date: aw.obtaining_date || new Date(),
          })),
          interests: [...(newInterest.meta_data || [])],
          projects: [...addedPrevProjects, ...newProjects].map((prj) => ({
               id: prj.id || prj.keyId || crypto.randomUUID(),
               title: prj.title || "",
               description: prj.description || "",
               url: prj.url || prj.link || "",
          })),
          reference: newReferences.map((ref) => ({
               id: ref.id || ref.keyId || crypto.randomUUID(),
               name: ref.name || "",
               title: ref.title || "",
               structure: ref.structure || "",
               contact: ref.contact || "",
          })),
          engagements: newEngagements.map((eng) => ({
               id: eng.keyId || eng.id || crypto.randomUUID(),
               title: eng.title || "",
               description: eng.description || "",
               organization: eng.organization || "",
               role: eng.role || "",
               type: eng.type || "other",
               startDate: eng.startDate || eng.start_date || undefined,
               endDate: eng.endDate || eng.end_date || undefined,
               isOngoing: eng.isOngoing ?? eng.is_current ?? false,
               url: eng.url || "",
          })),
     });

     const updateResume = async () => {
          // 1. VALIDATIONS (avant le chargement pour ne pas perdre le formulaire)
          if ((!newSkills || newSkills.length === 0)) {
               toast.error("Veuillez remplir le champs Compétences min (3) !");
               return;
          }
          if ((!newProjects || newProjects.length === 0) && (!addedPrevProjects || addedPrevProjects.length === 0)) {
               toast.error("Veuillez remplir le champs Projets Réalisés min (1) !");
               return;
          }

          setLoading(true);
          
          const loadingToast = toast.loading("Création du CV...");
          
          try {
               // 2. GÉRER LE PROFIL
               let profil_Id: string;            
               const p = {
                    id:existingProfil.id,
                    first_name:existingProfil.first_name, 
                    last_name:existingProfil.last_name,
                    headline:existingProfil.headline , 
                    bio:existingProfil.bio , 
                    email:existingProfil.email , 
                    phone:existingProfil.phone , 
                    location:existingProfil.location , 
                    website:existingProfil.website, 
                    social_links: {
                         github:existingProfil.social_links.github, 
                         linkedin:existingProfil.social_links.linkedin, 
                         twitter:existingProfil.social_links.twitter
                    },  
                    availability:existingProfil.availability
               };
               const i = {
                    id:existingProfil.id,
                    first_name: infos.firstName,
                    last_name: infos.lastName,
                    headline: infos.title,
                    bio: infos.bio,
                    email: infos.email,
                    phone: infos.tel,
                    location:infos.location,
                    website: infos.web,
                    social_links:{
                         github: infos.gitHub,
                         linkedin: infos.linkedIn,
                         twitter: infos.twitterX
                    },
                    availability: infos.availability,
               };
               if (JSON.stringify(p) !== JSON.stringify(i)) {
                    const profilLoading = toast.loading("Mise à jour du profil...");
                    const profilResp = await createUpdateProfil(i);
                    profil_Id = profilResp;
                    toast.dismiss(profilLoading);
                    toast.success("Profil modifié avec succès !");
               } else {
                    profil_Id = resume?.profil_Id;
               }          

               // 3. PRÉPARER LES EXPÉRIENCES
               let xps_Ids: string[] = [];
               if (newXPs.length > 0) {
                    // Expériences existantes modifiées
                    const XPsToUpdate = newXPs.filter(nxp => 
                         existingXPs.some(xp => xp.id === nxp.id && JSON.stringify(xp) !== JSON.stringify(nxp))
                    );
                    // Expériences existantes non modifiées
                    const XPsToKeep = newXPs.filter(nxp => 
                         existingXPs.some(xp => xp.id === nxp.id) 
                         && !XPsToUpdate.find(xpu => xpu.id === nxp.id)
                    );

                    // NOUVELLES Expériences (n'existent pas encore)
                    const XPsToCreate = newXPs.filter(nxp => 
                         !existingXPs.some(xp => xp.id === nxp.id)
                    );
                    
                    let updatedIds: string[] = [];
                    let createdIds: string[] = [];
                    
                    let XPsLoading;                         
                    if (XPsToUpdate.length > 0 || XPsToCreate.length > 0) {
                         XPsLoading = toast.loading("Enregistrement de(s) expériences(s)...");
                    }

                    if (XPsToUpdate.length > 0) {
                         updatedIds = await createUpdateXPs(XPsToUpdate, true);
                    }
                    
                    if (XPsToCreate.length > 0) {
                         createdIds = await createUpdateXPs(XPsToCreate);
                    }
                    
                    xps_Ids = [...updatedIds, ...createdIds, ...XPsToKeep.map(s => s.id)];
                    if (XPsToUpdate.length > 0 || XPsToCreate.length > 0) {
                         toast.dismiss(XPsLoading);
                         toast.success("Expériences(s) enregistré(s)!");
                    }
               }

               // 4. PRÉPARER LES COMPÉTENCES
               let educations_Ids: string[] = [];
               if (newEducation.length > 0) {
                    // Formations existantes modifiées
                    const educsToUpdate = newEducation.filter(ned => 
                         existingEducation.some(ed => ed?.id === ned.id && JSON.stringify(ed) !== JSON.stringify(ned))
                    );
                    // Formations existantes non modifiées
                    const educsToKeep = newEducation.filter(ned => 
                         existingEducation.some(ed => ed?.id === ned.id && JSON.stringify(ed) === JSON.stringify(ned))
                    );

                    // NOUVELLES Formations (n'existent pas encore)
                    const educsToCreate = newEducation.filter(ned => 
                         !existingEducation.some(ed => ed?.id === ned.id)
                    );
                    
                    let updatedIds: string[] = [];
                    let createdIds: string[] = [];
                    
                    let skillsLoading;                         
                    if (educsToUpdate.length > 0 || educsToCreate.length > 0) {
                         skillsLoading = toast.loading("Enregistrement de(s) formation(s)...");
                    }

                    if (educsToUpdate.length > 0) {
                         updatedIds = await createUpdateEducation(educsToUpdate, true);
                    }
                    
                    if (educsToCreate.length > 0) {
                         createdIds = await createUpdateEducation(educsToCreate);
                    }
                    
                    educations_Ids = [...updatedIds, ...createdIds, ...educsToKeep.map(s => s.id)];
                    if (educsToUpdate.length > 0 || educsToCreate.length > 0) {
                         toast.dismiss(skillsLoading);
                         toast.success("Formation(s) enregistrée(s)!");
                    }
               }

               // 5. PRÉPARER LES COMPÉTENCES
               let skills_Ids: string[] = [];
               if (newSkills.length > 0) {
                    // Compétences existantes modifiées
                    const skillsToUpdate = newSkills.filter(s => 
                         existingSkills.some(es => es.id === s.id && JSON.stringify(es) !== JSON.stringify(s))
                    );
                    // Compétences existantes non modifiées
                    const skillsToKeep = newSkills.filter(s => 
                         existingSkills.some(es => es.id === s.id) 
                         && !skillsToUpdate.find(su => su.id === s.id)
                    );

                    // NOUVELLES compétences (n'existent pas encore)
                    const skillsToCreate = newSkills.filter(s => 
                         !existingSkills.some(es => es.id === s.id)
                    );
                    
                    let updatedIds: string[] = [];
                    let createdIds: string[] = [];
                    
                    let skillsLoading;                         
                    if (skillsToUpdate.length > 0 || skillsToCreate.length > 0) {
                         skillsLoading = toast.loading("Enregistrement de(s) compétence(s)...");
                    }

                    if (skillsToUpdate.length > 0) {
                         updatedIds = await createUpdateSkills(skillsToUpdate, true);
                    }
                    
                    if (skillsToCreate.length > 0) {
                         createdIds = await createUpdateSkills(skillsToCreate);
                    }
                    
                    skills_Ids = [...updatedIds, ...createdIds, ...skillsToKeep.map(s => s.id)];
                    if (skillsToUpdate.length > 0 || skillsToCreate.length > 0) {
                         toast.dismiss(skillsLoading);
                         toast.success("Compétence(s) enregistré(s)!");
                    }
               }

               // 6. PRÉPARER LES LANGUES
               let languages_Ids: string[] = [];
               if (newLanguages.length > 0) {
                    let updatedIds: string[] = [];
                    let createdIds: string[] = [];
                                         
                    const langToUpdate = newLanguages.filter((nlg: Record<string, any>) => 
                         existingLanguages.some(lg => lg.name === nlg.name && lg.level !== nlg.level)
                    );
                    const langToKeep = newLanguages.filter((nlg: Record<string, any>) =>
                         existingLanguages.some(lg => lg.name === nlg.name && lg.level === nlg.level)
                    );
                    const langToCreate = newLanguages.filter((nlg: Record<string, any>) =>
                         !existingLanguages.some(lg => lg.name === nlg.name)
                    );
                    let languagesLoading; 
                    
                    if (langToUpdate.length > 0 || langToCreate.length > 0) {
                         languagesLoading = toast.loading("Enregistrement de(s) langue(s)...");
                         updatedIds = await createUpdateLanguages(langToUpdate, true);
                         createdIds = await createUpdateLanguages(langToCreate);
                    } else {
                         languages_Ids = [...langToKeep.map((lang:Record<string, any>)=> lang.id)];
                    }
                    
                    languages_Ids = [...updatedIds, ...createdIds, ...langToKeep.map((lang:Record<string, any>)=> lang.id)];
                    if (updatedIds.length > 0) {
                         toast.dismiss(languagesLoading);
                         toast.success("Langue(s) enregistrée(s)!");
                    }
               }

               // 7. PRÉPARER LES DISTINCTIONS
               let awards_Ids: string[] = [];
               if (newAwards.length > 0) {
                    // Distinctions existantes modifiées
                    const awsToUpdate = newAwards.filter(naw => 
                         existingAwards.some(aw => aw.id === naw.id && JSON.stringify(aw) !== JSON.stringify(naw))
                    );
                    // Distinctions existantes non modifiées
                    const awsToKeep = newAwards.filter(naw => 
                         existingAwards.some(aw => aw.id === naw.id) 
                         && !awsToUpdate.find(awu => awu.id === naw.id)
                    );

                    // NOUVELLES Distinctions (n'existent pas encore)
                    const awsToCreate = newAwards.filter(naw => 
                         !existingAwards.some(aw => aw.id === naw.id)
                    );
                    
                    let updatedIds: string[] = [];
                    let createdIds: string[] = [];
                    
                    let awsLoading;                         
                    if (awsToUpdate.length > 0 || awsToCreate.length > 0) {
                         awsLoading = toast.loading("Enregistrement de(s) distinction(s)...");
                    }

                    if (awsToUpdate.length > 0) {
                         updatedIds = await createUpdateAwards(awsToUpdate, true);
                    }
                    
                    if (awsToCreate.length > 0) {
                         createdIds = await createUpdateAwards(awsToCreate);
                    }
                    
                    awards_Ids = [...updatedIds, ...createdIds, ...awsToKeep.map(aw => aw.id)];
                    if (awsToUpdate.length > 0 || awsToCreate.length > 0) {
                         toast.dismiss(awsLoading);
                         toast.success("Distinction(s) enregistré(s)!");
                    }               
               }

               // 8. PRÉPARER LES CENTRES D'INTÉRÊT
               let interests_Ids: string[] = [];
               if (newInterest.meta_data.length > 0) {
                    const currentResume = resume;
                    // Centres d'Intérêt modifiés ou créés
                    const intsToUpdate = existingInterests.some(int => int.id === newInterest.id && JSON.stringify(int.meta_data) !== JSON.stringify(newInterest.meta_data)) ? newInterest : null;
                    const intsToCreate = !existingInterests.some(int => int.id === newInterest.id) ? newInterest : null;
                    
                    let updateIds: string[] = [];
                    let createdIds: string[] = [];
                    
                    let intsLoading;                         
                    if (intsToUpdate || intsToCreate) {
                         intsLoading = toast.loading("Enregistrement de(s) centre(s) d'intérêt...");
                    }

                    if (intsToUpdate) {
                         updateIds = await createUpdateInterests(intsToUpdate, true);
                    }
                    if (intsToCreate) {
                         createdIds = await createUpdateInterests(intsToCreate);
                    }
                    
                    interests_Ids = [...updateIds, ...createdIds];
                    if (!intsToUpdate && !intsToCreate ) interests_Ids = [...(currentResume?.meta_data.interestsId || [])];
                    
                    if (intsToUpdate || intsToCreate) {
                         toast.dismiss(intsLoading);
                         toast.success("Centre(s) d'intérêt enregistré(s)!");
                    }                    
               }

               // 9. PRÉPARER LES REFERENCES
               let references_Ids: string[] = [];
               if (newReferences.length > 0) {
                    // references existantes modifiées
                    const refsToUpdate = newReferences.filter(eng => existingReferences.some(e => e.id === eng.id && JSON.stringify(e) !== JSON.stringify(eng)));
                    // References existants non modifiés
                    const refsToKeep = newReferences.filter(eng => existingReferences.some(e => e.id === eng.id && JSON.stringify(e) === JSON.stringify(eng)));
                    // NOUVEAUX References (n'existent pas encore)
                    const refsToCreate = newReferences.filter(eng => !existingReferences.some(e => e.id === eng.id));

                    // Mettre à jour les References existants
                    if (refsToUpdate.length > 0) {
                         references_Ids = [...references_Ids, ...await createUpdateReferences(refsToUpdate, true)];
                    }

                    // Créer les nouveaux References
                    if (refsToCreate.length > 0) {
                         references_Ids = [...references_Ids, ...await createUpdateReferences(refsToCreate)];
                    }

                    // Ajouter les engagements existants non modifiés
                    references_Ids = [...references_Ids, ...refsToKeep.map(e => e.id)];
               }   

               // 10. PRÉPARER LES ENGAGEMENTS
               let engagements_Ids: string[] = [];
               if (newEngagements.length > 0) {
                    // Engagements existants modifiés
                    const engsToUpdate = newEngagements.filter(eng => existingEngagements.some(e => e.id === eng.id && JSON.stringify(e) !== JSON.stringify(eng)));
                    // Engagements existants non modifiés
                    const engsToKeep = newEngagements.filter(eng => existingEngagements.some(e => e.id === eng.id && JSON.stringify(e) === JSON.stringify(eng)));
                    // NOUVEAUX Engagements (n'existent pas encore)
                    const engsToCreate = newEngagements.filter(eng => !existingEngagements.some(e => e.id === eng.id));

                    // Mettre à jour les engagements existants
                    if (engsToUpdate.length > 0) {
                         engagements_Ids = [...engagements_Ids, ...await createUpdateEngagements(engsToUpdate, true)];
                    }

                    // Créer les nouveaux engagements
                    if (engsToCreate.length > 0) {
                         engagements_Ids = [...engagements_Ids, ...await createUpdateEngagements(engsToCreate)];
                    }

                    // Ajouter les engagements existants non modifiés
                    engagements_Ids = [...engagements_Ids, ...engsToKeep.map(e => e.id)];
               }  

               // 11. PRÉPARER LES PROJETS
               let projectsIds: string[] = addedPrevProjects.map(p => p.id);
               if (newProjects.length > 0) {
                    const createdProjectIds = await createProjects(newProjects);
                    projectsIds = [...projectsIds, ...createdProjectIds];
               }

               // 12. METTRE À JOUR LE CV  
               
               // helper pour merger sans doublons (existants d'abord, puis ajouts uniques)
               const mergeIds = (existing: string[] | undefined, additions: string[] | undefined) => {
                    const exist = Array.isArray(existing) ? existing : [];
                    const add = Array.isArray(additions) ? additions : [];
                    const set = new Set<string>(exist);
                    for (const id of add) if (!set.has(id)) set.add(id);
                    return Array.from(set);
               };

               const resume_meta_data = resume?.meta_data || {};

               const resume_data: ResumeData = {
                    is_published: infos?.isPublic,
                    is_main_resume: true,
                    title: infos?.docTitle,
                    slug: generateSlug(infos?.docTitle),
                    description: infos?.description || "",
                    profil_Id: profil_Id,
                    structure_id: structureId,
                    template_id: templateId || resume?.template_id,
                    theme_id: colorThemeId || resume?.color_themeId,
                    meta_data: {
                         skillsId: mergeIds(resume_meta_data.skillsId, skills_Ids),
                         projectsId: mergeIds(resume_meta_data.projectsId, projectsIds),
                         experiencesId: mergeIds(resume_meta_data.experiencesId, xps_Ids),
                         educationsId: mergeIds(resume_meta_data.educationsId, educations_Ids),
                         interestsId: mergeIds(resume_meta_data.interestsId, interests_Ids),
                         awardsId: mergeIds(resume_meta_data.awardsId, awards_Ids),                         
                         referencesId: mergeIds(resume_meta_data.referencesId, references_Ids),                         
                         engagementsId: mergeIds(resume_meta_data.engagementsId, engagements_Ids),
                         languagesId: mergeIds(resume_meta_data.languagesId, languages_Ids),
                    }
               };
               
               const result = await updateResumeById(id, resume_data);
               

               if (result) {
                    // mise à jour des ids de meta_data et de resume_id du space 
                    const md = space?.meta_data || {};
                    const newMeta = {
                         ...md,
                         skillsId: mergeIds(md.skillsId, skills_Ids),
                         projectsId: mergeIds(md.projectsId, projectsIds),
                         experiencesId: mergeIds(md.experiencesId, xps_Ids),
                         educationsId: mergeIds(md.educationsId, educations_Ids),
                         interestsId: mergeIds(md.interestsId, interests_Ids),
                         awardsId: mergeIds(md.awardsId, awards_Ids),
                         referencesId: mergeIds(md.referencesId, references_Ids),
                         engagementsId: mergeIds(md.engagementsId, engagements_Ids),
                         languagesId: mergeIds(md.languagesId, languages_Ids),
                    };

                    await updateSpaceById(spaceId, {name:space.name, goal:space.goal, profil_id:space.profil_id, portfolio_id:space.portfolio_id, resume_id: result.data, meta_data: newMeta});

                    // Régénérer le PDF stocké pour qu'il corresponde au CV enregistré (le lien recruteur reste le même).
                    try {
                         const storage: StoredPdfResult = await generateAndStoreResumePdf(
                              {
                                   id,
                                   firstName: infos.firstName,
                                   lastName: infos.lastName,
                              },
                              buildPreviewResumeData()
                         );
                         if (storage.storagePath && storage.storagePath !== resume?.storage_path) {
                              await updateResumeById(id, { storage_path: storage.storagePath });
                         }
                    } catch (pdfError) {
                         console.error("Erreur lors de la mise à jour du PDF :", pdfError);
                         toast.warning("CV modifié, mais le PDF n'a pas pu être mis à jour.");
                    }
                    
                    toast.success("CV modifié avec succès !");
               } else {
                    toast.error("Erreur lors de la mise à jour du CV");
               }

          } catch (error) {
               console.error("Erreur resume: \n", error);
               toast.error("Une erreur est survenue");
          } finally {
               // 7. RAFRAÎCHIR LES DONNÉES               
               toast.dismiss(loadingToast);
               setLoading(false);
               handleRsClose();
               router.push(`/spaces/${spaceId}`)
          }
     };

     const assitRequest = async (payload: WandSubmit) => {
          if (!payload) return;

          const assitLoad = toast.loading("Traitement en cours...");

          try {               
               // 1. préparation des données de notre route

               const data_2:AssistRequest = {
                    spaceId: spaceId, 
                    task: payload.task, 
                    targetTitle: undefined,
                    targetType: payload.targetType, 
                    targetId: undefined, 
                    input: {
                         userRequest: payload.text
                    }
               };

               // 2. appel de la route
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

               toast.update(assitLoad, { 
                    render: "Dernière ligne droite...", 
                    type: "default", 
                    isLoading: true, 
                    autoClose: 3000, 
               });

               // 3. récupérer le résultat de la requête et le sauvegarder
               const genData:AIGenerationSuccess = await resp.json();

               if (!resp.ok) {
                    throw new Error((genData as { error?: string }).error || "Erreur lors de la génération IA.");
               }

               const suggs = Array.isArray(genData.result.suggestions) ? genData.result.suggestions[0] : genData.result.suggestions;
               
               setAIAssistResponse({generationId: genData.generationId, task:payload.task, suggestion:suggs})
               
               toast.update(assitLoad, { 
                    render: "Votre requête a été bien traitée", 
                    type: "success", 
                    isLoading: false, 
                    autoClose: 3000 ,
               });
          } catch (error) {
               toast.update(assitLoad, { 
                    render: "Votre requête n'a pas pu être traitée", 
                    type: "error", 
                    isLoading: false, 
                    autoClose: 3000, 
               });
          } finally {
               setIsOpen(prev => Object.keys(prev).reduce((acc, key) => ({...acc, [key]: false}), {} as Record<string, boolean>));
               setAiLoading(prev => Object.keys(prev).reduce((acc, key) => ({...acc, [key]: false}), {} as Record<string, boolean>));
          }          
     };

     const updateAssistResponseStatut = async (id:string, idx:number, applied:boolean) => {
               
          setLoading(true)

          try {
               await updateAiGenerationById(
                    id,
                    {
                         space_id: spaceId,
                         conversation_id: undefined,
                         meta_data:{
                              idx: idx,
                              applied: applied
                         }
                    }
               )
          } catch (error) {
               console.error("erreur de mise à jour du statut de géneration\n", error instanceof Error ? error.message : "")
          } finally {
               setLoading(false)
          }
     };

     React.useEffect(() => {
          if (isLoading) return;

          if (!isAuthenticated || !user?.id) {
               router.replace("/");
               return;
          }

          const checkAccess = async () => {
               const res = await getSpacesById(spaceId, undefined);
               const currentSpace = Array.isArray(res.data) ? res.data[0] : res.data;

               if (!currentSpace?.resume_id) {
                    // déjà un cv sur cet espace → on bloque l’accès à la création
                    router.replace(`/spaces/${spaceId}`);
                    return;
               }

               setAuthorized(true);
          };

          checkAccess();
     }, [isAuthenticated, isLoading, user?.id, spaceId, router]);

     React.useEffect(() => {          
          if (!user?.id) return;

          const load_data = async () => {
               setLoading(true);
               try {
                    // let meta_data:Record<string, any> = {};
                    const meta_data = await getSpace().then(data => data?.meta_data as Record<string, any>);
                    
                    await Promise.all([
                         getResume(),
                         getProfil(),
                         getSkills(meta_data.skillsId ? meta_data.skillsId : []),
                         getEducation(meta_data.educationsId ? meta_data.educationsId : []),
                         getAwards(meta_data.awardsId ? meta_data.awardsId : []),
                         getReferences(meta_data.referencesId ? meta_data.referencesId : []),
                         getEngagements(meta_data.engagementsId ? meta_data.engagementsId : []),
                         getXPs(meta_data.experiencesId ? meta_data.experiencesId : []),
                         getLanguages(meta_data.languagesId ? meta_data.languagesId : []),
                         getInterests(meta_data.interestsId ? meta_data.interestsId : []),
                         getProjects(meta_data.projectsId && Array.isArray(meta_data.projectsId) ? meta_data.projectsId : []),
                         getTemplateColorThemeStructure()
                    ]);
               } catch (error) {
                    toast.error("Erreur de chargement initial");
                    console.error("Erreur de chargement initial :", error);
               } finally {
                    setLoading(false);
               }
          };
          load_data();

          if (typeof window === "undefined") return;

          const onStorage = (e: StorageEvent) => {
               if (e.key === "vault:updated" && user?.id) {
                    console.log('storage event reçu, user ok → getSpace');
                    load_data();
               }
          };

          let bc: BroadcastChannel | null = null;
          if ("BroadcastChannel" in window) {
               bc = new BroadcastChannel("vault_channel");
               bc.onmessage = (m) => {
                    if (m?.data === "vault:updated" && user?.id) {
                         console.log('BC message reçu, user ok → reload data');
                         load_data();
                    } else {
                         console.warn('BC message reçu mais user non défini ou data ≠ updated, user:', user ? true : false);
                    }
               };
          }

          // window.addEventListener("storage", onStorage);

          return () => {
               if (bc) bc.close();
               // window.removeEventListener("storage", onStorage);
          };
     },[user?.id, spaceId]);

     React.useEffect(() => {
          setTemplateId(resume.template_id || "");
          setTemplateSelected(template.find(t=> t.id === resume.template_id)?.name || "");
          setStructureId(resume.structure_id || "");
          setStructureSelected(structure.find(t=> t.id === resume.structure_id)?.label || "");
          setColorThemeId(resume.theme_id || "");
          setNewSkills([...(existingSkills || [])]);
          setAddedPrevProjects([...(projects || [])]);
          setNewAwards([...(existingAwards || [])]);
          setNewEngagements([...(existingEngagements || [])]);
          setNewEducation([...(existingEducation || [])]);
          setNewXPs([...(existingXPs || [])]);
          setNewInterest({...(existingInterests[0] || {id:crypto.randomUUID(), meta_data:[]})});

          if (resume && existingProfil && JSON.stringify(existingProfil) !== JSON.stringify({}) ) {
               setInfos({
                    ...infos, 
                    docTitle: resume.title,
                    description:resume.description,
                    firstName:existingProfil.first_name, 
                    lastName:existingProfil.last_name,
                    title:existingProfil.headline , 
                    bio:existingProfil.bio , 
                    email:existingProfil.email , 
                    tel:existingProfil.phone , 
                    location:existingProfil.location , 
                    web:existingProfil.website, 
                    gitHub:existingProfil.social_links.github, 
                    linkedIn:existingProfil.social_links.linkedin, 
                    twitterX:existingProfil.social_links.twitter,  
                    availability:existingProfil.availability,
                    isPublic:resume.is_published
               })
          };

          // if (JSON.stringify(existingLanguages[0]) !== JSON.stringify({}) ) {
               setNewLanguages( Array.isArray(existingLanguages) ? [...existingLanguages] : []);
          // };
     },[resume, spaceId, existingProfil, existingEducation, existingEngagements, existingSkills, existingInterests, existingLanguages, projects, template, structure]);
     
     React.useEffect(() => {
          if (!navIndexRef.current) return;

          const currentSection = navIndexRef.current.childNodes[navIndex] as HTMLDivElement;
          // currentSection.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
          currentSection.click()
     },[navIndex]);

     const testSuggestion: AIAssistResponse = {
          task:"suggest",
          suggestion:{
               targetId: "9172131d-be19-455c-948c-1d99b0afb6df",
               targetType: "profile",
               field: "headline",
               text: "Engineer profile updated! Notre outil combine l’intelligence artificielle avec une simplicité presque humaine. Pas besoin d’être expert : l’IA analyse, apprend et vous accompagne avec une précision étonnante.Ce projet place l’intelligence artificielle au cœur de l’expérience utilisateur. Notre outil combine l’intelligence artificielle avec une simplicité presque humaine. Pas besoin d’être expert : l’IA analyse, apprend et vous",
               reason: "It is coherent",
               importance: "high",
               applied: false,
          },
          generationId: "gen-123",
     };

     if (isLoading) return    <div className=' w-full h-[100vh] flex justify-center items-center p-2 ' >
                                   <Loader2 size={36} strokeWidth={2} className=' text-krono-amber-400/90 animate-spin transition-all duration-300 ease ' />
                              </div>;

     return (
          <div className='theme_1 relative w-full flex flex-row items-stretch bgkrono-1000 min-hscreen' >
               <div className="absolute inset-0 h-full w-full bg-[linear-gradient(to_right,#55627034_1px,transparent_1px),linear-gradient(to_bottom,#55627034_1px,transparent_1px)] bg-size-[56px_56px] mask-[radial-gradient(ellipse_50%_90%_at_50%_50%,#000_95%,transparent_100%)] -z-50"/>
               {/* <div className="absolute inset-0 h-full w-full bg-[radial-gradient(#55627034_1.8px,transparent_1.8px)] bg-size-[22px_22px] mask-[radial-gradient(ellipse_50%_90%_at_50%_50%,#000_88%,transparent_100%)] -z-50"/>  */}
                    
               {/* Sidebar */}
               <SideBar 
                    currentSection={"spaces"}
                    ContainerClassName=" z-20"
                    SBclassName='' 
                    currentSpace={spaceId} 
               />

               <div className=' w-full h-screen flex flex-col justify-start items-center gap-10 min-[485px]:max-[960px]:p-4 p-3 text-gray-50 textkrono-10 overflow-auto scroll-auto  ' >
               
                    <div className=' shrink-0 w-full h-full flex flex-col justify-start items-center gap-4 relative'>
                         <div className=' w-full flex flex-row justify-between items-center gap-3 text-3xl  mt-1 '>
                              <div className=' flex justify-center items-center gap-2 uppercase text-[15px] text-cyan-400 ' >
                                   <FileText size={16} strokeWidth={1.5} />
                                   <div>Mon CV</div>
                              </div>

                         </div>

                         <div className=' w-full relative flex flex-row justify-between items-center gap-2 ' 
                              style={{scrollbarWidth: "none"}}
                         >
                              {/* Bouton précédent */}
                              <button
                                   type="button"
                                   onClick={(e)=>{
                                        e.preventDefault();
                                        setNavIndex(prev=> prev > 0 ? prev - 1 : 5);
                                   }}
                                   className={`md:hidden w-10 flex justify-center items-center absolute-left-4active:-left-7 active:-translate-x-1.5 bg-krono-navy-700/70 p-1.5 border[1.5px] borderkrono-700/90 rounded-xl z-10 transition-all duration-300 ease `}
                              >
                                   <ChevronLeft size={26} strokeWidth={3} />
                              </button>
                              
                              <div ref={navIndexRef} className=' w-full max-md:w-3/4 flex flex-row justify-start items-center gap-3 p-1.5 rounded-xl border-[1.3px] border-krono-navy-700/90 bg-krono-navy-700/50 overflow-x-auto scroll-auto snap-x snap-mandatory ' 
                                   style={{scrollbarWidth: "none"}}
                              >
                                   <button type='button' className={` flex gap-1 justify-center items-center text-center text-[14px] p-1.25 bg-krono-navy-700/50 border-[1.3px] ${rsSection === "infos" ? "border-cyan-400/85 text-cyan-400/85" : "border-transparent"} rounded-lg cursor-pointer button transition-all duration-200 ease-cubic-bezier `} 
                                        onClick={(e)=>{
                                             if (loading) return;
                                             setRsSection("infos");
                                             e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
                                        }}
                                   >
                                        <UserIcon size={16} strokeWidth={1.5} />
                                        <div>Infos</div> 
                                   </button>
                                   <button type='button' className={` flex gap-1 justify-center items-center text-center text-[14px] p-1.25 bg-krono-navy-700/50 border-[1.3px] ${rsSection === "xp" ? "border-cyan-400/85 text-cyan-400/85" : "border-transparent"} rounded-lg cursor-pointer button transition-all duration-200 ease-cubic-bezier `}
                                        onClick={(e)=>{
                                             if (loading) return;
                                             setRsSection("xp");
                                             e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
                                        }}
                                   >
                                        <Briefcase size={16} strokeWidth={1.6} />
                                        <div>Expériences</div>
                                   </button>
                                   <button type='button' className={` flex gap-1 justify-center items-center text-center text-[14px] p-1.25 bg-krono-navy-700/50 border-[1.3px] ${rsSection === "education" ? "border-cyan-400/85 text-cyan-400/85" : "border-transparent"} rounded-lg cursor-pointer button transition-all duration-200 ease-cubic-bezier`}
                                        onClick={(e)=>{
                                             if (loading) return;
                                             setRsSection("education");
                                             e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
                                        }}
                                   >
                                        <GraduationCap size={16} strokeWidth={1.6} />
                                        <div>Formation</div>
                                   </button>
                                   <button type='button' className={` flex gap-1 justify-center items-center text-center text-[14px] p-1.25 bg-krono-navy-700/50 border-[1.3px] ${rsSection === "skills" ? "border-cyan-400/85 text-cyan-400/85" : "border-transparent"} rounded-lg cursor-pointer button transition-all duration-200 ease-cubic-bezier `} 
                                        onClick={(e)=>{
                                             if (loading) return;
                                             setRsSection("skills");
                                             e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
                                        }}
                                   >
                                        <Wrench size={18} strokeWidth={1.6} />
                                        <div>Compétences</div> 
                                   </button>                                              
                                   <button type='button' className={` flex gap-1 justify-center items-center text-center text-[14px] p-1.25 bg-krono-navy-700/50 border-[1.3px] ${rsSection === "extras" ? "border-cyan-400/85 text-cyan-400/85" : "border-transparent"} rounded-lg cursor-pointer button transition-all duration-200 ease-cubic-bezier `} 
                                        onClick={(e)=>{
                                             if (loading) return;
                                             setRsSection("extras");
                                             e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
                                        }}
                                   >
                                        <Award size={16} strokeWidth={1.5} />
                                        <div>Extras</div>
                                   </button>                                              
                                   <button type='button' className={` flex gap-1 justify-center items-center text-center text-[14px] p-1.25 bg-krono-navy-700/50 border-[1.3px] ${rsSection === "projects" ? "border-cyan-400/85 text-cyan-400/85" : "border-transparent"} rounded-lg cursor-pointer button transition-all duration-200 ease-cubic-bezier `} 
                                        onClick={(e)=>{
                                             if (loading) return;
                                             setRsSection("projects");
                                             e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
                                        }}
                                   >
                                        <Wrench size={16} strokeWidth={1.5} />
                                        <div>Projets</div>
                                   </button>                                            
                                   <button type='button' className={` flex gap-1 justify-center items-center text-center text-[14px] p-1.25 bg-krono-navy-700/50 border-[1.3px] ${rsSection === "style" ? "border-cyan-400/85 text-cyan-400/85" : "border-transparent"} rounded-lg cursor-pointer button transition-all duration-200 ease-cubic-bezier `} 
                                        onClick={(e)=>{
                                             if (loading) return;
                                             setRsSection("style");
                                             e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
                                        }}
                                   >
                                        <Palette size={16} strokeWidth={1.5} />
                                        <div>Style</div>
                                   </button>                                            
                                   <button type='button' className={` flex gap-1 justify-center items-center text-center text-[14px] p-1.25 bg-krono-navy-700/50 border-[1.3px] ${rsSection === "preview" ? "border-cyan-400/85 text-cyan-400/85" : "border-transparent"} rounded-lg cursor-pointer button transition-all duration-200 ease-cubic-bezier `} 
                                        onClick={(e)=>{
                                             if (loading) return;
                                             setRsSection("preview");
                                             e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
                                        }}
                                   >
                                        <LayoutList size={16} strokeWidth={1.5} />
                                        <div>Aperçu</div>
                                   </button>                                            
                              </div>

                              {/* Bouton suivant */}
                              <button
                                   type="button"
                                   onClick={(e)=>{
                                        e.preventDefault();
                                        setNavIndex(prev=> prev < 5 ? prev + 1 : 0);
                                   }}
                                   className={`md:hidden w-10 flex justify-center items-center absolute-right-4active:-right-7 active:translate-x-1.5 z-10 bg-krono-navy-700/70 p-1.5 border[1.5px] borderkrono-700/90 rounded-xl transition-all duration-300 ease `}
                              >
                                   <ChevronRight size={26} strokeWidth={3} />
                              </button>  
                         </div>

                         <form 
                              onSubmit={(e)=>{
                                   e.preventDefault();
                                   updateResume();
                              }}
                              className=' shrink-0 relative w-full flex flex-col justify-between items-center gap-3 ' 
                              style={{scrollbarWidth: "none"}}
                         >
                              <div className='w-full h-[75vh] max-md:h-[80vh] bgkrono-750/40 border[1.3px] borderkrono-700/90 p-1 rounded2xl scroll-auto overflow-auto snap-y snap-mandatory ' >
                                   {rsSection === "infos" && (
                                        <div className=' flex flex-col gap-4 justify-start items-start ' >
                                             <div className=' w-full grid md:grid-cols-2 max-md:grid-cols-1 gap-4 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-3' >
                                                  <div className=' flex flex-row md:col-span-2 justify-start items-center gap-1.5 ' >
                                                       <FileText size={18} strokeWidth={2} className=' text-cyan-400/85 ' />
                                                       <div className=' text-[16px] font-medium '>Informations du CV</div>
                                                  </div>

                                                  <label htmlFor='title' 
                                                       className=' col-span-1 '>
                                                       <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span>Titre du CV</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                       <input 
                                                            type='text' 
                                                            id='title' 
                                                            placeholder='CV Ingénieur'
                                                            className=' w-full text-[15px] font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                            required
                                                            value={infos.docTitle || ""}
                                                            onChange={(e) => {
                                                                 setInfos({...infos, ["docTitle"]:e.target.value});
                                                                 const input = e.currentTarget as HTMLInputElement;
                                                                 const slug = generateSlug(e.target.value);
                                                                 checkSlugExists(slug).then(exists => {
                                                                      if (exists) {
                                                                           // setErrorBorder(docTitleRef);
                                                                           input.classList.add("border-krono-red-500/65");
                                                                           input.classList.remove("border-krono-navy-700/60");
                                                                           toast.error("Un CV avec un titre similaire existe déjà. Veuillez choisir un titre différent.");
                                                                      } else {
                                                                           // resetBorder(docTitleRef);
                                                                           input.classList.remove("border-krono-red-500/65");
                                                                           input.classList.add("border-krono-navy-700/60");
                                                                      }
                                                                 });
                                                            }} 
                                                            onBlur={(e) => {
                                                                 if (!infos.docTitle) {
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

                                                  <label htmlFor='description' 
                                                       className=' flex flex-col'>
                                                       <div className=' pl-1 mb-0.5 text-[13px] uppercase '>Description</div>
                                                       <input 
                                                            type='text'
                                                            id='description' 
                                                            placeholder='CV pour les candidatures ingé...'
                                                            className=' w-full text-[15px] font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                            // rows={5} 
                                                            value={infos.description || ""}
                                                            onChange={(e) => {
                                                                 setInfos({...infos, ["description"]:e.target.value});
                                                            }}
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       />
                                                  </label>

                                                  <div className=" flex flex-col" >
                                                       <div className=' flex gap-2 pl-1 mb-0.5 text-[13px] uppercase tracking-widest '><Shield size={18} strokeWidth={1.3} className=' text-krono-violet-500' /> Statut: Public/Privé</div>
                                                       <div className=' shrink-0 w-full flex flex-row justify-center items-center gap-4 p-px ' >
                                                            <Toggle
                                                                 checked={infos.isPublic}
                                                                 onChange={(checked) => {
                                                                      setInfos({...infos, ["isPublic"]:checked});
                                                                 }}
                                                                 disabled={loading}
                                                                 label={
                                                                      <div className=' border-[1.5px] p-1.5 rounded-xl backdrop-blur-sm border-cyan-400/75 text-cyan-400/75 '>
                                                                           {infos.isPublic
                                                                                ?<EyeIcon size={24} strokeWidth={1.5} />
                                                                                :<EyeOff size={24} strokeWidth={1.5} />
                                                                           }                                                                      
                                                                      </div>
                                                                 }
                                                            />
                                                       </div>
                                                  </div>
                                             </div>
                                             
                                             <div className=' w-full grid md:grid-cols-2 max-md:grid-cols-1 gap-4 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-3' >
                                                  <div className=' flex flex-row md:col-span-2 justify-start items-center gap-1.5 ' >
                                                       <User size={18} strokeWidth={2} className=' text-cyan-400/85 ' />
                                                       <div className=' text-[16px] font-medium '>Informations personnelles</div>
                                                  </div>
                                                  
                                                  <label htmlFor='lastName' 
                                                       className=' col-span-1 '>
                                                       <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span>Nom</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                       <input 
                                                            type='text' 
                                                            id='lastName' 
                                                            // ref={lastNameRef}
                                                            placeholder='Stark'
                                                            className=' w-full text-[15px] font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                            required
                                                            value={infos.lastName || ""}
                                                            onChange={(e) => {
                                                                 setInfos({...infos, lastName:e.target.value});
                                                                 // resetBorder(lastNameRef);
                                                            }} 
                                                            onBlur={(e) => {
                                                                 if (!infos.lastName) {
                                                                      toast.error("Veuillez remplir le champs Nom !");
                                                                      // setErrorBorder(lastNameRef);
                                                                 }
                                                            }}
                                                            // onFocus={()=>{resetBorder(lastNameRef)}}
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       />
                                                  </label>                    
                                                  
                                                  <label htmlFor='firstName' 
                                                       className=' col-span-1 '>
                                                       <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span>Prénom</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                       <input 
                                                            type='text' 
                                                            id='firstName' 
                                                            // ref={firstNameRef}
                                                            placeholder='Tony Stark'
                                                            className=' w-full text-[15px] font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                            required
                                                            value={infos.firstName || ""}
                                                            onChange={(e) => {
                                                                 setInfos({...infos, firstName:e.target.value});
                                                                 // resetBorder(firstNameRef);
                                                            }} 
                                                            onBlur={(e) => {
                                                                 if (!infos.firstName) {
                                                                      toast.error("Veuillez remplir le champs Prénom!");
                                                                      // setErrorBorder(firstNameRef);
                                                                 }
                                                            }}
                                                            // onFocus={()=>{resetBorder(firstNameRef)}}
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       />
                                                  </label>                    
                                                  
                                                  <label htmlFor='title' 
                                                       className=' col-span-1'>
                                                       <div className=' flex pl-1 mb-0.5 text-[13px] uppercase tracking-wider '><span>Titre/Poste</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                       <input 
                                                            type='text' 
                                                            id='title' 
                                                            // ref={titleRef}
                                                            placeholder='Ingénieur'
                                                            className=' w-full text-[15px] font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                            required
                                                            value={infos.title || ""}
                                                            onChange={(e) => {
                                                                 setInfos({...infos, title:e.target.value});
                                                                 // resetBorder(titleRef);
                                                            }} 
                                                            onBlur={(e) => {
                                                                 if (!infos.title) {
                                                                      toast.error("Veuillez remplir le champs Titre!");
                                                                      // setErrorBorder(titleRef);
                                                                 }
                                                            }}
                                                            // onFocus={()=>{resetBorder(titleRef)}}
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       />
                                                  </label>    

                                                  <label htmlFor='availability' 
                                                       className=' w-full flex flex-col '>
                                                       <div className=' pl-1 mb-0.5 text-[13px] uppercase '>Disponibilité</div>
                                                       <input 
                                                            type='text'
                                                            id='availability'
                                                            placeholder='Disponibile dès le mois de... pour un CDI...'
                                                            className=' w-full text-[15px] font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                            value={infos.availability || ""}
                                                            onChange={(e) => {
                                                                 const av = e.target.value;
                                                                 setInfos(prev=> ({...prev, ["availability"]:av}));
                                                            }}
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       />
                                                  </label>                

                                             </div>
                                             
                                             
                                             <div className=' w-full grid md:grid-cols-2 max-md:grid-cols-1 gap-4 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-3' >
                                                  <div className=' md:col-span-2 col-span-1 flex flex-col justify-start items-start gap-3 my-5 ' >
                                                       <Link size={16} strokeWidth={2} className=' text-amber-300 ' />
                                                       <div>Liens et réseaux</div>
                                                  </div>

                                                  <label htmlFor="Email"
                                                       className=' col-span-1 flex flex-col'>
                                                       <div className=' flex flex-row text-[13px] uppercase'>Email<p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                       <div 
                                                            // ref={emailRef} 
                                                            className=' flex flex-row justify-start items-center gap-3 px-2 border-[1.8px] border-krono-navy-700/60 rounded-xl focus-within:border-krono-navy-700 ' 
                                                            onBlur={(e) => {
                                                                 const to = e.relatedTarget as HTMLElement | null;
                                                                 if (!e.currentTarget.contains(to)) {
                                                                      // le focus est sorti du container
                                                                      if (!infos.email || !validateEmail(infos.email)) {
                                                                           toast.error("Veuillez remplir le champs Email avec une adresse valide ex:email@email.txt!");
                                                                           // setErrorBorder(emailRef);
                                                                      }
                                                                 }
                                                            }}
                                                       >
                                                            <Mail size={15} strokeWidth={2} />
                                                            <input 
                                                                 type="email" 
                                                                 name="email" 
                                                                 id='Email' 
                                                                 required
                                                                 placeholder='ex: tony@starkindustries.com'
                                                                 className=' w-full outline-0 focus:outline-0 text-[15px] font-medium placeholder:font-normal p-1.5 '
                                                                 value={infos.email || ""}
                                                                 onChange={(e)=>{setInfos({...infos, ["email"]:e.target.value.trim()}); }}
                                                                 onBlur={(e) => {
                                                                      if (!infos.email) {
                                                                           toast.error("Veuillez remplir le champs Email!");
                                                                           // setErrorBorder(emailRef);
                                                                      }
                                                                 }}
                                                                 // onFocus={()=>{resetBorder(emailRef)}}
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            />
                                                       </div>                                                            
                                                  </label>

                                                  <label htmlFor="tel"
                                                       className=' col-span-1 flex flex-col'>
                                                       <div className=' flex flex-row text-[13px] uppercase font-normal'>Téléphone</div>
                                                       <div 
                                                            // ref={telRef} 
                                                            className=' flex flex-row justify-start items-center gap-3 px-2 border-[1.8px] border-krono-navy-700/60 rounded-xl focus-within:border-krono-navy-700 ' 
                                                            onBlur={(e) => {
                                                                 const to = e.relatedTarget as HTMLElement | null;
                                                                 if (!e.currentTarget.contains(to)) {
                                                                      // le focus est sorti du container
                                                                      if (infos.tel && !validatePhoneNumber(infos.tel)) {
                                                                           toast.error("Veuillez remplir le champs Tel avec un numéro valide ex:+000 0000000000!");
                                                                           // setErrorBorder(telRef);
                                                                      }
                                                                 }
                                                            }}
                                                       >
                                                            <Phone size={15} strokeWidth={2} />
                                                            <input 
                                                                 type="text" 
                                                                 name="tel" 
                                                                 id='tel'                                                            
                                                                 placeholder='ex: +000 0000000000'
                                                                 className=' w-full font-medium placeholder:font-normal outline-0 focus:outline-0 text-[15px] p-1.5 '
                                                                 value={infos.tel || ""}
                                                                 onChange={(e)=>{
                                                                      setInfos({...infos, tel:e.target.value}); 
                                                                      // resetBorder(telRef)
                                                                 }}
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            />
                                                       </div>                                                            
                                                  </label>

                                                  <label htmlFor="location"
                                                       className=' col-span-1 flex flex-col'>
                                                       <div className=' flex flex-row text-[13px] uppercase font-normal'>Localisation</div>
                                                       <div className=' flex flex-row justify-start items-center gap-3 px-2 border-[1.8px] border-krono-navy-700/60 rounded-xl focus-within:border-krono-navy-700 ' >
                                                            <Phone size={15} strokeWidth={2} />
                                                            <input 
                                                                 type="text" 
                                                                 name="location" 
                                                                 id='location'
                                                                 placeholder='ex: Avengers Tower'
                                                                 className=' w-full font-medium placeholder:font-normal outline-0 focus:outline-0 text-[15px] p-1.5 '
                                                                 value={infos.location || ""}
                                                                 onChange={(e)=>{setInfos({...infos, location:e.target.value}); }}
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            />
                                                       </div>                                                            
                                                  </label>

                                                  <label htmlFor='web' 
                                                       className=' col-span-1 '
                                                  >
                                                       <div className=' pl-1 mb-0.5 text-[13px] uppercase '>Site web</div>
                                                       <div className=' flex flex-row justify-start items-center gap-3 px-2 rounded-xl border-[1.8px] border-krono-navy-700/80 focus-within:border-krono-navy-700 ' >
                                                            <Globe size={15} strokeWidth={2} />
                                                            <input 
                                                                 type="text" 
                                                                 id="web"
                                                                 placeholder='www.mon-site.com'
                                                                 className=' w-full focus:outline-0 p-1.5 placeholder:font-normal text-[15px] font-medium '
                                                                 value={infos.web || ""}
                                                                 onChange={(e)=>{setInfos({...infos, web:e.target.value});}}
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            />
                                                       </div>                                                            
                                                  </label>

                                                  <label htmlFor="linkedIn"
                                                       className=' col-span-1 flex flex-col'>
                                                       <div className=' flex flex-row text-[13px] uppercase '>LinkedIn</div>
                                                       <div className=' flex flex-row justify-start items-center gap-3 px-2 rounded-xl border-[1.8px] border-krono-navy-700/80 focus-within:border-krono-navy-700 ' >
                                                            <Globe size={15} strokeWidth={2} />
                                                            <input 
                                                                 type="text" 
                                                                 name="linkedIn" 
                                                                 id='linkedIn'
                                                                 placeholder='ex: tony@starkindustries.com'
                                                                 className=' w-full focus:outline-0 text-[15px] font-medium placeholder:font-normal p-1.5 '
                                                                 value={infos.linkedIn || ""}
                                                                 onChange={(e)=>{setInfos({...infos, linkedIn:e.target.value}); }}
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            />
                                                       </div>                                                            
                                                  </label>

                                                  <label htmlFor="gitHub"
                                                       className=' col-span-1 flex flex-col'>
                                                       <div className=' flex flex-row text-[13px] uppercase '>GitHub</div>
                                                       <div className=' flex flex-row justify-start items-center gap-3 px-2 rounded-xl border-[1.8px] border-krono-navy-700/80 focus-within:border-krono-navy-700 ' >
                                                            <Globe size={15} strokeWidth={2} />
                                                            <input 
                                                                 type="text" 
                                                                 name="gitHub" 
                                                                 id='gitHub'
                                                                 placeholder='ex: tony@starkindustries.com'
                                                                 className=' w-full focus:outline-0 text-[15px] font-medium placeholder:font-normal p-1.5 '
                                                                 value={infos.gitHub || ""}
                                                                 onChange={(e)=>{setInfos({...infos, gitHub:e.target.value}); }}
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            />
                                                       </div>                                                            
                                                  </label>

                                                  <label htmlFor="twiterX"
                                                       className=' col-span-1 flex flex-col'>
                                                       <div className=' flex flex-row text-[13px] uppercase '>&nbsp;&nbsp;X</div>
                                                       <div className=' flex flex-row justify-start items-center gap-3 px-2 rounded-xl border-[1.8px] border-krono-navy-700/80 focus-within:border-krono-navy-700 ' >
                                                            <Globe size={15} strokeWidth={2} />
                                                            <input 
                                                                 type="text" 
                                                                 name="twiterX" 
                                                                 id='twiterX'
                                                                 placeholder='ex: tony@starkindustries.com'
                                                                 className=' w-full focus:outline-0 text-[15px] font-medium placeholder:font-normal p-1.5 '
                                                                 value={infos.twitterX || ""}
                                                                 onChange={(e)=>{setInfos({...infos, twitterX:e.target.value}); }}
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            />
                                                       </div>                                                            
                                                  </label>
                                                  
                                                  <label htmlFor='bio' 
                                                       className=' md:col-span-2 '>
                                                       <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span>Bio</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                       <textarea 
                                                            id='bio' 
                                                            ref={bioRef}
                                                            placeholder='Un court paragraphe de 3 à 4 lignes maximum pour vous présenter et expliquer le projet professionnel visé ainsi que le but de votre candidature'
                                                            className=' font-medium w-full text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                            rows={4} 
                                                            required
                                                            value={infos.bio || ""}
                                                            onChange={(e) => {
                                                                 setInfos({...infos, ["bio"]:e.target.value});
                                                                 // resetBorder(bioRef);
                                                            }}
                                                            onBlur={(e) => {
                                                                 if (!infos.bio) {
                                                                      toast.error("Veuillez remplir le champs Bio!");
                                                                      // setErrorBorder(bioRef);
                                                                 }
                                                            }}
                                                            // onFocus={()=>{resetBorder(bioRef)}}
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       />
                                                       <AIWandSparkles
                                                            targetRef={bioRef}
                                                            type="resume"
                                                            field="summary"
                                                            tooltip="Générer une bio"
                                                            enabled={true}
                                                            loading={aiLoading["bio_Assist"] || false}
                                                            className=' absolute bottom-3 right-2 '
                                                            wandClassName={` w-fit bg-cyan-400/60 text-krono-gray-200 hover:text-amber-400 active:text-amber-400 backdrop-blur-[4px] rounded-full p-1.5 hover:scale-110 active:scale-110 -rotate-25 hover:rotate-0 active:rotate-0 cursor-pointer shadow shadow-black/30 active:translate-y-1 transition-all duration-250 ease-cubic-bezier disabled:pointer-events-none `}
                                                            toolsClassName=' absolute bottom-[290%] right-[120%] max-[985px]:right-1 mb7 slide-top max w-[40rem] max-[985px]:md:w-[30rem] max-md:min-[485px]:w-[80vw] max-[485px]:w-[80vw] flex justify-start items-center gap-2 p-1.5 bg-krono-navy-800/35 backdrop-blur-[3px] border-[1.3px] border-krono-gray-500/30 rounded-lg shadow shadow-black/30 transition-all duration-200 ease-cubic-bezier '
                                                            inputClassName=' absolute bottom-full right-1/2 translate-x-1/2 mb-1 slide-top w-[96%] flex flex-col justify-start items-center gap-2 p-1.5 bg-krono-navy-700/85 backdrop-blur-[2px] border-[1.3px] border-krono-gray-500/10 rounded-lg shadow shadow-black/30 transition-all duration-200 ease-cubic-bezier '
                                                            size={20}
                                                            onSelect={() => {
                                                                 const input = bioRef.current;
                                                                 if (!input) return;

                                                                 input.classList.remove("border-krono-navy-700/60");
                                                                 input.classList.remove("border-krono-navy-700/95");
                                                                 input.classList.add("border-cyan-400/65");
                                                            }}
                                                            onDeSelect={() => {
                                                                 const input = bioRef.current;
                                                                 if (!input) return;

                                                                 input.classList.add("border-krono-navy-700/60");
                                                                 input.classList.add("border-krono-navy-700/95");
                                                                 input.classList.remove("border-cyan-400/65");
                                                            }}
                                                            onSubmit={(payload)=>{
                                                                 setAssistSubmit(prev=>({...prev, ["bio_Assist"]:payload}));
                                                                 setIsOpen(prev => ({...prev, ["bio_Assist"]: true}));
                                                                 setAiLoading(prev => ({...prev, ["bio_Assist"]: true}));

                                                                 // assitRequest(payload)
                                                            }}
                                                       />
                                                       <AISuggestionPopover
                                                            anchorRef={bioRef}
                                                            suggestion={testSuggestion}
                                                            open={isOpen["bio_Assist"] || aiLoading["bio_Assist"] || false}         
                                                            setOpen={(open)=>{
                                                                 setIsOpen(prev => ({...prev, ["bio_Assist"]: open}))
                                                            }}   
                                                            onKeep = {(resp)=>{
                                                                 if (!resp) return;

                                                                 setInfos({...infos, ["bio"]:resp.suggestion.text});
                                                                 setIsOpen(prev => ({...prev, ["bio_Assist"]: false}));
                                                                 setAiLoading(prev => ({...prev, ["bio_Assist"]: false}));
                                                                 setAssistSubmit(prev=>({...prev, ["bio_Assist"]:{} as WandSubmit}));
                                                                 
                                                                 // update le statut applied à true
                                                                 updateAssistResponseStatut(resp.generationId, 0, true);
                                                            }}
                                                            onRetry = {(resp)=>{
                                                                 if (!resp) return;
                                                                 // réutiliser le text de assitSubmit et appeleé la route
                                                                 
                                                                 setIsOpen(prev => ({...prev, ["bio_Assist"]: false}));
                                                                 setAiLoading(prev => ({...prev, ["bio_Assist"]: true}));

                                                                 // update le statut applied à true
                                                                 updateAssistResponseStatut(resp.generationId, 0, true);

                                                                 // assitRequest(assistSubmit["bio_Assist"]);
                                                            }}
                                                            onIgnore ={(resp)=>{
                                                                 setAssistSubmit(prev=>({...prev, ["bio_Assist"]:{} as WandSubmit}));
                                                                 setIsOpen(prev => ({...prev, ["bio_Assist"]: false}));
                                                                 setAiLoading(prev => ({...prev, ["bio_Assist"]: false}));

                                                                 if (!resp) return;
                                                                 // update le statut applied à true même si cela a été ignorer
                                                                 updateAssistResponseStatut(resp.generationId, 0, true);
                                                            }}     
                                                       />
                                                  </label> 
                                                  
                                             </div>
                                        </div>
                                   )}
                                   
                                   {rsSection === "xp" && (
                                        <div className=' w-full h-full flex flex-col gap-4 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-2 ' >
                                             <div className=' shrink-0 relative w-full flex flex-row justify-between items-center gap-3 text-[16px] font-medium ' >
                                                  <button 
                                                       type='button'
                                                       className=' w-35 flex justify-center items-center text-center text-[14px] font-medium text-krono-emerald-500/70 hover:text-krono-emerald-500/80 bg-krono-emerald-500/20 hover:bg-krono-emerald-500/25 rounded-lg border border-dashed border-transparent hover:border-krono-emerald-500/85 p-1.5 cursor-pointer button ' 
                                                       onClick={()=>{
                                                            const newXpId = crypto.randomUUID(); // Générer un ID unique pour le projet temporaire
                                                            setNewXPs(prev=> Array.isArray(prev) ? [{id: newXpId, title:"title", start_date:null, end_date:null}, ...prev] : [{id: newXpId, title:"title", start_date:null, end_date:null}]);
                                                            setIsOpen(prev => ({...prev, [`${newXpId}`]: false}));                                                                           
                                                       }}
                                                       style={
                                                            loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                       }
                                                  >
                                                       <Plus size={16} strokeWidth={2.5} /> Expérience
                                                  </button>

                                                  <Vault
                                                       children={existingXPs}
                                                       selected={newXPs}
                                                       setSelected={setNewXPs}
                                                  />
                                             </div>

                                             <div className=' w-full h[70vh] px-2 mt-1 flex flex-col justify-start items-center gap-4 overflow-auto snap-y snap-mandatory ' >
                                                  {newXPs && newXPs.map((xp, idx)=>{
                                                       const xp_title = xp["title"] || "";
                                                       const xp_description = xp["description"] || "";
                                                       const company = xp["company"] || "";
                                                       const xp_location = xp["location"] || "";
                                                       const start_date:Date | null = xp["start_date"];
                                                       const end_date:Date | null = xp["end_date"];
                                                       const is_current:boolean = xp["is_current"];
                                                       
                                                       return (
                                                            <div key={`${xp.id}_${idx}`}
                                                                 className=' shrink-0 w-full flex flex-col justify-start items-start gap-3 bg-krono-navy-700/62 p-1.5 rounded-xl overflow-auto ' 
                                                            >
                                                                 <div className=' shrink-0 w-full flex flex-row justify-between items-center pb-2 border-b-[1.3px] border-b-krono-gray-500/25 ' >
                                                                      <div className=' flex flex-row justify-center items-center gap-4 ' >
                                                                           <div className=' w-2 h-2 rounded-full bg-cyan-400/90 ' />

                                                                           <button
                                                                                type='button'
                                                                                className=' flex flex-row justify-center items-center gap-2 cursor-pointer active:translate-y-1 transition-all duration-300 ease '
                                                                                onClick={(e)=>{
                                                                                     setIsOpen(prev => ({...prev, [xp.id]: prev[xp.id] !== undefined ? !prev[xp.id] : true}));
                                                                                }}
                                                                                style={
                                                                                     loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                }
                                                                           >
                                                                                <div className=' text-[14px] font-medium ' >{xp_title}</div>
                                                                                <ChevronDown size={20} strokeWidth={2} className={` ml-5 transition-all duration-300 ${isOpen[xp.id] ? " rotate-180 " : " rotate-0 "}`} />
                                                                           </button>                                                                                     
                                                                      </div>

                                                                      <button
                                                                           type='button' 
                                                                           className=' rounded-lg p-1 text-red-400/75 bg-red-400/25 hover:bg-red-400/35 border-[1.3px] border-transparent hover:border-red-400/35 cursor-pointer buttton ' 
                                                                           style={
                                                                                loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                           }
                                                                           onClick={()=>{
                                                                                const instNewxp = [...newXPs];
                                                                                const NewInstNewxp = instNewxp.filter((cXp) => cXp !== xp && cXp.id !== xp.id );
                                                                                setNewXPs(NewInstNewxp);
                                                                           }}
                                                                      >
                                                                           <Trash size={18} strokeWidth={1.5} />
                                                                      </button>
                                                                 </div>

                                                                 {isOpen[xp.id] && (
                                                                      <ScrollReveal duration={0.8} origin="top" ease="easeOut" className="w-full overflowauto ">
                                                                           <div className=' shrink-0 slidebottom relative w-full grid md:grid-cols-2 max-md:grid-cols-1 gap-5 justify-start items-start '
                                                                                // style={{scrollbarWidth: "none"}}
                                                                           >
                                                                                <label htmlFor='company' 
                                                                                     className=' col-span-1 flex flex-col '>
                                                                                     <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-wider'>Structure/Entreprise</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                     <input 
                                                                                          type='text' 
                                                                                          id='company'
                                                                                          placeholder='StarkCorp'
                                                                                          className=' w-full focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                          required
                                                                                          value={company}
                                                                                          onChange={(e) => {
                                                                                               const instNewPrj = [...newXPs];
                                                                                               const newTitle = e.target.value;
                                                                                               instNewPrj[idx] = {...xp, ["company"]: newTitle };
                                                                                               setNewXPs(instNewPrj);
                                                                                          }} 
                                                                                          style={
                                                                                               loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                          }
                                                                                     />
                                                                                </label>
                                                                                     
                                                                                <label htmlFor='job' 
                                                                                     className=' col-span-1 flex flex-col '>
                                                                                     <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-widest'>Poste</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                     <input 
                                                                                          type='text' 
                                                                                          id='job'
                                                                                          placeholder='Ingénieur en propulsion'
                                                                                          className=' w-full focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                          required
                                                                                          value={xp_title}
                                                                                          onChange={(e) => {
                                                                                               const instNewPrj = [...newXPs];
                                                                                               const newTitle = e.target.value;
                                                                                               instNewPrj[idx] = {...xp, ["title"]: newTitle };
                                                                                               setNewXPs(instNewPrj);
                                                                                          }} 
                                                                                          style={
                                                                                               loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                          }
                                                                                     />
                                                                                </label> 
                                                                                     
                                                                                <label htmlFor='xp_location' 
                                                                                     className=' mdcol-span-2 flex flex-col '>
                                                                                     <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-widest'>Localisation</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                     <input 
                                                                                          type='text' 
                                                                                          id='xp_location'
                                                                                          placeholder=' StarkCorp Avenue'
                                                                                          className=' w-full focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                          required
                                                                                          value={xp_location}
                                                                                          onChange={(e) => {
                                                                                               const instNewPrj = [...newXPs];
                                                                                               const newTitle = e.target.value;
                                                                                               instNewPrj[idx] = {...xp, ["location"]: newTitle };
                                                                                               setNewXPs(instNewPrj);
                                                                                          }} 
                                                                                          style={
                                                                                               loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                          }
                                                                                     />
                                                                                </label> 
                                                                                
                                                                                <div className={`relative mdcol-span-2 rangeMonthsContainer `}>
                                                                                     <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span>Période</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                     
                                                                                     {/* <div className=' flex justify-between items-center gap-4 font-medium w-full text-[15px] focus:border-krono-gray-500/30 border-[1.3px] border-krono-gray-500/10 bg-krono-navy-700/62 p-1.5 rounded-xl active:translate-y-1 transition-all duration-300 ease cursor-pointer '
                                                                                          onClick={()=>{
                                                                                               setIsOpenRM(prev => ({...prev, [xp.id]: prev[xp.id] !== undefined ? !prev[xp.id] : true}));
                                                                                          }}                                                                                                         
                                                                                     >                                                                                     
                                                                                          <div className=' shrink-0 w-3/4 flex justify-around items-center gap-1.5 ' >
                                                                                               <div>
                                                                                                    {start_date ? fmtMonth(start_date) : "-------- ----"}
                                                                                               </div>
                                                                                               <ArrowRight size={22} strokeWidth={2} />
                                                                                               <div>
                                                                                                    {end_date !== null ? fmtMonth(end_date) : is_current ? "En cours" : "-------- ----"}
                                                                                               </div>
                                                                                          </div>

                                                                                          <div className=' flex justify-center items-center gap-0.5' >
                                                                                               <ChevronDown size={20} strokeWidth={1.5} className={`transition-all duration-300 ${isOpenRM[xp.keyId] ? " rotate-180 " : " rotate-0 "}`} />
                                                                                               <CalendarDays size={22} strokeWidth={1.5} className=' shrink-0' />
                                                                                          </div>                                                                                     
                                                                                     </div>
                                                                                     
                                                                                     {isOpenRM[xp.id] && (
                                                                                          <div className=' absolute slide-bottom my-1 top-full right-1/2 translate-x-1/2 z-10 ' >
                                                                                               <RangeMonths 
                                                                                                    value={
                                                                                                         {from: start_date, to: end_date}
                                                                                                    } 
                                                                                                    onChange={(newRange, isOngoing) => {
                                                                                                         const instNewPrj = [...newXPs];
                                                                                                         instNewPrj[idx] = {...xp, ["start_date"]:newRange.from, ["end_date"]: newRange.to, ["is_current"]:isOngoing };
                                                                                                         setNewXPs(instNewPrj);
                                                                                                    }} 
                                                                                                    className='rangeMonths'
                                                                                               /> 
                                                                                          </div>                                                                                                    
                                                                                     )} */}

                                                                                     <RangeMonthsDropDown
                                                                                          triggerContent={
                                                                                               <div className=' flex justify-between items-center gap-4 font-medium w-full text-[15px] focus:border-krono-gray-500/30 border-[1.5px] border-krono-gray-500/10 p-1.5 rounded-xl button cursor-pointer '
                                                                                                    // onClick={(e)=>{
                                                                                                    //      e.preventDefault();
                                                                                                    //      const content1 = e.currentTarget.lastChild as HTMLDivElement;
                                                                                                    //      const content2 = content1.firstChild as HTMLElement;

                                                                                                    //      const rotate = content2.classList.contains("rotate-180");
                                                                                                    //      if (rotate) content2.classList.remove("rotate-180");
                                                                                                    //      if (!rotate) content2.classList.add("rotate-180") 
                                                                                                    // }}
                                                                                               >                                                       
                                                                                                    <div className=' shrink-0 w-3/4 flex justify-around items-center gap-1.5 ' >
                                                                                                         <div>
                                                                                                              {start_date ? fmtMonth(start_date) : "-------- ----"}
                                                                                                         </div>
                                                                                                         <ArrowRight size={22} strokeWidth={2} />
                                                                                                         <div>
                                                                                                              {end_date !== null ? fmtMonth(end_date) : is_current ? "En cours" : "-------- ----"}
                                                                                                         </div>
                                                                                                    </div>
                                             
                                                                                                    <div className=' flex justify-center items-center gap-0.5' >
                                                                                                         {/* <ChevronDown size={20} strokeWidth={1.5} className={`transition-all duration-300 ease `} /> */}
                                                                                                         <CalendarDays size={22} strokeWidth={1.5} className=' shrink-0' />
                                                                                                    </div>
                                                                                               </div>
                                                                                          }
                                                                                          contentDrop={
                                                                                               <RangeMonths 
                                                                                                    value={
                                                                                                         {"from": start_date, "to": end_date}
                                                                                                    } 
                                                                                                    onChange={(newRange, isOngoing) => {
                                                                                                         const instNewXps = [...newXPs];
                                                                                                         instNewXps[idx] = {...newXPs, ["start_date"]:newRange.from, ["end_date"]:newRange.to, ["is_current"]:isOngoing};
                                                                                                         setNewXPs(instNewXps);
                                                                                                    }} 
                                                                                                    className='rangeMonths'
                                                                                               /> 
                                                                                          }
                                                                                          dropPosition='bottom'
                                                                                     />
                                                                                </div>                                                                                            
                                                                                                                                                                                                             
                                                                                <label htmlFor='description' 
                                                                                     className=' md:col-span-2 '>
                                                                                     <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span>Description & Réalisations</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                     <textarea 
                                                                                          id='description'
                                                                                          placeholder={`• Développement de...\n• Optimisation de...\n• Mise en place...`}
                                                                                          className=' font-medium w-full text-[15px] focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                          // rows={4} 
                                                                                          required
                                                                                          value={xp_description}
                                                                                          onChange={(e) => {
                                                                                               const instNewPrj = [...newXPs];
                                                                                               const newTitle = e.target.value;
                                                                                               instNewPrj[idx] = {...xp, ["description"]: newTitle };
                                                                                               setNewXPs(instNewPrj);
                                                                                          }}
                                                                                     />
                                                                                </label>  

                                                                                <ExpeEngaDescriptionAI
                                                                                     experienceId={xp.id}
                                                                                     suggestion={testSuggestion}
                                                                                     infos={xp_description}
                                                                                     setInfos={(infos)=>{
                                                                                          setNewXPs(prev=> Array.isArray(prev) ? [...prev.map((p, i)=> i === idx ? {...p, ["description"]: infos } : p)] : [] );
                                                                                     }}
                                                                                     loading={loading}
                                                                                     open={isOpen[`xp_description_${xp.id}_Assist`] || false}
                                                                                     setOpen={(open)=>{
                                                                                          setIsOpen(prev => ({...prev, [`xp_description_${xp.id}_Assist`]: open}));
                                                                                     }}
                                                                                     onSubmit={(payload)=>{
                                                                                          setAssistSubmit(prev=>({...prev, [`xp_description_${xp.id}_Assist`]:payload}));
                                                                                          setIsOpen(prev => ({...prev, [`xp_description_${xp.id}_Assist`]: true}));
                                                                                          setAiLoading(prev => ({...prev, [`xp_description_${xp.id}_Assist`]: true}));

                                                                                          // assitRequest(payload)
                                                                                     }}
                                                                                     onKeep = {(resp)=>{
                                                                                          if (!resp) return;

                                                                                          setNewXPs(prev=> Array.isArray(prev) ? [...prev.map((p, i)=> i === idx ? {...p, ["description"]: resp.suggestion.text } : p)] : [] );
                                                                                          setIsOpen(prev => ({...prev, [`xp_description_${xp.id}_Assist`]: false}));
                                                                                          setAiLoading(prev => ({...prev, [`xp_description_${xp.id}_Assist`]: false}));
                                                                                          setAssistSubmit(prev=>({...prev, [`xp_description_${xp.id}_Assist`]:{} as WandSubmit}));
                                                                                          
                                                                                          // update le statut applied à true
                                                                                          updateAssistResponseStatut(resp.generationId, 0, true);
                                                                                     }}
                                                                                     onRetry = {(resp)=>{
                                                                                          if (!resp) return;
                                                                                          // réutiliser le text de assitSubmit et appeleé la route
                                                                                          
                                                                                          setIsOpen(prev => ({...prev, [`xp_description_${xp.id}_Assist`]: false}));
                                                                                          setAiLoading(prev => ({...prev, [`xp_description_${xp.id}_Assist`]: true}));
                                                                                          
                                                                                          // update le statut applied à true
                                                                                          updateAssistResponseStatut(resp.generationId, 0, true);

                                                                                          // assitRequest(assistSubmit[`xp_description_${xp.id}_Assist`]);
                                                                                     }}
                                                                                     onIgnore ={(resp)=>{
                                                                                          setAssistSubmit(prev=>({...prev, [`xp_description_${xp.id}_Assist`]:{} as WandSubmit}));
                                                                                          setIsOpen(prev => ({...prev, [`xp_description_${xp.id}_Assist`]: false}));
                                                                                          setAiLoading(prev => ({...prev, [`xp_description_${xp.id}_Assist`]: false}));

                                                                                          // update le statut applied à true même si cela a été ignorer
                                                                                          if (!resp) return;
                                                                                          updateAssistResponseStatut(resp.generationId, 0, true);
                                                                                     }} 
                                                                                />                                                                                      
                                                                           </div>
                                                                      </ScrollReveal>
                                                                 )}
                                                            </div>                                                                      
                                                       )
                                                  })}
                                             </div> 
                                        </div>
                                   )}

                                   {rsSection === "education" && (
                                        <div className=' w-full h-full flex flex-col gap-4 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-2 ' >
                                             <div className=' shrink-0 relative w-full flex flex-row max-[385px]:flex-col max-[385px]:justify-start justify-between items-center gap-3 text-[16px] font-medium ' >
                                                  <button 
                                                       type='button'
                                                       className=' shrink-0 flex justify-center items-center w35 text-center text-[14px] font-medium text-krono-emerald-500/70 hover:text-krono-emerald-500/80 bg-krono-emerald-500/20 hover:bg-krono-emerald-500/25 rounded-lg border border-dashed border-transparent hover:border-krono-emerald-500/85 p-1.5 cursor-pointer button ' 
                                                       onClick={()=>{
                                                            const newEducId = crypto.randomUUID(); // Générer un ID unique pour le projet temporaire
                                                            setNewEducation(prev=> Array.isArray(prev) ? [{id: newEducId, school:"Entité", degree: "", college: "", obtaining_year: new Date(2026, 0, 1), is_certification: false}, ...prev] : [{id: newEducId, school:"Entité", degree: "", college: "", obtaining_year: new Date(2026, 0, 1), is_certification: false}]);
                                                            setIsOpen(prev => ({...prev, [`${newEducId}`]: false}));                                                                           
                                                       }}
                                                       style={
                                                            loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                       }
                                                  >
                                                       <Plus size={16} strokeWidth={2.5} /> Formation et Certifications
                                                  </button>

                                                  <Vault
                                                       children={existingEducation}
                                                       selected={newEducation}
                                                       setSelected={setNewEducation}
                                                  />
                                             </div>

                                             <div className=' w-full h[70vh] px-2 flex flex-col justify-start items-center gap-4 overflow-auto snap-y snap-mandatory ' >
                                                  {newEducation && newEducation.map((ed, idx)=>{
                                                       const school = ed?.["school"] || "";
                                                       const degree = ed?.["degree"] || "";
                                                       const college = ed?.["college"] || "";
                                                       const obtaining_year:Date =  new Date(ed?.["obtaining_year"]) || new Date(2026, 0, 1); 
                                                       const is_certification = ed?.["is_certification"];
                                                       const is_current:boolean = ed?.["is_current"] || false;
                                                       
                                                       return (
                                                            <div key={`${ed?.id}_${idx}`}
                                                                 className=' shrink-0 w-full flex flex-col justify-start items-start gap-3 bg-krono-navy-700/62 p-1.5 rounded-xl overflow-auto ' 
                                                            >
                                                                 <div className=' shrink-0 w-full flex flex-row justify-between items-center pb-2 border-b-[1.3px] border-b-krono-gray-500/25 ' >
                                                                      <div 
                                                                           className=' flex flex-row justify-center items-center gap-4 ' >
                                                                           <University size={18} strokeWidth={1.5} className=' text-cyan-400/90 ' />

                                                                           <button 
                                                                                type='button'
                                                                                className=' flex flex-row justify-center items-center gap-2 cursor-pointer active:translate-y-1 transition-all duration-300 ease '
                                                                                onClick={(e)=>{
                                                                                     setIsOpen(prev => ({...prev, [ed.id]: prev[ed.id] !== undefined ? !prev[ed.id] : true}));
                                                                                }}
                                                                                style={
                                                                                     loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                }
                                                                           >
                                                                                <div className=' text-[14px] font-medium ' >{school}</div>
                                                                                <ChevronDown size={20} strokeWidth={2} className={` ml-5 transition-all duration-300 ${isOpen[ed?.id] ? " rotate-180 " : " rotate-0 "}`} />
                                                                           </button>                                                                                     
                                                                      </div>

                                                                      <button
                                                                           type='button' 
                                                                           className=' rounded-lg p-1 text-red-400/75 bg-red-400/25 hover:bg-red-400/35 border-[1.3px] border-transparent hover:border-red-400/35 cursor-pointer buttton ' 
                                                                           style={
                                                                                loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                           }
                                                                           onClick={()=>{
                                                                                setNewEducation(prev=> Array.isArray(prev) ? prev.filter((cEd) => cEd !== ed && cEd.id !== ed.id ) : []);
                                                                           }}
                                                                      >
                                                                           <Trash size={18} strokeWidth={1.5} />
                                                                      </button> 
                                                                 </div>

                                                                 {isOpen[ed?.id] && (
                                                                      <div className=' shrink-0 slide-bottom relative w-full grid md:grid-cols-2 max-md:grid-cols-1 gap-5 justify-start items-start '
                                                                           // style={{scrollbarWidth: "none"}}
                                                                      >
                                                                           <div className=' md:col-span-2 flex flex-row justify-center items-center gap-4 ' >
                                                                                <div className={` flex gap-2 pl-1 mb-0.5 text-[13px] uppercase ${is_certification ? "opacity-100" : "opacity-45"}`}><FileBadge size={16} strokeWidth={1.5} className='text-cyan-400/85' /> Certification</div>
                                                                                <Toggle
                                                                                     checked={is_certification}
                                                                                     onChange={(checked) => {
                                                                                          setNewEducation(prev => Array.isArray(prev) ? prev.map((cEd) => cEd.id === ed.id ? {...cEd, is_certification: checked} : cEd) : []);
                                                                                     }}
                                                                                     disabled={loading}
                                                                                />
                                                                           </div>

                                                                           <label htmlFor='school' 
                                                                                className=' col-span-1 flex flex-col '>
                                                                                <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-wider'>{!is_certification ? "école/fac" : "Institution"}</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                <input 
                                                                                     type='text' 
                                                                                     id='school'
                                                                                     placeholder='42'
                                                                                     className=' w-full focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                     required
                                                                                     value={school}
                                                                                     onChange={(e) => {
                                                                                          setNewEducation(prev => Array.isArray(prev) ? prev.map((cEd) => cEd.id === ed.id ? {...cEd, school: e.target.value} : cEd) : []);
                                                                                     }} 
                                                                                     style={
                                                                                          loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                     }
                                                                                />
                                                                           </label>
                                                                                
                                                                           <label htmlFor='degree' 
                                                                                className=' col-span-1 flex flex-col '>
                                                                                <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-widest'>{!is_certification ? "Diplôme" : "Certification"}</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                <input 
                                                                                     type='text' 
                                                                                     id='degree'
                                                                                     placeholder={`${!is_certification ? 'Licence' : "AWS"}`}
                                                                                     className=' w-full focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                     required
                                                                                     value={degree}
                                                                                     onChange={(e) => {
                                                                                          setNewEducation(prev => Array.isArray(prev) ? prev.map((cEd) => cEd.id === ed.id ? {...cEd, degree: e.target.value} : cEd) : []);
                                                                                     }} 
                                                                                     style={
                                                                                          loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                     }
                                                                                />
                                                                           </label> 

                                                                           {!is_certification && (
                                                                                <label htmlFor='college' 
                                                                                     className=' flex flex-col '>
                                                                                     <div className=' flex pl-1 mb-0.75 text-[13px] uppercase '>Université</div>
                                                                                     <input 
                                                                                          type='text' 
                                                                                          id='college'
                                                                                          placeholder='Univ'
                                                                                          className=' w-full focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                          value={college}
                                                                                          onChange={(e) => {
                                                                                               setNewEducation(prev => Array.isArray(prev) ? prev.map((cEd) => cEd.id === ed.id ? {...cEd, college: e.target.value} : cEd) : []);
                                                                                          }} 
                                                                                          style={
                                                                                               loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                          }
                                                                                     />
                                                                                </label> 
                                                                           )}  
                                                                                                                                                                     
                                                                           <label htmlFor='obtaining_year' 
                                                                                className=' flex flex-col '>
                                                                                <div className=' flex justify-start items-start gap-4 pl-1 mb-0.5 text-[13px] uppercase '>
                                                                                     <span className=' tracking-widest'>Année d'obtention</span><p className=' text-red-400 font-bold'>&nbsp; *</p>
                                                                                     <Checkbox
                                                                                          check={is_current}
                                                                                          onCheck={(check)=>{
                                                                                               setNewEducation(prev => [...prev.map((cEd, i) => i === idx ? {...cEd, ["is_current"]: check} : {...cEd} )]);
                                                                                          }}
                                                                                          className=' w-6 h-6 '
                                                                                          checkedClassName=' text-krono-blue-500/90 bg-krono-blue-500/25 backdrop-blur-[2px] border-krono-blue-500/60 '
                                                                                          unCheckClassName=' bg-krono-navy-800/55 backdrop-blur-[2px] border-krono-gray-500/30 '
                                                                                     />     
                                                                                </div>
                                                                             
                                                                                <Select 
                                                                                     // une liste des 50 dernières années en passant par la courante pour les 50 prochaines
                                                                                     values={Array.from({length: 101}, (_, i) => (new Date().getFullYear() - 50 + i).toString())}
                                                                                     value={obtaining_year.getFullYear().toString()}
                                                                                     onSelect={(selected)=>{
                                                                                          setNewEducation(prev => prev.map((cEd, i) => i === idx ? {...cEd, ["obtaining_year"]: new Date(`${selected}-01-01`)} : {...cEd}));
                                                                                     }}
                                                                                     dropdownClassName={"w-full flex flex-row justify-center items-center "}
                                                                                     triggerClassName={" w-full flex flex-row justify-between items-center gap-2 text-[14px] bg-krono-navy-700 border[1.5px] borderkrono-700 focusborder-krono-navy-700/95 p-1.5 rounded-lg cursor-pointer transition duration-300 ease"}
                                                                                     ulClassName={"slide-top h-[8rem] bottom-full w-full flex flex-col justify-start items-start gap-1 bg-krono-navy-700 rounded-lg shadow-black/35 shadow-[0_5px_12px_-1px] shadowlg p-1 overflow-y-auto scroll-auto scrollbar-thin scrollbar-thumb-krono-gray-500/50 scrollbar-track-krono-navy-700/50 "}
                                                                                     liClassName={" w-full justify-between bg-krono-navy-800/30 p-1.5 text-[13px] border-[1.8px] border-transparent hover:border-krono-gray-200/30 rounded-lg transition duration-300 esae "}
                                                                                     liSelectedClassName={" w-full justify-between bg-krono-navy-800/50 p-1.5 text-[14px] rounded-lg transition duration-300 esae "}
                                                                                />
                                                                           </label>  
                                                                      </div>
                                                                 )}
                                                            </div>                                                                      
                                                       )
                                                  })}
                                             </div> 
                                        </div>
                                   )}

                                   {rsSection === "skills" && (
                                        <div className=' w-full h-full grid md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] grid-cols-1 gap-4 justify-start items-start bgkrono-700/62 backdropblur-[1px] border[1.3px] borderkrono-700/90 rounded2xl p-1 '>
                                             <div className=' md:col-span-2 w-full h[80%] flex flex-col gap-3 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-2' >
                                                  <div>Compétences et savoir-être</div>
                                                       
                                                  <div className=' shrink-0 relative w-full flex flex-row max-md:justify-start justify-between items-center gap-3 text-[14px] font-medium ' >
                                                       <button 
                                                            type='button'
                                                            className=' shrink-0 w-35 flex justify-center items-center text-center text-[14px] font-medium text-krono-emerald-500/70 hover:text-krono-emerald-500/80 bg-krono-emerald-500/20 hover:bg-krono-emerald-500/25 rounded-lg border border-dashed border-transparent hover:border-krono-emerald-500/85 p-1.5 cursor-pointer button ' 
                                                            onClick={()=>{
                                                                 const newId = crypto.randomUUID(); // Générer un ID unique pour la compétence temporaire
                                                                 setNewSkills(prev=> Array.isArray(prev) ? [{id: newId, name: `Domaine ${prev.length + 1}`}, ...prev] : [{id: newId, name: "Domaine 1"}]);
                                                            }}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       >
                                                            <Plus size={16} strokeWidth={2.5} /> Compétence
                                                       </button>

                                                       <Vault
                                                            children={existingSkills.filter(sl => sl.features)}
                                                            selected={newSkills}
                                                            setSelected={setNewSkills}
                                                       />
                                                  </div>

                                                  <div className=' shrink-0 w-full h-[15rem] h[70%] flex flex-col justify-start items-center gap-4 overflow-y-auto snap-y snap-mandatory  '
                                                       style={{scrollbarWidth: "none"}}
                                                  >
                                                       {newSkills.map((s, idx)=>{
                                                            // Récupère le nom de la compétence (exclut "id")
                                                            const skillName = s.name || "";
                                                            const skillFeatures = s.features || "";  
                                                            const skillType = s.type || ""; 

                                                            return (
                                                                 <div key={`${s.id}_${idx}`}
                                                                      className=' shrink-0 w-full flex flex-col justify-start items-start gap-3 pb-1.5 rounded-lg border-b-[1.5px] border-b-krono-gray-500/20  ' 
                                                                 >
                                                                      <label htmlFor={`skillType`} 
                                                                           className=' flex justify-start items-center gap-2 font-medium '
                                                                      >
                                                                           <div className=' flex justify-start items-center gap-2' >
                                                                                Technique
                                                                                <div className={` isolate relative w-6 h-6 cursor-pointer active:scale-110 transition-all duration-200 ease-cubic-bezier `}
                                                                                     onClick={()=>{
                                                                                          setNewSkills(prev => prev.map((item, i) => i === idx ? {...item, type: "hard"} : item));
                                                                                     }}
                                                                                >
                                                                                     <span className={` absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full transition-all duration-300 ease z-0 ${skillType === "hard" ? "bg-krono-emerald-500/80" : "bg-krono-gray-500/80" }`} />
                                                                                     <span className={` absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-4.5 h-4.5 rounded-full transition-all duration-300 ease group-active:animate-ping z-10 ${skillType === "hard" ? "bg-krono-emerald-500/80" : "bg-krono-gray-500/85" }`} />
                                                                                </div>
                                                                           </div>

                                                                           <div className=' flex justify-start items-center gap-2' >
                                                                                Qualité
                                                                                <div className={` isolate relative w-6 h-6 cursor-pointer active:scale-110 transition-all duration-200 ease-cubic-bezier `}
                                                                                     onClick={()=>{
                                                                                          setNewSkills(prev => prev.map((item, i) => i === idx ? {...item, type: "soft"} : item));
                                                                                     }}
                                                                                >
                                                                                     <span className={` absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full transition-all duration-300 ease z-0 ${skillType === "soft" ? "bg-krono-emerald-500/80" : "bg-krono-gray-500/80" }`} />
                                                                                     <span className={` absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-4.5 h-4.5 rounded-full transition-all duration-300 ease group-active:animate-ping z-10 ${skillType === "soft" ? "bg-krono-emerald-500/80" : "bg-krono-gray-500/85" }`} />
                                                                                </div>
                                                                           </div>
                                                                      </label>

                                                                      <div className=' w-full flex flex-row max-md:flex-col justify-start items-center gap-3 '> 
                                                                           {skillType !== "soft" &&
                                                                                <label htmlFor={`skillName`} 
                                                                                     className=' w-[33%] max-md:w-full font-medium '
                                                                                >
                                                                                     <input 
                                                                                          type='text' 
                                                                                          id={`skillName`}
                                                                                          placeholder='Domaine...'
                                                                                          className=' w-full text-[15px] focus:border-krono-gray-500/30 focus:outline-0 bg-krono-navy-700/50 border-[1.8px] border-krono-gray-500/10 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                          value={skillName} 
                                                                                          onChange={(e) => {
                                                                                               const newName = e.target.value;
                                                                                               setNewSkills(prev => prev.map((item, i) => i === idx ? {...item, name: newName} : item));
                                                                                          }}
                                                                                          onKeyPress={(e) => {
                                                                                               if (e.key === "Enter") {
                                                                                                    e.preventDefault();                                                                                                    
                                                                                               }
                                                                                          }}  
                                                                                          disabled={loading || skillType === "soft"}
                                                                                          style={
                                                                                               loading || skillType === "soft" ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                          }                                                                                        
                                                                                     />
                                                                                </label>
                                                                           }

                                                                           <div className=' w[65%] maxmd:w-full flex-1 flex flex-row gap-3  '>
                                                                                <label htmlFor={`skillFeatures`} 
                                                                                     className=' w-full font-medium '
                                                                                >
                                                                                     <input 
                                                                                          type='text' 
                                                                                          id={`skillFeatures`}
                                                                                          placeholder='compétence 1, compétence 2...'
                                                                                          className=' w-full text-[15px] focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                          value={skillFeatures}
                                                                                          onChange={(e) => {
                                                                                               const newFeatures = e.target.value;
                                                                                               setNewSkills(prev => prev.map((item, i) => i === idx ? {...item, features: newFeatures} : item));
                                                                                          }}
                                                                                          onKeyPress={(e) => {
                                                                                               if (e.key === "Enter") {
                                                                                                    e.preventDefault();                                                                                                    
                                                                                               }
                                                                                          }}  
                                                                                          disabled={loading}
                                                                                          style={
                                                                                               loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                          }                                                                                        
                                                                                     />
                                                                                </label>

                                                                                <button 
                                                                                     type='button'
                                                                                     className='bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-gray-200/90 text-red-400/60 font-semibold p-2 rounded-lg cursor-pointer button ' 
                                                                                     onClick={(e)=>{
                                                                                          setNewSkills(prev => prev.filter((_, i) => i !== idx))
                                                                                     }}
                                                                                     style={
                                                                                          loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                     }
                                                                                >
                                                                                     <Trash size={16} strokeWidth={2} />
                                                                                </button>
                                                                           </div> 
                                                                      </div> 
                                                                 </div>
                                                            )
                                                       })}                                                            
                                                  </div>
                                             </div>

                                             <div className=' shrink-0 w-full h[80%] flex flex-col gap-3 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-2' >
                                                  <div className=' w-full flex flex-row justify-between items-center gap-3 text-[16px] font-medium ' >
                                                       <div>Langues</div>

                                                       <button 
                                                            type='button'
                                                            className=' shrink-0 w2/3 flex justify-center items-center text-center text-[14px] font-medium text-krono-emerald-500/70 hover:text-krono-emerald-500/80 bg-krono-emerald-500/20 hover:bg-krono-emerald-500/25 rounded-lg border border-dashed border-transparent hover:border-krono-emerald-500/85 p-1.5 cursor-pointer button ' 
                                                            onClick={()=>{
                                                                 setNewLanguages(prev=> Array.isArray(prev) ? [...prev, {name: `langue ${prev.length + 1}`, level:""}] : [{name: `langue ${prev.length + 1}`, level:""}]);
                                                            }}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       >
                                                            <Plus size={16} strokeWidth={2.5} /> Langue
                                                       </button>
                                                       
                                                  </div>

                                                  <div className=' shrink-0 w-full h-[15rem] hfull flex flex-col justify-start items-center gap-4 overflow-y-auto scroll-auto snap-y snap-mandatory '
                                                       style={{scrollbarWidth: "none"}}
                                                  >
                                                       {newLanguages && newLanguages.map((lg:Record<string,any>, idx:number)=>{
                                                            // Récupère le nom de la compétence (exclut "id")
                                                            const newLanguagesName = lg.name || "";
                                                            const newLanguagesLevel = lg.level || "";   

                                                            return (
                                                                 <div key={`${lg.name}_${idx}`}
                                                                      className=' shrink-0 w-full flex flex-row max-md:flex-col justify-start items-center gap-3 pb-1.5 rounded-lg border-b-[1.6px] border-b-krono-navy-700  ' 
                                                                 >
                                                                      <label htmlFor={`newLanguagesName`} 
                                                                           className=' w-1/2 max-md:w-full font-medium '
                                                                      >
                                                                           <input 
                                                                                type='text' 
                                                                                id={`newLanguagesName`}
                                                                                placeholder='Langue'
                                                                                className=' w-full text-[15px] focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                value={newLanguagesName}
                                                                                onChange={(e) => {
                                                                                     const newName = e.target.value;
                                                                                     setNewLanguages(prev => (Array.isArray(prev) ? prev :[]).map((item: { name: string; level: string }, i:number) =>
                                                                                          i === idx ? { ...item, name: newName, level: newLanguagesLevel } : { ...item }
                                                                                     ));
                                                                                }}
                                                                                onKeyPress={(e) => {
                                                                                     if (e.key === "Enter") {
                                                                                          e.preventDefault();                                                                                                    
                                                                                     }
                                                                                }}  
                                                                                disabled={loading}
                                                                                style={
                                                                                     loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                }                                                                                        
                                                                           />
                                                                      </label>

                                                                      <div className=' w-1/2 max-md:w-full flex flex-row gap-3  '>
                                                                           <Select 
                                                                                values={['Natif', 'Courant (B1)', "Intermédiaire (B2)", 'Avancé (C1)', 'Expert (C2)']}
                                                                                value={newLanguagesLevel ? `${newLanguagesLevel === "natif" ? "Natif" : newLanguagesLevel.includes("B1") ? "Courant (B1)" : newLanguagesLevel.includes("B2") ? "Intermédiaire (B2)" : newLanguagesLevel.includes("C1") ? "Avancé (C1)" : "Expert (C2)"}` : "Sélectionner un niveau"}
                                                                                onSelect={(selected)=>{
                                                                                     const newLevel = selected === "Natif" ? "natif" : selected.includes("B1") ? "B1" : selected.includes("B2") ? "B2" : selected.includes("C1") ? "C1" : "C2";
                                                                                     setNewLanguages(prev => (Array.isArray(prev) ? prev : []).map((item, i) =>
                                                                                          i === idx ? { ...item, name: newLanguagesName, level: newLevel } : { ...item }
                                                                                     ));
                                                                                }}
                                                                                dropdownClassName={"w-[18rem]max-md: w-full flex flex-row justify-center items-center "}
                                                                                triggerClassName={" w-full flex flex-row justify-between items-center gap-2 text-[14px] bg-krono-navy-700 border[1.5px] borderkrono-700 focusborder-krono-navy-700/95 p-1.5 rounded-lg cursor-pointer transition duration-300 ease"}
                                                                                ulClassName={"slide-bottom h-[9rem] top-full w-full flex flex-col gap-1 bg-krono-navy-700 rounded-lg shadow-black/35 shadow-[0_5px_12px_-1px] shadowlg p-1 overflow-y-auto scroll-auto scrollbar-thin scrollbar-thumb-krono-gray-500/50 scrollbar-track-krono-navy-700/50 "}
                                                                                liClassName={" w-full justify-between bg-krono-navy-800/30 p-1.5 text-[12px] border-[1.8px] border-transparent hover:border-krono-gray-200/30 rounded-lg transition duration-300 esae "}
                                                                                liSelectedClassName={" w-full justify-between bg-krono-navy-800/50 p-1.5 text-[13px] rounded-lg transition duration-300 esae "}
                                                                           />

                                                                           <button 
                                                                                type='button'
                                                                                className='bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-gray-200/90 text-red-400/60 font-semibold p-2 rounded-lg cursor-pointer button ' 
                                                                                onClick={(e)=>{
                                                                                     setNewLanguages(prev => Array.isArray(prev) ? [...prev.filter((_:Record<string, any>, i:number) => i !== idx)] : [])
                                                                                }}
                                                                                style={
                                                                                     loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                }
                                                                           >
                                                                                <Trash size={16} strokeWidth={2} />
                                                                           </button>
                                                                      </div>   
                                                                 </div>
                                                            )
                                                       })}                                                            
                                                  </div>
                                             </div>
                                        </div>
                                   )}

                                   {rsSection === "extras" && (
                                        <div className=' w-full h-full flex flex-col gap-4 justify-start items-start bgkrono-700/62 backdropblur-[1px] border[1.3px] borderkrono-700/90 rounded2xl p-1 '>                                              
                                             <label htmlFor="interest" 
                                                  className={` w-full flex flex-col justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-2 `}
                                             >
                                                  <div className=' pl-1 mb-0.5 text-[13px] uppercase '>Centre d'intérêt</div>

                                                  <div className={` w-full border-[1.8px] ${newInterest.meta_data.length > 0? "border-krono-navy-700/90" : "border-krono-navy-700/55"} p-3 rounded-2xl `}>
                                                       <div className={` w-full max-h-[11rem] max-md:max-h-[15rem] flex flex-row flex-wrap justify-start items-start gap-2.5 p-1.25 overflow-auto scroll-auto snap-y snap-mandatory `}>
                                                            {newInterest.meta_data.length > 0 && newInterest.meta_data.map((it:string, idx:number) => (
                                                                 <div key={`${it}_${idx}`} 
                                                                      className=" max-w-[90%] flex flex-row justify-center items-center gap-1.5 text-[12px] font-medium bg-krono-navy-700/62 border-[1.3px] border-krono-navy-700 rounded-full px-2 py-1 ">
                                                                      <div className=" max-w-[90%] max-h-18 overflow-auto snap-y snap-x snap-mandatory rounded-2xl ">{it}</div>
                                                                      <button 
                                                                           type="button"
                                                                           className=' text-red-400/65 bg-none hover:text-red-400/95 hover:shadow hover:shadow-red-500/75 hover:rotate-90 cursor-pointer button transition-all duration-400 ease '
                                                                           onClick={(e)=>{
                                                                                // const newIt = newInterest.meta_data.filter((cIt:string) => cIt !== it );
                                                                                setNewInterest(prev=>({...prev, meta_data: (Array.isArray(prev.meta_data) ? prev.meta_data : []).filter((cIt:string, i:number) => idx !== i )}));
                                                                           }} 
                                                                           disabled={loading}
                                                                           style={
                                                                                loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                           }
                                                                      >
                                                                           <X size={16} strokeWidth={2} />
                                                                      </button>                                                                                              
                                                                 </div>                                                            
                                                            ))}
                                                       </div> 
                                                       
                                                       <div className=' w-full flex flex-row justify-end items-center gap-3 mt-4 '>
                                                            <input 
                                                                 type="text" 
                                                                 id="interest"
                                                                 placeholder='Canva...'
                                                                 className=' w-62 max-md:w-42 text-[15px] font-medium focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                 value={currentInterest}
                                                                 onChange={(e) => setCurrentInterest(e.target.value)} 
                                                                 onKeyPress={(e) => {
                                                                      if (e.key === "Enter") {
                                                                           e.preventDefault();
                                                                           if (currentInterest === "" ) return;

                                                                           setNewInterest(prev=>({...prev, meta_data:[...prev.meta_data, currentInterest]}));
                                                                           setCurrentInterest("");
                                                                      }
                                                                 }}
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            />

                                                            <button type='button' className=' w-12 flex justify-center items-center text-center bg-cyan-400/25 hover:bg-cyan-400/35 text-amber-400/75 hover:text-amber-400/85 hover:scale-105 p-1.5 rounded-xs button cursor-pointer '
                                                                 onClick={(e) =>{
                                                                      e.preventDefault();
                                                                      if (currentInterest === "" ) return;
                                                                      
                                                                      setNewInterest(prev=>({...prev, meta_data:[...prev.meta_data, currentInterest]}));
                                                                      setCurrentInterest("");
                                                                 }}
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            >
                                                                 <Plus size={18} strokeWidth={2} className=' ' />
                                                            </button>
                                                       </div>
                                                  </div>
                                             </label>                                                              
                                             
                                             <div className=' w-full flex flex-col gap-4 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-3' >
                                                  <div className=' shrink-0 w-full flex flex-row max-md:flex-col max-md:justify-between justify-between items-center gap-3 text-[16px] ' >
                                                       <div className=' pl-1 text-[13px] uppercase tracking-widest '>Distinction/Récompense</div>
                                                       
                                                       <div className=' relative max-md:w-full max-md:justify-between flex flex-row justify-center items-center gap-3 ' >
                                                            <button 
                                                                 type='button'
                                                                 className=' shrink-0 flex justify-center items-center text-center text-[14px] font-medium bg-cyan-400/25 hover:bg-cyan-400/35 text-amber-400/75 hover:text-amber-400/85 rounded-lg p-1.5 cursor-pointer button ' 
                                                                 onClick={()=>{
                                                                      const newAwId = crypto.randomUUID(); // Générer un ID unique pour le projet temporaire
                                                                      setNewAwards(prev=> Array.isArray(prev) ? [{id: newAwId, title:`Distinction ${newAwards.length + 1}`}, ...prev] : [{id: newAwId, title:`Distinction ${newAwards.length + 1}`}]);
                                                                      setIsOpen(prev => ({...prev, [`${newAwId}`]: false}));                                                                           
                                                                 }}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            >
                                                                 <Plus size={16} strokeWidth={2.5} /> Ajouter
                                                            </button>

                                                            <Vault
                                                                 children={existingAwards}
                                                                 selected={newAwards}
                                                                 setSelected={setNewAwards}
                                                            />
                                                       </div>                                                  
                                                  </div>

                                                  <div className=' w-full h-[13rem] max-md:h-[22rem] h[70vh] px-2 flex flex-col justify-start items-center gap-3 overflow-auto snap-y snap-mandatory ' >
                                                       {newAwards && newAwards.map((aw, idx)=>{
                                                            const title = aw["title"] || "";
                                                            const issuer = aw["issuer"] || "";
                                                            const description = aw["description"] || "";
                                                            const obtaining_date:Date = aw["obtaining_date"] || new Date();
                                                            
                                                            return (
                                                                 <div key={`${aw.id}_${idx}`}
                                                                      className=' shrink-0 w-full flex flex-col justify-start items-start gap-3 bg-krono-navy-700/62 p-1.5 rounded-xl ' 
                                                                 >
                                                                      <div className=' shrink-0 w-full flex flex-row justify-between items-center pb-1.25 border-b-[1.3px] border-b-krono-gray-500/25 ' >
                                                                           <div className=' flex flex-row justify-center items-center gap-4 ' >
                                                                                <Star size={16} strokeWidth={1.5} className=' text-amber-400/90 ' />

                                                                                <button 
                                                                                     type='button'
                                                                                     className=' flex flex-row justify-center items-center gap-2 cursor-pointer active:translate-y-1 transition-all duration-300 ease '
                                                                                     onClick={(e)=>{
                                                                                          setIsOpen(prev => ({...prev, [aw.id]: prev[aw.id] !== undefined ? !prev[aw.id] : true}));
                                                                                     }}
                                                                                     style={
                                                                                          loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                     }
                                                                                >
                                                                                     <div className=' text-[14px] font-medium ' >{title}</div>
                                                                                     <ChevronDown size={20} strokeWidth={2} className={` ml-5 transition-all duration-300 ${isOpen[aw.id] ? " rotate-180 " : " rotate-0 "}`} />
                                                                                </button>                                                                                     
                                                                           </div>

                                                                           <button
                                                                                type='button' 
                                                                                className=' rounded-lg p-1 text-red-400/75 bg-red-400/25 hover:bg-red-400/35 border-[1.3px] border-transparent hover:border-red-400/35 cursor-pointer buttton ' 
                                                                                style={
                                                                                     loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                }
                                                                                onClick={()=>{
                                                                                     // const instNewAw = [...newAwards];
                                                                                     // const NewInstNewAw = instNewAw.filter((cAw) => cAw !== aw && cAw.id !== aw.id );
                                                                                     setNewAwards(prev=> Array.isArray(prev) ? [...prev.filter((cAw) => cAw.id !== aw.id )] : []);
                                                                                }}
                                                                           >
                                                                                <Trash size={18} strokeWidth={1.5} />
                                                                           </button>
                                                                      </div>

                                                                      {isOpen[aw.id] && (
                                                                           <div className=' shrink-0 slide-bottom relative w-full grid md:grid-cols-2 max-md:grid-cols-1 gap-5 justify-start items-start '
                                                                                // style={{scrollbarWidth: "none"}}
                                                                           >
                                                                                <label htmlFor='title' 
                                                                                     className=' col-span-1 flex flex-col '>
                                                                                     <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-wider'>Titre</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                     <input 
                                                                                          type='text' 
                                                                                          id='title'
                                                                                          placeholder="Tableau d'honneur"
                                                                                          className=' w-full focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                          required
                                                                                          value={title}
                                                                                          onChange={(e) => {
                                                                                               // const instNewAw = [...newAwards];
                                                                                               const newTitle = e.target.value;
                                                                                               // instNewAw[idx] = {...aw, ["title"]: newTitle };
                                                                                               setNewAwards(prev=>[...prev.map((cAw, i)=> i === idx ? {...cAw, ["title"]: newTitle} : {...cAw})]);
                                                                                               e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                                               e.currentTarget.classList.add("border-krono-navy-700/60");
                                                                                          }} 
                                                                                          onBlur={(e) => {
                                                                                               if (!newAwards[idx].title) {
                                                                                                    toast.error("Veuillez remplir le champs Titre!");
                                                                                                    e.currentTarget.classList.add("border-krono-red-500/65");
                                                                                                    e.currentTarget.classList.remove("border-krono-navy-700/60");                                                                                               
                                                                                               }
                                                                                          }}
                                                                                          disabled={loading}
                                                                                          style={
                                                                                               loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                          }
                                                                                     />
                                                                                </label>
                                                                                     
                                                                                <label htmlFor='description' 
                                                                                     className=' col-span-1 flex flex-col '>
                                                                                     <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '>Description</div>
                                                                                     <input 
                                                                                          type='text' 
                                                                                          id='description'
                                                                                          placeholder='Description'
                                                                                          className=' w-full focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                          value={description}
                                                                                          onChange={(e) => {
                                                                                               // const instNewAw = [...newAwards];
                                                                                               const newDesc = e.target.value;
                                                                                               // instNewAw[idx] = {...aw, ["description"]: newDesc };
                                                                                               setNewAwards(prev => prev.map((cAw, i) => i === idx ? {...cAw, ["description"]: newDesc} : {...cAw}));
                                                                                          }} 
                                                                                          disabled={loading}
                                                                                          style={
                                                                                               loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                          }
                                                                                     />
                                                                                </label> 
                                                                                     
                                                                                <label htmlFor='issuer' 
                                                                                     className=' flex flex-col '>
                                                                                     <div className=' flex pl-1 mb-0.75 text-[13px] uppercase tracking-widest '>Entité octroyante <span className=' text-red-400/65 font-bold ' >&nbsp;*</span></div>
                                                                                     <input 
                                                                                          type='issuer' 
                                                                                          id='college'
                                                                                          placeholder='Universié X'
                                                                                          className=' w-full focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                          required
                                                                                          value={issuer}
                                                                                          onChange={(e) => {
                                                                                               // const instNewAw = [...newAwards];
                                                                                               const newIssuer = e.target.value;
                                                                                               // instNewAw[idx] = {...aw, ["issuer"]: newIssuer };
                                                                                               // setNewAwards(instNewAw);
                                                                                               setNewAwards(prev => prev.map((cAw, i) => i === idx ? {...cAw, ["issuer"]: newIssuer} : {...cAw}));
                                                                                               e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                                               e.currentTarget.classList.add("border-krono-navy-700/60");
                                                                                          }} 
                                                                                          onBlur={(e) => {
                                                                                               if (!newAwards[idx].issuer) {
                                                                                                    toast.error("Veuillez remplir le champs Entité Octroyante!");
                                                                                                    e.currentTarget.classList.add("border-krono-red-500/65");
                                                                                                    e.currentTarget.classList.remove("border-krono-navy-700/60");
                                                                                               }
                                                                                          }}
                                                                                          disabled={loading}
                                                                                          style={
                                                                                               loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                          }
                                                                                     />
                                                                                </label> 
                                                                                
                                                                                <label htmlFor='obtaining_date' 
                                                                                     className=' flex flex-col '>
                                                                                     <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-widest'>Année d'obtention</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                     
                                                                                     <Select 
                                                                                          // une liste des 50 dernières années en passant par la courante pour les 50 prochaines
                                                                                          values={Array.from({length: 101}, (_, i) => (new Date().getFullYear() - 50 + i).toString())}
                                                                                          value={obtaining_date.getFullYear().toString()}
                                                                                          onSelect={(selected)=>{
                                                                                               setNewAwards(prev => prev.map((cAw, i) => i === idx ? {...cAw, ["obtaining_date"]: new Date(`${selected}-01-01`)} : {...cAw}));
                                                                                          }}
                                                                                          dropdownClassName={"w-full flex flex-row justify-center items-center "}
                                                                                          triggerClassName={" w-full flex flex-row justify-between items-center gap-2 text-[14px] bg-krono-navy-700 border[1.5px] borderkrono-700 focusborder-krono-navy-700/95 p-1.5 rounded-lg cursor-pointer transition duration-300 ease"}
                                                                                          ulClassName={"slide-top h-[8rem] bottom-full w-full flex flex-col justify-start items-start gap-1 bg-krono-navy-700 rounded-lg shadow-black/35 shadow-[0_5px_12px_-1px] shadowlg p-1 overflow-y-auto scroll-auto scrollbar-thin scrollbar-thumb-krono-gray-500/50 scrollbar-track-krono-navy-700/50 "}
                                                                                          liClassName={" w-full justify-between bg-krono-navy-800/30 p-1.5 text-[13px] border-[1.8px] border-transparent hover:border-krono-gray-200/30 rounded-lg transition duration-300 esae "}
                                                                                          liSelectedClassName={" w-full justify-between bg-krono-navy-800/50 p-1.5 text-[14px] rounded-lg transition duration-300 esae "}
                                                                                     />
                                                                                </label>                                                                                              
                                                                           </div>
                                                                      )}
                                                                 </div>                                                                      
                                                            )
                                                       })}
                                                  </div> 
                                             </div> 

                                             <div className=' w-full h-full shrink-0 flex flex-col gap-4 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-3' >
                                                  <div className=' shrink-0 w-full flex flex-row max-md:flex-col max-md:justify-between justify-between items-center gap-3 text-[16px] ' >
                                                       <div className=' pl-1 text-[13px] uppercase tracking-widest '>Engagement</div>

                                                       <div className=' relative max-md:w-full max-md:justify-between flex flex-row justify-center items-center gap-3 ' >
                                                            <button 
                                                                 type='button'
                                                                 className=' shrink-0 flex justify-center items-center text-center text-[14px] font-medium bg-cyan-400/25 hover:bg-cyan-400/35 text-amber-400/75 hover:text-amber-400/85 rounded-lg p-1.5 cursor-pointer button transition-all duration-200 ease-cubic-bezier ' 
                                                                 onClick={()=>{
                                                                      const newEngId = crypto.randomUUID(); // Générer un ID unique pour le projet temporaire
                                                                      setNewEngagements(prev=> Array.isArray(prev) ? [{keyId: newEngId, title:"title", startDate:null, endDate:null}, ...prev] : [{keyId: newEngId, title:"title", startDate:null, endDate:null}]);
                                                                      setIsOpen(prev => ({...prev, [`${newEngId}`]: false}));                                                                           
                                                                 }}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            >
                                                                 <Plus size={16} strokeWidth={2.5} />Ajouter
                                                            </button>

                                                            <Vault
                                                                 children={existingEngagements}
                                                                 selected={newEngagements}
                                                                 setSelected={setNewEngagements}
                                                            />
                                                       </div>
                                                  </div>

                                                  <div className=' w-full h-full h[70vh] px-2 mt-1 flex flex-col justify-start items-center gap-4 overflow-auto snap-y snap-mandatory ' >
                                                  {newEngagements && newEngagements.map((eng, idx)=>{
                                                       const eng_title = eng["title"] || "";
                                                       const eng_description = eng["description"] || "";
                                                       const organization = eng["organization"] || "";
                                                       const role = eng["role"] || "";
                                                       const type = eng["type"] || "";
                                                       const startDate:Date | null = eng["startDate"];
                                                       const endDate:Date | null = eng["endDate"];
                                                       const isOngoing:boolean = eng["isOngoing"];
                                                       const url:string = eng["url"];
                                                       
                                                       return (
                                                            <div key={`${eng.keyId}_${idx}`}
                                                                 className=' shrink-0 w-full flex flex-col justify-start items-start gap-3 bg-krono-navy-700/62 p-1.5 rounded-xl  ' 
                                                            >
                                                                 <div className=' shrink-0 w-full flex flex-row justify-between items-center pb-2 border-b-[1.3px] border-b-krono-gray-500/25 ' >
                                                                      <div className=' flex flex-row justify-center items-center gap-4 ' >
                                                                           <div className=' w-2 h-2 rounded-full bg-cyan-400/90 ' />

                                                                           <button
                                                                                type='button'
                                                                                className=' flex flex-row justify-center items-center gap-2 cursor-pointer active:translate-y-1 transition-all duration-300 ease '
                                                                                onClick={(e)=>{
                                                                                     setIsOpen(prev => ({...prev, [eng.keyId]: prev[eng.keyId] !== undefined ? !prev[eng.keyId] : true}));
                                                                                }}
                                                                                style={
                                                                                     loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                }
                                                                           >
                                                                                <div className=' text-[14px] font-medium ' >{eng_title}</div>
                                                                                <ChevronDown size={20} strokeWidth={2} className={` ml-5 transition-all duration-300 ${isOpen[eng.keyId] ? " rotate-180 " : " rotate-0 "}`} />
                                                                           </button>                                                                                     
                                                                      </div>

                                                                      <button
                                                                           type='button' 
                                                                           className=' rounded-lg p-1 text-red-400/75 bg-red-400/25 hover:bg-red-400/35 border-[1.3px] border-transparent hover:border-red-400/35 cursor-pointer buttton ' 
                                                                           style={
                                                                                loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                           }
                                                                           onClick={()=>{
                                                                                setNewEngagements(prev=> Array.isArray(prev) ? [...prev.filter((e) => e !== eng && e.keyId !== eng.keyId )] : []);
                                                                           }}
                                                                      >
                                                                           <Trash size={18} strokeWidth={1.5} />
                                                                      </button>
                                                                 </div>

                                                                 {isOpen[eng.keyId] && (
                                                                 <ScrollReveal duration={0.8} origin="top" ease="easeOut" className="w-full overflowauto ">
                                                                      <div className=' shrink-0 slidebottom relative w-full grid md:grid-cols-2 max-md:grid-cols-1 gap-5 justify-start items-start '
                                                                           // style={{scrollbarWidth: "none"}}
                                                                      >
                                                                           <label htmlFor='engagementType' className=' col-span-1 flex flex-col '>
                                                                                <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-wider'>Type</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                <Select 
                                                                                     values={['Leadership', 'Bénévolat', "Association", 'Club', 'Autre']}
                                                                                     value={type ? `${type === "leadership" ? "Leadership" : type === "volunteering" ? "Bénévolat" : type === "association" ? "Association" : type === "club" ? "Club" : "Autre"}` : "Sélectionner un type d'engagement"}
                                                                                     onSelect={(selected)=>{
                                                                                          const newType = selected === "Leadership" ? "leadership" : selected === "Bénévolat" ? "volunteering" : selected === "Association" ? "association" : selected === "Club" ? "club" : "other";
                                                                                          setNewEngagements(prev => (Array.isArray(prev) ? prev : []).map((p, i) => i === idx ? {...p, type:newType} : {...p}));
                                                                                     }}
                                                                                     dropdownClassName={"w-[18rem]max-md: w-full flex flex-row justify-center items-center "}
                                                                                     triggerClassName={" w-full flex flex-row justify-between items-center gap-2 text-[14px] bg-krono-navy-800/30 border-[1.5px] border-krono-navy-700/90 p-1.5 rounded-lg cursor-pointer transition duration-300 ease"}
                                                                                     ulClassName={"slide-bottom h-[9rem] top-full w-full flex flex-col gap-1 bg-linear-to-br from-krono-navy-700 from-30% to-krono-navy-800 backdrop-blur-[2px] rounded-lg shadow-black/35 shadow-[0_5px_12px_-1px] shadowlg p-1 overflow-y-auto scroll-auto scrollbar-thin scrollbar-thumb-krono-gray-500/50 scrollbar-track-krono-navy-700/50 "}
                                                                                     liClassName={" w-full justify-between bg-krono-blue-500/10 p-1.5 text-[12px] border-[1.8px] border-transparent hover:border-krono-gray-200/30 rounded-lg transition duration-300 esae "}
                                                                                     liSelectedClassName={" w-full justify-between bg-krono-blue-500/25 p-1.5 text-[13px] rounded-lg transition duration-300 esae "}
                                                                                />
                                                                           </label>

                                                                           <label htmlFor='organization' className=' col-span-1 flex flex-col '>
                                                                                <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-wider'>Structure/Entreprise</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                <input 
                                                                                     type='text' 
                                                                                     id='organization'
                                                                                     placeholder='StarkCorp'
                                                                                     className=' w-full bg-krono-navy-800/30 backdrop-blur-[2px] focus:border-krono-gray-500/40 focus:outline-0 border-[1.8px] border-krono-gray-500/20 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                     required
                                                                                     value={organization || ""}
                                                                                     onChange={(e) => {
                                                                                          const newTitle = e.target.value;
                                                                                          setNewEngagements(prev => (Array.isArray(prev) ? prev : []).map((p, i) => i === idx ? {...p, organization:newTitle} : {...p}));
                                                                                     }} 
                                                                                     style={
                                                                                          loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                     }
                                                                                />
                                                                           </label>
                                                                                
                                                                           <label htmlFor='title' 
                                                                                className=' col-span-1 flex flex-col '>
                                                                                <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-widest'>Titre/Poste</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                <input 
                                                                                     type='text' 
                                                                                     id='title'
                                                                                     placeholder='Ingénieur en propulsion'
                                                                                     className=' w-full bg-krono-navy-800/30 backdrop-blur-[2px] focus:border-krono-gray-500/40 focus:outline-0 border-[1.8px] border-krono-gray-500/20 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                     required
                                                                                     value={eng_title || ""}
                                                                                     onChange={(e) => {
                                                                                          const newTitle = e.target.value;
                                                                                          setNewEngagements(prev => (Array.isArray(prev) ? prev : []).map((p, i) => i === idx ? {...p, title:newTitle} : {...p}));
                                                                                     }} 
                                                                                     style={
                                                                                          loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                     }
                                                                                />
                                                                           </label> 
                                                                                
                                                                           <label htmlFor='role' 
                                                                                className=' mdcol-span-2 flex flex-col '>
                                                                                <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-widest'>Rôle/Responsabilité</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                <input 
                                                                                     type='text' 
                                                                                     id='role'
                                                                                     placeholder='Mener des recherches sur les moteurs à propulsion ionique'
                                                                                     className=' w-full bg-krono-navy-800/30 backdrop-blur-[2px] focus:border-krono-gray-500/40 focus:outline-0 border-[1.8px] border-krono-gray-500/20 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                     required
                                                                                     value={role || ""}
                                                                                     onChange={(e) => {
                                                                                          const newTitle = e.target.value;
                                                                                          setNewEngagements(prev => (Array.isArray(prev) ? prev : []).map((p, i) => i === idx ? {...p, role:newTitle} : {...p}));
                                                                                     }} 
                                                                                     style={
                                                                                          loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                     }
                                                                                />
                                                                           </label> 
                                                                           
                                                                           <div className={`relative mdcol-span-2 rangeMonthsContainer `}>
                                                                                <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span>Période</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>                                                                                          
                                                                                                                                                                     
                                                                                <RangeMonthsDropDown
                                                                                     triggerContent={
                                                                                          <div className=' flex justify-between items-center gap-4 font-medium w-full text-[15px] bg-krono-navy-800/30 backdrop-blur-[2px] focus:border-krono-gray-500/40 focus:outline-0 border-[1.8px] border-krono-gray-500/20 p-1.5 rounded-xl button cursor-pointer '
                                                                                          >                                                       
                                                                                               <div className=' shrink-0 w-3/4 flex justify-around items-center gap-1.5 ' >
                                                                                                    <div>
                                                                                                         {startDate ? fmtMonth(startDate) : "-------- ----"}
                                                                                                    </div>
                                                                                                    <ArrowRight size={22} strokeWidth={2} />
                                                                                                    <div>
                                                                                                         {endDate!== null ? fmtMonth(endDate) : isOngoing ? "En cours" : "-------- ----"}
                                                                                                    </div>
                                                                                               </div>
                                        
                                                                                               <div className=' flex justify-center items-center gap-0.5' >
                                                                                                    {/* <ChevronDown size={20} strokeWidth={1.5} className={`transition-all duration-300 ease `} /> */}
                                                                                                    <CalendarDays size={22} strokeWidth={1.5} className=' shrink-0' />
                                                                                               </div>
                                                                                          </div>
                                                                                     }
                                                                                     contentDrop={
                                                                                          <RangeMonths 
                                                                                               value={
                                                                                                    {"from": startDate, "to": endDate}
                                                                                               } 
                                                                                               onChange={(newRange, isOngoing) => {
                                                                                                    setNewEngagements(prev => (Array.isArray(prev) ? prev : []).map((p, i) => i === idx ? {...p, startDate: newRange.from, endDate: newRange.to, isOngoing: isOngoing} : {...p}));
                                                                                               }} 
                                                                                               className='rangeMonths'
                                                                                          /> 
                                                                                     }
                                                                                     dropPosition='top'
                                                                                />
                                                                           </div> 

                                                                           <label htmlFor='url' 
                                                                                className=' '
                                                                           >
                                                                                <div className=' pl-1 mb-0.5 text-[13px] uppercase '>Lien utile</div>
                                                                                <div className=' flex flex-row justify-start items-center gap-3 px-2 rounded-xl border-[1.8px] bg-krono-navy-800/30 backdrop-blur-[2px] focus-within:border-krono-gray-500/40 border-krono-gray-500/20 ' >
                                                                                     <Globe size={15} strokeWidth={2} />
                                                                                     <input 
                                                                                          type="text" 
                                                                                          id="url"
                                                                                          placeholder='www.assos.com'
                                                                                          className=' w-full focus:outline-0 p-1.5 placeholder:font-normal text-[15px] font-medium '
                                                                                          value={url || ""}
                                                                                          onChange={(e)=>{
                                                                                               setNewEngagements(prev => (Array.isArray(prev) ? prev : []).map((p, i) => i === idx ? {...p, ["url"]:e.target.value} : {...p}));
                                                                                          }}
                                                                                          disabled={loading}
                                                                                          style={
                                                                                               loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                          }
                                                                                     />
                                                                                </div>                                                            
                                                                           </label>  

                                                                           <ExpeEngaDescriptionAI
                                                                                experienceId={eng.keyId}
                                                                                placeholder={`• Développement de...\n• Optimisation de...\n• Mise en place...`}
                                                                                className=' font-medium w-full text-[15px] bg-krono-navy-800/30 backdrop-blur-[2px] focus:border-krono-gray-500/40 focus:outline-0 border-[1.8px] border-krono-gray-500/20 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                suggestion={testSuggestion}
                                                                                infos={eng_description}
                                                                                setInfos={(infos)=>{
                                                                                     setNewEngagements(prev => (Array.isArray(prev) ? prev : []).map((p, i) => i === idx ? {...p, description:infos} : {...p}));
                                                                                }}
                                                                                loading={loading}
                                                                                open={isOpen[`eng_description_${eng.keyId}_Assist`] || false}
                                                                                setOpen={(open)=>{
                                                                                     setIsOpen(prev => ({...prev, [`eng_description_${eng.keyId}_Assist`]: open}));
                                                                                }}
                                                                                onSubmit={(payload)=>{
                                                                                     setAssistSubmit(prev=>({...prev, [`eng_description_${eng.keyId}_Assist`]:payload}));
                                                                                     setIsOpen(prev => ({...prev, [`eng_description_${eng.keyId}_Assist`]: true}));
                                                                                     setAiLoading(prev => ({...prev, [`eng_description_${eng.keyId}_Assist`]: true}));

                                                                                     // assitRequest(payload)
                                                                                }}
                                                                                onKeep = {(resp)=>{
                                                                                     if (!resp) return;

                                                                                     setNewXPs(prev=> Array.isArray(prev) ? [...prev.map((p, i)=> i === idx ? {...p, ["description"]: resp.suggestion.text } : p)] : [] );
                                                                                     setIsOpen(prev => ({...prev, [`eng_description_${eng.keyId}_Assist`]: false}));
                                                                                     setAiLoading(prev => ({...prev, [`eng_description_${eng.keyId}_Assist`]: false}));
                                                                                     setAssistSubmit(prev=>({...prev, [`eng_description_${eng.keyId}_Assist`]:{} as WandSubmit}));
                                                                                     
                                                                                     // update le statut applied à true
                                                                                     updateAssistResponseStatut(resp.generationId, 0, true);
                                                                                }}
                                                                                onRetry = {(resp)=>{
                                                                                     if (!resp) return;
                                                                                     // réutiliser le text de assitSubmit et appeleé la route
                                                                                     
                                                                                     setIsOpen(prev => ({...prev, [`eng_description_${eng.keyId}_Assist`]: false}));
                                                                                     setAiLoading(prev => ({...prev, [`eng_description_${eng.keyId}_Assist`]: true}));
                                                                                     
                                                                                     // update le statut applied à true
                                                                                     updateAssistResponseStatut(resp.generationId, 0, true);

                                                                                     // assitRequest(assistSubmit[`eng_description_${eng.keyId}_Assist`]);
                                                                                }}
                                                                                onIgnore ={(resp)=>{
                                                                                     setAssistSubmit(prev=>({...prev, [`eng_description_${eng.keyId}_Assist`]:{} as WandSubmit}));
                                                                                     setIsOpen(prev => ({...prev, [`eng_description_${eng.keyId}_Assist`]: false}));
                                                                                     setAiLoading(prev => ({...prev, [`eng_description_${eng.keyId}_Assist`]: false}));

                                                                                     // update le statut applied à true même si cela a été ignorer
                                                                                     if (!resp) return;
                                                                                     updateAssistResponseStatut(resp.generationId, 0, true);
                                                                                }} 
                                                                           />  
                                                                      </div>
                                                                 </ScrollReveal>
                                                                 )}
                                                            </div>
                                                       )
                                                  })}
                                                  </div>
                                             </div>

                                             <div className=' w-full flex flex-col gap-4 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-3' >
                                                  <div className=' shrink-0 w-full flex flex-row max-md:flex-col max-md:justify-between justify-between items-center gap-3 text-[16px] ' >
                                                       <div className=' pl-1 text-[13px] uppercase tracking-widest '>Références</div>
                                                       
                                                       <div className=' relative max-md:w-full max-md:justify-between flex flex-row justify-center items-center gap-3 ' >
                                                            <button 
                                                                 type='button'
                                                                 className=' shrink-0 flex justify-center items-center text-center text-[14px] font-medium bg-cyan-400/25 hover:bg-cyan-400/35 text-amber-400/75 hover:text-amber-400/85 rounded-lg p-1.5 cursor-pointer button ' 
                                                                 onClick={()=>{
                                                                      const newAwId = crypto.randomUUID(); // Générer un ID unique pour le projet temporaire
                                                                      setNewReferences(prev=> Array.isArray(prev) ? [{id: newAwId, name:`Responsable ${newAwards.length + 1}`}, ...prev] : [{id: newAwId, name:`Responsable ${newAwards.length + 1}`}]);
                                                                      setIsOpen(prev => ({...prev, [`${newAwId}`]: false}));                                                                           
                                                                 }}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            >
                                                                 <Plus size={16} strokeWidth={2.5} /> Ajouter
                                                            </button>

                                                            <Vault
                                                                 children={existingReferences}
                                                                 selected={newReferences}
                                                                 setSelected={setNewReferences}
                                                            />
                                                       </div>                                                  
                                                  </div>

                                                  <div className=' w-full h-[13rem] max-md:h-[22rem] h[70vh] px-2 flex flex-col justify-start items-center gap-3 overflow-y-auto snap-ysnap-mandatory ' >
                                                       {newReferences && newReferences.map((ref, idx)=>{
                                                            const name = ref["name"] || "";
                                                            const title = ref["title"] || "";
                                                            const structure = ref["structure"] || "";
                                                            const contact = ref["contact"] || "";
                                                            
                                                            return (
                                                                 <div key={`${ref.id}_${idx}`}
                                                                      className=' shrink-0 w-full flex flex-col justify-start items-start gap-3 bg-krono-navy-700/62 p-1.5 rounded-xl ' 
                                                                 >
                                                                      <div className=' shrink-0 w-full flex flex-row justify-between items-center pb-1.25 border-b-[1.3px] border-b-krono-gray-500/25 ' >
                                                                           <div className=' flex flex-row justify-center items-center gap-4 ' >
                                                                                <NetworkGrow size={16} strokeWidth={1.5} className=' text-amber-400/90 ' />

                                                                                <button 
                                                                                     type='button'
                                                                                     className=' flex flex-row justify-center items-center gap-2 cursor-pointer active:translate-y-1 transition-all duration-300 ease '
                                                                                     onClick={(e)=>{
                                                                                          setIsOpen(prev => ({...prev, [ref.id]: prev[ref.id] !== undefined ? !prev[ref.id] : true}));
                                                                                     }}
                                                                                     style={
                                                                                          loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                     }
                                                                                >
                                                                                     <div className=' text-[14px] font-medium ' >{name}</div>
                                                                                     <ChevronDown size={20} strokeWidth={2} className={` ml-5 transition-all duration-300 ${isOpen[ref.id] ? " rotate-180 " : " rotate-0 "}`} />
                                                                                </button>                                                                                     
                                                                           </div>

                                                                           <button
                                                                                type='button' 
                                                                                className=' rounded-lg p-1 text-red-400/75 bg-red-400/25 hover:bg-red-400/35 border-[1.3px] border-transparent hover:border-red-400/35 cursor-pointer buttton ' 
                                                                                style={
                                                                                     loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                }
                                                                                onClick={()=>{
                                                                                     setNewReferences(prev=> (Array.isArray(prev) ? prev : []).filter((r) => r !== ref && r.id !== ref.id ));
                                                                                }}
                                                                           >
                                                                                <Trash size={18} strokeWidth={1.5} />
                                                                           </button>
                                                                      </div>

                                                                      {isOpen[ref.id] && (
                                                                           <div className=' shrink-0 slide-bottom relative w-full grid md:grid-cols-2 max-md:grid-cols-1 gap-5 justify-start items-start '
                                                                                // style={{scrollbarWidth: "none"}}
                                                                           >
                                                                                     
                                                                                <label htmlFor='name' 
                                                                                     className=' col-span-1 flex flex-col '>
                                                                                     <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '>Nom et Prénom</div>
                                                                                     <input 
                                                                                          type='text' 
                                                                                          id='name'
                                                                                          placeholder='Joe RIYU'
                                                                                          className=' w-full focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                          value={name}
                                                                                          required
                                                                                          onChange={(e) => {
                                                                                               const newV = e.target.value;
                                                                                               setNewReferences(prev=> (Array.isArray(prev) ? prev : []).map((r, i) => i === idx ? ({...r, name: newV}) : ({...r}) ));
                                                                                               e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                                               e.currentTarget.classList.add("border-krono-navy-700/60");
                                                                                          }} 
                                                                                          onBlur={(e) => {
                                                                                               if (!name) {
                                                                                                    toast.error("Veuillez remplir le champs Nom et Prénom!");
                                                                                                    e.currentTarget.classList.add("border-krono-red-500/65");
                                                                                                    e.currentTarget.classList.remove("border-krono-navy-700/60");                                                                                               
                                                                                               }
                                                                                          }}
                                                                                          disabled={loading}
                                                                                          style={
                                                                                               loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                          }
                                                                                     />
                                                                                </label> 

                                                                                <label htmlFor='title' 
                                                                                     className=' col-span-1 flex flex-col '>
                                                                                     <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-wider'>Titre / Poste</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                     <input 
                                                                                          type='text' 
                                                                                          id='title'
                                                                                          placeholder="Docteur en | Prof de | Responsable du..."
                                                                                          className=' w-full focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                          required
                                                                                          value={title}
                                                                                          onChange={(e) => {
                                                                                               const newV = e.target.value;
                                                                                               setNewReferences(prev=> (Array.isArray(prev) ? prev : []).map((r, i) => i === idx ? ({...r, title: newV}) : ({...r}) ));
                                                                                               e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                                               e.currentTarget.classList.add("border-krono-navy-700/60");
                                                                                          }} 
                                                                                          onBlur={(e) => {
                                                                                               if (!title) {
                                                                                                    toast.error("Veuillez remplir le champs Titre / Poste!");
                                                                                                    e.currentTarget.classList.add("border-krono-red-500/65");
                                                                                                    e.currentTarget.classList.remove("border-krono-navy-700/60");                                                                                               
                                                                                               }
                                                                                          }}
                                                                                          disabled={loading}
                                                                                          style={
                                                                                               loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                          }
                                                                                     />
                                                                                </label>
                                                                                     
                                                                                <label htmlFor='structure' 
                                                                                     className=' flex flex-col '>
                                                                                     <div className=' flex pl-1 mb-0.75 text-[13px] uppercase tracking-widest '>Structure / Entreprise<span className=' text-red-400/65 font-bold ' >&nbsp;*</span></div>
                                                                                     <input 
                                                                                          type='structure' 
                                                                                          id='college'
                                                                                          placeholder='Universié X | Société du...'
                                                                                          className=' w-full focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                          required
                                                                                          value={structure}
                                                                                          onChange={(e) => {
                                                                                               const newV = e.target.value;
                                                                                               setNewReferences(prev=> (Array.isArray(prev) ? prev : []).map((r, i) => i === idx ? ({...r, structure: newV}) : ({...r}) ));
                                                                                               e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                                               e.currentTarget.classList.add("border-krono-navy-700/60");
                                                                                          }} 
                                                                                          onBlur={(e) => {
                                                                                               if (!structure) {
                                                                                                    toast.error("Veuillez remplir le champs Structure / Entreprise");
                                                                                                    e.currentTarget.classList.add("border-krono-red-500/65");
                                                                                                    e.currentTarget.classList.remove("border-krono-navy-700/60");
                                                                                               }
                                                                                          }}
                                                                                          disabled={loading}
                                                                                          style={
                                                                                               loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                          }
                                                                                     />
                                                                                </label> 
                                                                                     
                                                                                <label htmlFor='contact' 
                                                                                     className=' flex flex-col '>
                                                                                     <div className=' flex pl-1 mb-0.75 text-[13px] uppercase tracking-widest '>contact: Tel ou Mail<span className=' text-red-400/65 font-bold ' >&nbsp;*</span></div>
                                                                                     <input 
                                                                                          type='text' 
                                                                                          id='contact'
                                                                                          placeholder='+0000000 | reference@ftv.co'
                                                                                          className=' w-full focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                          required
                                                                                          value={contact}
                                                                                          onChange={(e) => {
                                                                                               const newV = e.target.value;
                                                                                               setNewReferences(prev=> (Array.isArray(prev) ? prev : []).map((r, i) => i === idx ? ({...r, contact: newV.trim()}) : ({...r}) ));
                                                                                               e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                                               e.currentTarget.classList.add("border-krono-navy-700/60");
                                                                                          }} 
                                                                                          onBlur={(e) => {
                                                                                               if (!contact.trim()) {
                                                                                                    toast.error("Veuillez remplir le champs Contact avec des infos valides");
                                                                                                    e.currentTarget.classList.add("border-krono-red-500/65");
                                                                                                    e.currentTarget.classList.remove("border-krono-navy-700/60");
                                                                                               }
                                                                                          }}
                                                                                          disabled={loading}
                                                                                          style={
                                                                                               loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                          }
                                                                                     />
                                                                                </label> 
                                                                                                                                                                               
                                                                           </div>
                                                                      )}
                                                                 </div>                                                                      
                                                            )
                                                       })}
                                                  </div> 
                                             </div>
                                        </div>
                                   )}

                                   {rsSection === "projects" && (
                                        <div className=' w-full h-full flex flex-col gap-4 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-2 '> 
                                             <div className=' relative w-full flex flex-row justify-between items-center gap-3  ' >
                                                  <button 
                                                       type='button'
                                                       className=' flex justify-center items-center gap-1.5 text-center text-[14px] font-medium text-krono-emerald-500/70 hover:text-krono-emerald-500/80 bg-krono-emerald-500/20 hover:bg-krono-emerald-500/25 rounded-lg border border-dashed border-transparent hover:border-krono-emerald-500/85 p-1.5 cursor-pointer button ' 
                                                       onClick={()=>{
                                                            const newProjectId = crypto.randomUUID(); // Générer un ID unique pour le projet temporaire
                                                            setNewProjects(prev=> Array.isArray(prev) 
                                                                 ? [{id: newProjectId, title:`Projet n° ${newProjects.length + 1}`, description:"", coverImage:[], gallery:[], link:"", skills:[], participants:[], start_date:null, end_date:null, is_current:false, docsSup:[]}, ...prev] 
                                                                 : [{id: newProjectId, title:`Projet n° ${newProjects.length + 1}`, description:"", coverImage:[], gallery:[], link:"", skills:[], participants:[], start_date:null, end_date:null, is_current:false, docsSup:[]}]
                                                            );
                                                            setIsOpen(prev => ({...prev, [`${newProjectId}`]: false}));
                                                       }}
                                                       disabled={loading}
                                                       style={
                                                            loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                       }
                                                  >
                                                       <Plus size={16} strokeWidth={2.5} /> Nouveau
                                                  </button>

                                                  <Vault
                                                       children={projects}
                                                       selected={addedPrevProjects}
                                                       setSelected={setAddedPrevProjects}
                                                  />
                                             </div>

                                             <div className=' w-full h[70vh] px-2 flex flex-col justify-start items-center gap-4 overflow-auto snap-y snap-mandatory ' >
                                                  {addedPrevProjects.length > 0 && addedPrevProjects.map((prev, i)=>( 
                                                       <div key={`${prev.id}_${i}`}
                                                            className=' shrink-0 w-full flex flex-row justify-between items-center bg-krono-navy-700/65 p-1.5 rounded-xl border-b-[1.3px] border-b-krono-navy-700/90 ' >
                                                            <div className=' flex flex-row justify-center items-center gap-4 ' >
                                                                 {/* <GripVertical size={16} strokeWidth={2} className=' cursor-grab ' /> */}

                                                                 <div className=' flex flex-row justify-center items-center gap-2 text-[14px] font-medium  '
                                                                      onClick={()=>{}}
                                                                 >Projet: {prev.title}
                                                                 </div>                                                                                     
                                                            </div>

                                                            <button 
                                                                 type='button'
                                                                 className=' rounded-lg p-1 text-red-400/75 bg-red-400/25 hover:bg-red-400/35 border-[1.3px] border-transparent hover:border-red-400/35 cursor-pointer buttton ' 
                                                                 onClick={()=>{
                                                                      const instAddedPrevPrj = [...addedPrevProjects];
                                                                      const NewInstAddedPrevPrj = instAddedPrevPrj.filter((p) => p !== prev && p.id !== prev.id );
                                                                      setAddedPrevProjects(NewInstAddedPrevPrj);
                                                                 }}
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            >
                                                                 <Trash size={18} strokeWidth={1.5} />
                                                            </button>
                                                       </div>                                                                 
                                                  ))}

                                                  {(newProjects?.length > 0) && newProjects?.map((prj, idx)=>{
                                                       const keyId = prj.id;
                                                       const title = prj["title"] || "";
                                                       const description = prj["description"] || "";
                                                       const link = prj["link"] || "";
                                                       const period = prj["period"] || "";
                                                       const projectSkills: string[] = prj["skills"] || [];
                                                       const participants: string[] = prj["participants"] || [];
                                                       const coverImage:File[] = prj["coverImage"] || [];
                                                       const gallery:File[] = prj["gallery"] || [];
                                                       let docsSup:File[] = prj["docsSup"] || [];
                                                       const setCoverImage = (image: File[]) =>{
                                                            const instNewPrj = [...newProjects];
                                                            const newcoverImage = [...(image || [])];
                                                            instNewPrj[idx] = {...prj, "coverImage": newcoverImage };
                                                            setNewProjects(instNewPrj);
                                                       };
                                                       const setGallery = (images: File[]) =>{
                                                            const instNewPrj = [...newProjects];
                                                            const newGallery = [...(images || [])];
                                                            instNewPrj[idx] = {...prj, ["gallery"]: newGallery };
                                                            setNewProjects(instNewPrj);
                                                       };
                                                       const setDocsSup = (doc: File[]) =>{  
                                                            const instNewPrj = [...newProjects];
                                                            const newDocsSup = [...(doc || [])];
                                                            instNewPrj[idx] = {...prj, ["docsSup"]: newDocsSup };
                                                            setNewProjects(instNewPrj);
                                                       };
                                                       return (
                                                            <div key={`${keyId}_${idx}`}
                                                                 className=' shrink-0 w-full flex flex-col justify-start items-start gap-3 bg-krono-navy-700/65 p-1.5 rounded-xl overflow-auto ' 
                                                            >
                                                                 <div className=' shrink-0 w-full flex flex-row justify-between items-center pb-1 border-b-[1.3px] border-b-krono-gray-500/25 ' >
                                                                      <div className=' flex flex-row justify-center items-center gap-4 ' >
                                                                           <div className=' flex flex-row justify-center items-center gap-2 cursor-pointer active:translate-y-1 transition-all duration-300 ease  '
                                                                                onClick={(e)=>{
                                                                                     if (loading) return;
                                                                                     setIsOpen(prev => ({...prev, [prj.id]: prev[prj.id] !== undefined ? !prev[prj.id] : true}));
                                                                                     // (e.currentTarget.lastChild as HTMLElement).classList.toggle("rotate-180")
                                                                                }}
                                                                                style={
                                                                                     loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                }
                                                                           >
                                                                                <div className=' text-[14px] font-medium ' >Projet: {title}</div>
                                                                                <ChevronDown size={20} strokeWidth={2} className={`ml-5 transition-all duration-300 ${isOpen[prj.id] ? " rotate-180 " : " rotate-0 "}`} />
                                                                           </div>                                                                                     
                                                                      </div>

                                                                      <button 
                                                                           type='button'
                                                                           className=' rounded-lg p-1 text-red-400/75 bg-red-400/25 hover:bg-red-400/35 border-[1.3px] border-transparent hover:border-red-400/35 cursor-pointer buttton ' 
                                                                           disabled={loading}
                                                                           style={
                                                                                loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                           }
                                                                           onClick={()=>{
                                                                                const instNewPrj = [...newProjects];
                                                                                const NewInstNewPrj = instNewPrj.filter((p) => p !== prj && p.id !== prj.id );
                                                                                setNewProjects(NewInstNewPrj);
                                                                           }}
                                                                      >
                                                                           <Trash size={18} strokeWidth={1.5} />
                                                                      </button>
                                                                 </div>

                                                                 {isOpen[prj.id] && (
                                                                      <div className=' shrink-0 slide-bottom relative w-full grid md:grid-cols-2 max-md:grid-cols-1 gap-6 text-[16px] '
                                                                           // style={{scrollbarWidth: "none"}}
                                                                      >
                                                                           <label htmlFor='projectName' 
                                                                                className=' md:col-span-2 md:col-start-1 font-medium'>
                                                                                <div className=' flex pl-1 mb-0.5 text-[13px] '>Nom du projet <span className=' text-red-400/65 font-bold ' >&nbsp;*</span></div>
                                                                                <input 
                                                                                     type='text' 
                                                                                     id='projectName' 
                                                                                     placeholder='Projet 402...'
                                                                                     className=' w-full text-[15px] focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                     value={title}
                                                                                     onChange={(e) => {
                                                                                          const instNewPrj = [...newProjects];
                                                                                          const newTitle = e.target.value;
                                                                                          instNewPrj[idx] = {...prj, ["title"]: newTitle };
                                                                                          setNewProjects(instNewPrj);
                                                                                          e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                                          e.currentTarget.classList.add("border-krono-gray-500/10");
                                                                                     }}
                                                                                     onBlur={(e) => {
                                                                                          if (!newProjects[idx].title) {
                                                                                               toast.error("Veuillez remplir le champs Nom du projet!");
                                                                                               e.currentTarget.classList.add("border-krono-red-500/65");
                                                                                               e.currentTarget.classList.remove("border-krono-gray-500/10");
                                                                                          }
                                                                                     }}
                                                                                     disabled={loading}
                                                                                     style={
                                                                                          loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                     }
                                                                                />
                                                                           </label>                    

                                                                           <label htmlFor='projectDescription' 
                                                                                className=' md:col-span-2 md:col-start-1 font-medium'>
                                                                                <div className=' flex pl-1 mb-0.5 text-[13px] '>Description <span className=' text-red-400/65 font-bold ' >&nbsp;*</span></div>
                                                                                <textarea 
                                                                                     id='projectDescription' 
                                                                                     placeholder='Décrivez le projet...'
                                                                                     className=' w-full text-[15px] focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                     // rows={5} 
                                                                                     required
                                                                                     value={description}
                                                                                     onChange={(e) => {
                                                                                          const instNewPrj = [...newProjects];
                                                                                          const newDesc = e.target.value;
                                                                                          instNewPrj[idx] = {...prj, ["description"]: newDesc };
                                                                                          setNewProjects(instNewPrj);
                                                                                          e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                                          e.currentTarget.classList.add("border-krono-gray-500/10");
                                                                                     }}
                                                                                     onBlur={(e) => {
                                                                                          if (!newProjects[idx].description) {
                                                                                               toast.error("Veuillez remplir le champs Description!");
                                                                                               e.currentTarget.classList.add("border-krono-red-500/65");
                                                                                               e.currentTarget.classList.remove("border-krono-gray-500/10");
                                                                                          }
                                                                                     }}
                                                                                     disabled={loading}
                                                                                     style={
                                                                                          loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                     }
                                                                                />
                                                                           </label> 

                                                                           <ProjectDescriptionAI
                                                                                pjtId={prj.id}
                                                                                suggestion={testSuggestion}
                                                                                infos={description}
                                                                                setInfos={(infos)=>{
                                                                                     setNewProjects(prev=> Array.isArray(prev) ? [...prev.map((p, i)=> i === idx ? {...p, ["description"]: infos } : p)] : [] );
                                                                                }}
                                                                                loading={loading}
                                                                                open={isOpen[`pjt_description_${prj.id}_Assist`] || false}
                                                                                setOpen={(open)=>{
                                                                                     setIsOpen(prev => ({...prev, [`pjt_description_${prj.id}_Assist`]: open}));
                                                                                }}
                                                                                onSubmit={(payload)=>{
                                                                                     setAssistSubmit(prev=>({...prev, [`pjt_description_${prj.id}_Assist`]:payload}));
                                                                                     setIsOpen(prev => ({...prev, [`pjt_description_${prj.id}_Assist`]: true}));
                                                                                     setAiLoading(prev => ({...prev, [`pjt_description_${prj.id}_Assist`]: true}));

                                                                                     // assitRequest(payload)
                                                                                }}
                                                                                onKeep = {(resp)=>{
                                                                                     if (!resp) return;

                                                                                     setNewProjects(prev=> Array.isArray(prev) ? [...prev.map((p, i)=> i === idx ? {...p, ["description"]: resp.suggestion.text } : p)] : [] );
                                                                                     setIsOpen(prev => ({...prev, [`pjt_description_${prj.id}_Assist`]: false}));
                                                                                     setAiLoading(prev => ({...prev, [`pjt_description_${prj.id}_Assist`]: false}));
                                                                                     setAssistSubmit(prev=>({...prev, [`pjt_description_${prj.id}_Assist`]:{} as WandSubmit}));
                                                                                     
                                                                                     // update le statut applied à true
                                                                                     updateAssistResponseStatut(resp.generationId, 0, true);
                                                                                }}
                                                                                onRetry = {(resp)=>{
                                                                                     if (!resp) return;
                                                                                     // réutiliser le text de assitSubmit et appeleé la route
                                                                                     
                                                                                     setIsOpen(prev => ({...prev, [`pjt_description_${prj.id}_Assist`]: false}));
                                                                                     setAiLoading(prev => ({...prev, [`pjt_description_${prj.id}_Assist`]: true}));
                                                                                     
                                                                                     // update le statut applied à true
                                                                                     updateAssistResponseStatut(resp.generationId, 0, true);

                                                                                     // assitRequest(assistSubmit[`pjt_description_${prj.id}_Assist`]);
                                                                                }}
                                                                                onIgnore ={(resp)=>{
                                                                                     setAssistSubmit(prev=>({...prev, [`pjt_description_${prj.id}_Assist`]:{} as WandSubmit}));
                                                                                     setIsOpen(prev => ({...prev, [`pjt_description_${prj.id}_Assist`]: false}));
                                                                                     setAiLoading(prev => ({...prev, [`pjt_description_${prj.id}_Assist`]: false}));

                                                                                     // update le statut applied à true même si cela a été ignorer
                                                                                     if (!resp) return;
                                                                                     updateAssistResponseStatut(resp.generationId, 0, true);
                                                                                }} 
                                                                           />                    

                                                                           <DragAndDrop
                                                                                className=' bg-krono-navy-700/50 md:col-span-2 md:col-start-1 text-[13px] font-medium w[15vw] h-[10rem] flex flex-col items-center justify-center gap-4 border-[1.5px] border-dashed border-krono-gray-500/10 rounded-xl p-2 cursor-pointer hover:border-krono-gray-500/30 transition-all duration-300 ease '
                                                                                id='setCoverImage'
                                                                                multiple={true}
                                                                                accept="image/*"
                                                                                maxSize={3.5}
                                                                                maxItems={1}
                                                                                onFilesSelected={setCoverImage} 
                                                                                filesSelected={coverImage}
                                                                                content={
                                                                                     <div className=" w-full flex flex-col justify-center items-center gap-4 p-2 " >
                                                                                          {(coverImage.length > 0) 
                                                                                               ?(  <div className=" flex flex-row justify-center items-center gap-4">
                                                                                                    {coverImage.map((file: File, index: number) => (
                                                                                                         <div key={`${file.name}_${index}`} className=" relative flex flex-col justify-center items-center gap-1">
                                                                                                              <img 
                                                                                                                   src={URL.createObjectURL(file)} 
                                                                                                                   alt={file.name} 
                                                                                                                   width={550}
                                                                                                                   height={0}
                                                                                                                   className=" w-20 h-20 object-cover rounded-lg border-[1.4px] border-amber-400/75 " 
                                                                                                              />
                                                                                                              <button type='button' className=' absolute -top-1.5 -right-1.5 text-red-300/90 hover:text-red-400 bg-red-500/40 rounded-full cursor-pointer hover:scale-108 hover:rotate-90 transition-all duration-250 ease '
                                                                                                                   disabled={loading}
                                                                                                                   onClick={(e)=>{
                                                                                                                        const newcoverImage = coverImage.filter((c_file: File) => c_file !== file );
                                                                                                                        setCoverImage(newcoverImage);
                                                                                                                   }} 
                                                                                                              >
                                                                                                                   <X size={20} strokeWidth={2.5} />
                                                                                                              </button>                                                                                                         
                                                                                                         </div>
                                                                                                    ))}
                                                                                                    </div>
                                                                                               )
                                                                                               :(
                                                                                                    <div className=' w-full flex flex-row justify-center items-center text-krono-white/60 textamber-400/75 ' >
                                                                                                         <ImageIcon size={24} strokeWidth={1.5} />
                                                                                                    </div>
                                                                                               )
                                                                                          }
                                                                                          
                                                                                          <div className=" flex flex-row justify-center items-center gap-[0.3em] " >
                                                                                               <ImageUp size={24} strokeWidth={1.5} />
                                                                                               <div className=' underline underline-offset-3 ' >
                                                                                                    Importe une image de couverture
                                                                                               </div>
                                                                                          </div>
                                                                                     </div>
                                                                                }                    
                                                                           />

                                                                           <DragAndDrop
                                                                                className=' bg-krono-navy-700/50 md:col-span-2 md:col-start-1 text-[13px] font-medium w[15vw] h-[10rem] flex flex-col items-center justify-center gap-4 border-[1.5px] border-dashed border-krono-gray-500/10 rounded-xl p-2 cursor-pointer hover:border-krono-gray-500/30 transition-all duration-300 ease '
                                                                                id='setGallery'
                                                                                multiple={true}
                                                                                accept="image/*"
                                                                                maxSize={3.5}
                                                                                onFilesSelected={setGallery}
                                                                                filesSelected={gallery} 
                                                                                content={
                                                                                     <div className=" w-full flex flex-col justify-center items-center gap-4 p-2 " >
                                                                                          {gallery.length > 0 
                                                                                               ? (  <div className=" w-full flex flex-row justify-start items-center gap-4 p-2 overflow-auto snap-x snap-mandatory ">
                                                                                                    {gallery.map((file: File, index: number) => (
                                                                                                         <div key={`${file.name}_${index}`} 
                                                                                                              className=" relative shrink-0 flex flex-col justify-center items-center gap-1"
                                                                                                         >
                                                                                                              <img 
                                                                                                                   src={URL.createObjectURL(file)} 
                                                                                                                   alt={file.name} 
                                                                                                                   width={550}
                                                                                                                   height={0}
                                                                                                                   className=" w-20 h-20 object-cover rounded-lg border-[1.4px] border-amber-400/75 " 
                                                                                                              />
                                                                                                              <button className=' absolute -top-1.5 -right-1.5 text-red-300/90 hover:text-red-400 bg-red-500/40 rounded-full cursor-pointer hover:scale-108 hover:rotate-90 transition-all duration-250 ease '
                                                                                                                   disabled={loading}
                                                                                                                   onClick={(e)=>{
                                                                                                                        const newGallery = gallery.filter((c_file: File) => c_file !== file );
                                                                                                                        setGallery(newGallery);
                                                                                                                   }} 
                                                                                                              >
                                                                                                                   <X size={18} strokeWidth={2.5} /> 
                                                                                                              </button>                                                                                                              
                                                                                                         </div>
                                                                                                    ))}
                                                                                                    </div>                          
                                                                                               )
                                                                                               :(
                                                                                                    <div className=' w-full flex flex-row justify-center items-center text-krono-white/60 textamber-400/75 ' >
                                                                                                         <GalleryHorizontal size={24} strokeWidth={1.5} />
                                                                                                    </div>
                                                                                               )
                                                                                          }
                                                                                          
                                                                                          <div className=" flex flex-row justify-center items-center gap-[0.3em] " >
                                                                                               <ImageUp size={24} strokeWidth={1.5} />
                                                                                               <div className=' underline underline-offset-3 ' >
                                                                                                    Importe les images de la gallerie du projet
                                                                                               </div>
                                                                                          </div>
                                                                                     </div>
                                                                                }                       
                                                                           />

                                                                           <label htmlFor='projectLink' className='text-[15px] font-medium'>
                                                                                <div className=' pl-1 mb-0.5 text-[13px] '>Lien du projet</div>
                                                                                <input 
                                                                                     type="text" 
                                                                                     id="projectLink"
                                                                                     className=' w-full focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                     value={link}
                                                                                     onChange={(e) => {
                                                                                          const instNewPrj = [...newProjects];
                                                                                          const newlink = e.target.value;
                                                                                          instNewPrj[idx] = {...prj, ["link"]: newlink };
                                                                                          setNewProjects(instNewPrj);
                                                                                     }}
                                                                                     onKeyPress={(e) => {
                                                                                          if (e.key === "Enter") {
                                                                                               e.preventDefault();                                                                                                    
                                                                                          }
                                                                                     }}
                                                                                     disabled={loading}
                                                                                     style={
                                                                                          loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                     }
                                                                                />
                                                                           </label>

                                                                           <div className='relative rangeMonthsContainer ' >
                                                                                <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span>Période</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                
                                                                                <RangeMonthsDropDown
                                                                                     triggerContent={
                                                                                          <div className=' flex justify-between items-center gap-4 font-medium w-full text-[15px] focus:border-krono-gray-500/30 border-[1.5px] border-krono-gray-500/10 p-1.5 rounded-xl button cursor-pointer '
                                                                                               // onClick={(e)=>{
                                                                                               //      e.preventDefault();
                                                                                               //      const content1 = e.currentTarget.lastChild as HTMLDivElement;
                                                                                               //      const content2 = content1.firstChild as HTMLElement;

                                                                                               //      const rotate = content2.classList.contains("rotate-180");
                                                                                               //      if (rotate) content2.classList.remove("rotate-180");
                                                                                               //      if (!rotate) content2.classList.add("rotate-180") 
                                                                                               // }}
                                                                                          >                                                       
                                                                                               <div className=' shrink-0 w-3/4 flex justify-around items-center gap-1.5 ' >
                                                                                                    <div>
                                                                                                         {prj.start_date ? fmtMonth(prj.start_date) : "-------- ----"}
                                                                                                    </div>
                                                                                                    <ArrowRight size={22} strokeWidth={2} />
                                                                                                    <div>
                                                                                                         {prj.end_date !== null ? fmtMonth(prj.end_date) : prj.is_current ? "En cours" : "-------- ----"}
                                                                                                    </div>
                                                                                               </div>
                                        
                                                                                               <div className=' flex justify-center items-center gap-0.5' >
                                                                                                    {/* <ChevronDown size={20} strokeWidth={1.5} className={`transition-all duration-300 ease `} /> */}
                                                                                                    <CalendarDays size={22} strokeWidth={1.5} className=' shrink-0' />
                                                                                               </div>
                                                                                          </div>
                                                                                     }
                                                                                     contentDrop={
                                                                                          <RangeMonths 
                                                                                               value={
                                                                                                    {"from": prj.start_date, "to": prj.end_date}
                                                                                               } 
                                                                                               onChange={(newRange, isOngoing) => {
                                                                                                    const instNewPrj = [...newProjects];
                                                                                                    instNewPrj[idx] = {...prj, ["start_date"]:newRange.from, ["end_date"]:newRange.to, ["is_current"]:isOngoing};
                                                                                                    setNewProjects(instNewPrj);
                                                                                               }} 
                                                                                               className='rangeMonths'
                                                                                          /> 
                                                                                     }
                                                                                />
                                                                           </div>

                                                                           <label htmlFor="projectSkills" 
                                                                                className={` md:col-span-2 md:col-start-1 flex flex-col justify-start items-center gap-2 text-[16px] font-medium `}
                                                                           >
                                                                                <div className=' pl-1 mb-0.5 text-[13px] '>Compétences Utilisées/obtenues</div>

                                                                                <div className={` w-full border-[1.5px] ${projectSkills.length > 0? "border-krono-gray-500/15" : "border-krono-gray-500/10"} p-3 rounded-2xl `}>
                                                                                     <div className={` w-full flex flex-row flex-wrap justify-start items-start gap-2.5 `}>
                                                                                          {projectSkills.length > 0 && projectSkills.map((s:string, index:number) => (
                                                                                               <div key={`${s}_${index}`} 
                                                                                                    className=" flex flex-row justify-center items-center gap-1.5 text-[12px] bg-krono-navy-700/62 border-[1.3px] border-krono-navy-700 rounded-full px-2 py-1 ">
                                                                                                    <div>{s}</div>
                                                                                                    <X size={16} strokeWidth={2}
                                                                                                         className=' text-red-400/65 bg-none hover:text-red-400/95 hover:shadow hover:shadow-red-500/75 cursor-pointer button '
                                                                                                         onClick={(e)=>{
                                                                                                              if (loading) return;
                                                                                                              const newSkills = projectSkills.filter((sk:string) => sk !== s );
                                                                                                              const instNewPrj = [...newProjects];
                                                                                                              instNewPrj[idx] = { ...prj, "skills": newSkills };
                                                                                                              setNewProjects(instNewPrj);
                                                                                                         }}
                                                                                                         style={
                                                                                                              loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                                         } 
                                                                                                    />
                                                                                               </div>
                                                                                          ))}
                                                                                     </div> 
                                                                                     
                                                                                     <div className=' w-full flex flex-row justify-end items-center gap-3 mt-4 '>
                                                                                          <input 
                                                                                               type="text" 
                                                                                               id="projectSkills"
                                                                                               placeholder='Canva...'
                                                                                               className=' w-62 max-md:w-42 text-[15px] focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                               value={currentSkill}
                                                                                               onChange={(e) => setCurrentSkill(e.target.value)} 
                                                                                               onKeyPress={(e) => {
                                                                                                    if (e.key === "Enter") {
                                                                                                         e.preventDefault();
                                                                                                         if (currentSkill === "" ) return;
                                                                                                    
                                                                                                         const instNewPrj = [...newProjects];
                                                                                                         const newSkills = [...projectSkills, currentSkill];
                                                                                                         instNewPrj[idx] = {...prj, ["skills"]: newSkills };
                                                                                                         setNewProjects(instNewPrj);
                                                                                                         setCurrentSkill("");
                                                                                                    }
                                                                                               }}
                                                                                               disabled={loading}
                                                                                               style={
                                                                                                    loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                               }
                                                                                          />

                                                                                          <button type='button' className=' bg-amber-500/15 border-amber-500/70 p-1 rounded-xs button cursor-pointer '
                                                                                               onClick={() =>{
                                                                                                    if (currentSkill === "" ) return;
                                                                                               
                                                                                                    const instNewPrj = [...newProjects];
                                                                                                    const newSkills = [...projectSkills, currentSkill];
                                                                                                    instNewPrj[idx] = {...prj, ["skills"]: newSkills };
                                                                                                    setNewProjects(instNewPrj);
                                                                                                    setCurrentSkill("");
                                                                                               }}
                                                                                               disabled={loading}
                                                                                               style={
                                                                                                    loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                               }
                                                                                          >
                                                                                               <Plus size={16} strokeWidth={2} className=' text-amber-400/75 ' />
                                                                                          </button>
                                                                                     </div>
                                                                                </div>
                                                                           </label>                   

                                                                           <label htmlFor="projectParticipants" 
                                                                                className=' md:col-span-2 md:col-start-1 flex flex-col justify-start items-center gap-2 text-[16px] font-medium'
                                                                           >
                                                                                <div className=' w-full pl-1 mb-0.5 text-center text-[13px] '>Personnes ayant participé au projet</div>
                                                                                
                                                                                <div className={` w-full border-[1.5px] ${participants.length > 0 ? "border-krono-gray-500/15" : "border-krono-gray-500/10"} p-3 rounded-2xl `}>
                                                                                     <div className={` w-full flex flex-row flex-wrap justify-start items-start gap-2.5 `}>
                                                                                          {participants.length > 0 && participants.map((ptp:string, index:number) => (
                                                                                               <div key={`${ptp}_${index}`} 
                                                                                                    className=" flex flex-row justify-center items-center gap-1.5 text-[12px] bg-krono-navy-700/62 border-[1.3px] border-krono-navy-700 rounded-full px-2 py-1 ">
                                                                                                    <div>{ptp.trim()}</div>
                                                                                                    <X size={16} strokeWidth={2}
                                                                                                         className=' text-red-400/65 bg-none hover:text-red-400/95 hover:shadow hover:shadow-red-500/75 cursor-pointer button '
                                                                                                         onClick={(e)=>{
                                                                                                              if (loading) return;
                                                                                                              const newParticants = participants.filter((c_p:string) => c_p !== ptp );
                                                                                                              const instNewPrj = [...newProjects];
                                                                                                              instNewPrj[idx] = { ...prj, "participants": newParticants };
                                                                                                              setNewProjects(instNewPrj);
                                                                                                         }} 
                                                                                                         style={
                                                                                                              loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                                         }
                                                                                                    />
                                                                                               </div>
                                                                                          ))}
                                                                                     </div>

                                                                                     <div className='  w-full flex flex-row justify-end items-center gap-3 mt-4 '>
                                                                                          <input 
                                                                                               type="text" 
                                                                                               id="projectParticipants"
                                                                                               placeholder='Klaus Mikaelson...'
                                                                                               className=' w-62 max-md:w-42 text-[15px] focus:border-krono-gray-500/30 focus:outline-0 border-[1.8px] border-krono-gray-500/10 bg-krono-navy-700/50 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                               value={currentParticipant}
                                                                                               onChange={(e) => setCurrentParticipant(e.target.value)}  
                                                                                               onKeyPress={(e) => {
                                                                                                    if (e.key === "Enter") {
                                                                                                         e.preventDefault();
                                                                                                         if (currentParticipant === "" ) return;
                                                                                                    
                                                                                                         const instNewPrj = [...newProjects];
                                                                                                         const newParticipants = [...participants, currentParticipant];
                                                                                                         instNewPrj[idx] = {...prj, ["participants"]: newParticipants };
                                                                                                         setNewProjects(instNewPrj);
                                                                                                         setCurrentParticipant("");
                                                                                                    }
                                                                                               }}
                                                                                               disabled={loading}
                                                                                               style={
                                                                                                    loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                               }
                                                                                          />

                                                                                          <button type='button' className=' bg-amber-500/15 border-amber-500/70 p-1 rounded-xs button cursor-pointer '
                                                                                               onClick={() =>{
                                                                                                    if (currentParticipant === "" ) return;
                                                                                               
                                                                                                    const instNewPrj = [...newProjects];
                                                                                                    const newParticipants = [...participants, currentParticipant];
                                                                                                    instNewPrj[idx] = {...prj, ["participants"]: newParticipants };
                                                                                                    setNewProjects(instNewPrj);
                                                                                                    setCurrentParticipant("");
                                                                                               }}
                                                                                               disabled={loading}
                                                                                               style={
                                                                                                    loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                               }
                                                                                          >
                                                                                               <Plus size={16} strokeWidth={2} className=' text-amber-400/75 ' />
                                                                                          </button>
                                                                                     </div>
                                                                                </div>

                                                                           </label>                    

                                                                           <DragAndDrop
                                                                                className=' bg-krono-navy-700/50 md:col-span-2 md:col-start-1 text-[13px] font-medium w[15vw] h-[10rem] flex flex-col items-center justify-center gap-4 border-[1.5px] border-dashed border-krono-gray-500/10 rounded-xl p-2 cursor-pointer hover:border-krono-gray-500/30 transition-all duration-300 ease '
                                                                                id='setDocsSup'
                                                                                multiple={true}
                                                                                // pdf, doc, docx, xls, xlsx, ppt, pptx
                                                                                accept=".pdf, .doc, .docx, .xls, .xlsx, .ppt, .pptx"
                                                                                maxSize={3.5}
                                                                                onFilesSelected={setDocsSup} 
                                                                                filesSelected={docsSup} 
                                                                                content={
                                                                                     <div className=" w-full flex flex-col justify-center items-center gap-4 p-2 " >
                                                                                          {docsSup && docsSup.length > 0 
                                                                                               ?(   <div className=" w-full flex flex-row flex-wrap justify-start items-center gap-2 ">
                                                                                                    {docsSup.map((file: File, index: number) => (
                                                                                                         <div key={`${file.name}_${index}`} className=" flex flex-row justify-center items-center gap-1.5 text-start text-[12px] bg-krono-navy-700/62 border-[1.5px] border-krono-navy-700 rounded-full px-2 py-1 ">
                                                                                                              <div>{file.name.length > 18 ? `${file.name.slice(0, 12)}...` : file.name}</div>
                                                                                                              
                                                                                                              <button type="button" className=' text-red-300/90 hover:text-red-400 bg-red-500/40 rounded-full cursor-pointer hover:scale-108 hover:rotate-90 transition-all duration-250 ease '
                                                                                                                   onClick={(e)=>{
                                                                                                                        const newDocs = docsSup.filter((doc: File) => doc.name !== file.name );
                                                                                                                        docsSup = newDocs;
                                                                                                                        setDocsSup(newDocs);
                                                                                                                   }}
                                                                                                                   disabled={loading}
                                                                                                              >
                                                                                                                   <X size={16} strokeWidth={2} />
                                                                                                              </button>
                                                                                                         </div>
                                                                                                    ))}
                                                                                                    </div>
                                                                                               )
                                                                                               :(
                                                                                                    <div className=' w-full flex flex-row justify-center items-center textkrono-0/60 textamber-400/75 ' >
                                                                                                         <Files size={24} strokeWidth={1.5} />
                                                                                                    </div>
                                                                                               )
                                                                                          }
                                                                                          
                                                                                          <div className=" flex flex-row justify-center items-center gap-[0.3em] " >
                                                                                               <FileUp size={24} strokeWidth={1.5} />
                                                                                               <div className=' underline underline-offset-3 ' >
                                                                                                    Documentation du projet
                                                                                               </div>
                                                                                          </div>
                                                                                     </div>
                                                                                }                     
                                                                           />
                                                                      </div>
                                                                 )}
                                                            </div>                                                                      
                                                       )
                                                  })}
                                             </div> 
                                        </div>
                                   )}

                                   {rsSection === "style" && (
                                        <div className='w-full h-full flex flex-col gap-4 justify-between items-start' >
                                             <div className=' w-full hfull flex flex-col gap-8 justify-start items-start max-md:justify-center bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-2 '>
                                                  <div className=' w-[55%] max-md:w-full h-[8rem] flex flex-col gap-8 p-2 bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700/90 rounded-2xl ' >
                                                       <div className=' flex flex-row text-center justify-start items-center gap-2 text-krono-white text-[16px] '>
                                                            <Layout size={18} strokeWidth={1.3} className=' text-krono-violet-500' />
                                                            <div>Modèle</div>
                                                       </div>

                                                       <Select 
                                                            values={[...template.map(t=>t.name)]}
                                                            value={templateSelected || 'Choisissez un modèle'}
                                                            onSelect={(selected)=>{
                                                                 if (loading) return;
                                                                 setTemplateSelected(template.find(t=> t.name === selected)?.name);
                                                                 setTemplateId(template.find(t=> t.name === selected)?.id);
                                                            }}
                                                            dropdownClassName={"w-[18rem] max-md:w-full flex flex-row justify-center items-center "}
                                                            triggerClassName={" w-full flex flex-row justify-between items-center gap-2 text-[14px] bg-krono-navy-700/80 border[1.5px] borderkrono-700 focusborder-krono-navy-700/95 p-1.5 rounded-lg cursor-pointer transition duration-300 ease"}
                                                            ulClassName={"slide-bottom top-full w-full flex flex-col gap-1 bg-krono-navy-700 rounded-lg shadow-black/35 shadow-[0_5px_12px_-1px] shadowlg p-1 "}
                                                            liClassName={" justify-between bg-krono-navy-800/30 p-1.5 text-[12px] border-[1.8px] border-transparent hover:border-krono-gray-200/30 rounded-lg transition duration-300 esae "}
                                                            liSelectedClassName={" justify-between bg-krono-navy-800/50 p-1.5 text-[13px] rounded-lg transition duration-300 esae "}
                                                       />
                                                  </div>

                                                  <div className=' w[55%] maxmd:w-full h-[8rem] flex flex-col gap-8 p-2 bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700/90 rounded-2xl ' >
                                                       <div className=' flex flex-row text-center justify-start items-center gap-2 text-krono-white text-[16px] '>
                                                            <FileText size={18} strokeWidth={1.3} className=' text-krono-blue-500/80' />
                                                            <div>Structure du cv</div>
                                                       </div>

                                                       <Select 
                                                            values={[...structure.map(t=>t.label)]}
                                                            value={structureSelected || 'Choisissez une structure'}
                                                            onSelect={(selected)=>{
                                                                 if (loading) return;
                                                                 setStructureSelected(selected);
                                                                 setStructureId(structure.find(t=> t.label === selected)?.id);
                                                            }}
                                                            dropdownClassName={"w-[18rem] max-md:w-full flex flex-row justify-center items-center "}
                                                            triggerClassName={" w-full flex flex-row justify-between items-center gap-2 text-[14px] bg-krono-navy-700/80 border[1.5px] borderkrono-700 focusborder-krono-navy-700/95 p-1.5 rounded-lg cursor-pointer transition duration-300 ease"}
                                                            ulClassName={"slide-bottom top-full w-full flex flex-col gap-1 bg-krono-navy-700 rounded-lg shadow-black/35 shadow-[0_5px_12px_-1px] shadowlg p-1 "}
                                                            liClassName={" justify-between bg-krono-navy-800/30 p-1.5 text-[12px] border-[1.8px] border-transparent hover:border-krono-gray-200/30 rounded-lg transition duration-300 esae "}
                                                            liSelectedClassName={" justify-between bg-krono-navy-800/50 p-1.5 text-[13px] rounded-lg transition duration-300 esae "}
                                                       />
                                                  </div>
                                                  
                                                  <div className=' w-full flex flex-col gap-4 p-2 bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700/90 rounded-2xl ' >
                                                       <div className=' flex flex-row text-center justify-start items-center gap-2 text-krono-white text-[16px] '>
                                                            <Palette size={18} strokeWidth={1.3} className=' text-krono-violet-500' />
                                                            <div>Thème de couleur</div>
                                                       </div>

                                                       <div className=' w-full h-[6rem] max-md:h-[8rem] flex flex-row max-[485px]:flex-col max-md:min-[485px]:flex-wrap justify-start items-center gap-4 p-1 max-md:snap-y overflow-auto scroll-auto md:snap-x snap-mandatory ' 
                                                            style={{scrollbarWidth: "none"}}
                                                       >
                                                            {colorTheme && colorTheme.map((ct, idx)=>{
                                                                 const Id = crypto.randomUUID();
                                                                 return (
                                                                      <div key={`${ct.id}-${Id}-${idx}`} 
                                                                           className={` shrink-0 relative w-64 flex flex-col gap-4 p-2 rounded-xl border-[1.3px] cursor-pointer overflow-hidden active:translate-y-1 transition-all duration-300 ease ${colorThemeId === ct.id ? "border-transparent bg-krono-navy-800/30 scale-[101.5%] " : "bg-krono-navy-700/65 border-krono-navy-700/90 hover:border-krono-gray-200/30 hover:scale-[101.5%] "}`}
                                                                           onClick={(e)=>{
                                                                                setColorThemeId(colorThemeId === ct.id ? "" : ct.id);
                                                                           }}
                                                                           style={
                                                                                loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                           }
                                                                      >
                                                                           <div className=' w-full flex flex-row gap-2 justify-start items-center ' >
                                                                                <div className={` w-8 h-7 roundedfull bg-krono-emerald-500 rounded-[30%_70%_54%_46%/30%_30%_70%_70%] {}`} />
                                                                                <div className=' w-full flex justify-between items-center text-center ' >
                                                                                     {ct.name}
                                                                                     {colorThemeId === ct.id && (<Check size={18} strokeWidth={2} className=' text-krono-blue-500 ' />)}
                                                                                </div>
                                                                           </div>

                                                                           <div className=' grid grid-cols-3 gap-1.5  ' >
                                                                                <div className={` w-full h-3 rounded-lg bg-krono-emerald-500 {}`} />
                                                                                <div className={` w-full h-3 rounded-lg bg-krono-emerald-600 {}`} />
                                                                                <div className={` w-full h-3 rounded-lg bg-green-300 {}`} />
                                                                           </div>
                                                                      </div>
                                                                 )
                                                            })}
                                                       </div>
                                                  </div>
                                             </div>
                                             
                                             <div className=' w-full flex flex-row justify-end items-center gap-3 text-[14px]'>
                                                  <button type="button" className='bg-amber-500/20 hover:bg-amber-500/30 border-[1.3px] border-transparent hover:border-amber-500/75 text-amber-400/75 hover:text-amber-400/95 font-semibold p-1.5 rounded-xl cursor-pointer button '
                                                       onClick={()=>{
                                                            handleRsClose();
                                                            router.push(`/spaces/${spaceId}`)
                                                       }}
                                                       disabled={loading}
                                                       style={
                                                            loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                       }
                                                  >
                                                       Annuler
                                                  </button>
                                   
                                                  <button type="submit" 
                                                       className="w[65%] flex justify-center items-center gap-2 bg-green-300/25 hover:bg-green-400/40 border-[1.3px] border-transparent hover:border-green-400/80 text-green-500 hover:text-white py-2 px-4 rounded-xl cursor-pointer button "
                                                       disabled={loading}
                                                       style={
                                                            loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                       }
                                                  >
                                                       <Save size={18} strokeWidth={1.5} /> Enregistrer
                                                  </button>
                                             </div>  
                                        </div>
                                   )}
                                   {rsSection === "preview" && (
                                        <div className='w-full h-full flex flex-col gap-4 justify-start items-start' >
                                             <ResumePreview data={buildPreviewResumeData()} documentId={resume?.id || id} />
                                             <div className=' w-full flex flex-row justify-end items-center gap-3 text-[14px]'>
                                                  <button type="submit" 
                                                       className="w[65%] flex justify-center items-center gap-2 bg-green-300/25 hover:bg-green-400/40 border-[1.3px] border-transparent hover:border-green-400/80 text-green-500 hover:text-white py-2 px-4 rounded-xl cursor-pointer button "
                                                       disabled={loading}
                                                       style={
                                                            loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                       }
                                                  >
                                                       <Save size={18} strokeWidth={1.5} /> Enregistrer
                                                  </button>
                                             </div>
                                        </div>
                                   )}
                              </div> 

                                                                       
                         </form>
                    </div>  

               </div>
          </div>
     )
}

export default Page