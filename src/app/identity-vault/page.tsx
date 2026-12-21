"use client";

import Image from "next/image";
import ListePuces from '@/app/components/ListePuces';
import Modal from '@/app/components/Modal';
import Project from '@/app/components/Project/Project';
import SideBar from '@/app/components/SideBar';
import { useAuth } from '@/hooks/useAuth';
import { AwardData, createAwardById, deleteAwardById, getAwardsById, updateAwardById } from '@/utils/awards';
import { createEducationById, deleteEducationById, EducationData, getEducationsById, updateEducationById } from '@/utils/educations';
import { createExperienceById, deleteExperienceById, ExperienceData, getExperiencesById, updateExperienceById } from '@/utils/experiences';
import { createInterestById, deleteInterestById, getInterestsById, InterestData, updateInterestById } from '@/utils/interests';
import { createLanguageByUserId, deleteLanguageById, getLanguagesByUserId, updateLanguageById } from '@/utils/languages';
import { getProjectsById } from '@/utils/projects';
import { getProjectAssetsById } from '@/utils/projects_assets';
import { createSkillById, deleteSkillById, getSkillsById, updateSkillById } from '@/utils/skills';
import { ArrowRight, Award, Briefcase, CalendarDays, FileBadge, FileText, FolderOpen, GitCompare, Globe, Goal, Grab, GraduationCap, Handshake, Heart, ImageIcon, ImagePlus, Link, List, Loader, Loader2, MousePointer, Pencil, PencilLine, Pin, Plus, Replace, Save, Search, Settings2, Sparkle, Speech, TimerReset, Trash, User, Waypoints, Wrench, X, Zap } from 'lucide-react';
import React from 'react';
import { toast } from 'react-toastify';
import MouseHalo from "../components/MouseHalo";
import { getSpacesById, updateSpaceById } from "@/utils/spaces";
import { RangeMonths } from "../components/RangeMonths";
import Toggle from "../components/Toggle";
import Select from "../components/Select";
import FabVertical from "../components/FabVertical";
import { formatDate } from "@/hooks/formatDate";
import { deleteEngagementById, EngagementData, getEngagementsById, updateEngagementById } from "@/utils/engagements";
import { Checkbox } from "../components/Checkbox";

const fmtMonth = (d: Date | null | undefined): string | undefined =>{
     const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
     
     if (!d) return undefined;

     const date = typeof d === "string" ? new Date(d) : d;
     if (Number.isNaN(date.getTime())) return undefined;

     return capitalize(date.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }));   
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
               const target = (e.target as HTMLElement);
               if (!(target instanceof Element)) return;
               if (!target.closest(`.dropdown-container-${ddIdRef.current}`)) {
                    setOpen(false);
               }
          };
          document.addEventListener("click", onDocClick, true);
          return () => document.removeEventListener("click", onDocClick, true);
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


const page = () => {
     const { user, isAuthenticated, isLoading, role } = useAuth();
     const [loading, setLoading] = React.useState<boolean>(false);
     
     const [vault, setVault] = React.useState<Record <string, any>[]>([]);
     const [unUsedVault, setUnUsedVault] = React.useState<Record <string, any>[]>([]);
     const [filteredVault, setFilteredVault] = React.useState<Record <string, any>[]>([]);
     const [filter, setFilter] = React.useState<string>("");

     const [isOpen, setIsOpen] = React.useState<Record<string, boolean>>({});
     const [openDeleteModals, setOpenDeleteModals] = React.useState<{[key: string]: boolean}>({});
     const [openUpdateModals, setOpenUpdateModals] = React.useState<{[key: string]: boolean}>({});
     const [openModals, setOpenModals] = React.useState<{[key: string]: boolean}>({});

     const [newXP, setNewXP] = React.useState<Record<string, any>>({});
     const [newEducation, setNewEducation] = React.useState<Record<string, any>>({});
     const [newAward, setNewAward] = React.useState<Record<string, any>>({});
     const [newInterest, setNewInterest] = React.useState<Record<string, any>>({});
     const [newSkill, setNewSkill] = React.useState<Record<string, any>>({});
     const [newEngagement, setNewEngagement] = React.useState<Record<string, any>>({});
     const [newLanguage, setNewLanguage] = React.useState<Record<string, any>[]>([]);

     const [projects, setProjects] = React.useState<Record<string, any>[]>([]);
     const getProjects = async () => {
          const resp = await getProjectsById();
          setProjects(resp.data);
     };

     const [projectAssets, setProjectAssets] = React.useState<Record<string, any>[]>([]);
     const getProjectAssets = async () => {
          const resp = await getProjectAssetsById();
          setProjectAssets(resp.data);
     };

     const [existingInterests, setExistingInterests] = React.useState<Record<string, any>[]>([]);
     const getInterests = async () => {
          const resp = await getInterestsById();
          setExistingInterests(resp.data);
     };
     const updateInterest = async (id:string) => {
          setLoading(true);
          
          const currentVlt = vault.find(v=>v.id === id);
          if (!currentVlt) return ;
          if (JSON.stringify(newInterest) === JSON.stringify(currentVlt)) return ;
          const load = toast.loading("Mise à jour en cours...");

          const int_data = {meta_data:newInterest.meta_data};

          try {
               await updateInterestById(id, int_data);
               toast.update(load, {
                    render: "Intérêts mis à jour",
                    type: "success",
                    isLoading: false,
                    autoClose: 3000,
               });
               
          } catch (e) {
               toast.update(load, {
                    render: "Erreur lors de la mis à jour",
                    type: "error",
                    isLoading: false,
                    autoClose: 3000,
               });
               console.error(e);
          } finally {
               getInterests();
               handleClose();
               setLoading(false);
          }   
     };
     const deleteInterest = async (id:string) =>{
          setLoading(true);
          const load = toast.loading("Suppression en cours...");
          try { 
               await Promise.all(
                    spaces.map(sp=> {
                         const data:Record<string, any>=
                              sp?.meta_data && typeof sp.meta_data === "object"
                                   ? (sp.meta_data as Record<string, any>)
                                   : {};
                         data.interestsId=(data.interestsId || []).filter((Id:string)=> Id !== id);
                         return( 
                              updateSpaceById(sp.id, {name:sp.name, goal:sp.goal, profil_id:sp.profil_id, portfolio_id:sp.portfolio_id, resume_id: sp.resume_id, meta_data:data})                   
                         )
                    })               
               );               
               await deleteInterestById(id);
               toast.update(load, {
                    render: "Intérêt(s) supprimeré(s)",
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
               getInterests();
               handleClose();
               setLoading(false);
          };
     };

     const [existingXPs, setExistingXPs] = React.useState<Record<string, any>[]>([]);
     const getXPs = async () => {
          const resp = await getExperiencesById();
          setExistingXPs(resp.data);
     };
     const updateXP = async (id:string) =>{
          setLoading(true);

          const currentVlt = vault.find(v=>v.id === id);
          if (!currentVlt) return ;
          if (JSON.stringify(newXP) === JSON.stringify(currentVlt)) return ;
          const load = toast.loading("Mise à jour en cours...");

          const xp_data = {
               title: newXP.title,
               company: newXP.company,
               location: newXP.location,
               start_date: newXP.start_date,
               end_date: newXP.end_date,
               description: newXP.description,
               is_current: newXP.is_current,
          };
          try {
               await updateExperienceById(id, xp_data);
               toast.update(load, {
                    render: "Expérience mis à jour",
                    type: "success",
                    isLoading: false,
                    autoClose: 3000,
               });
               
          } catch (e) {
               toast.update(load, {
                    render: "Erreur lors de la mis à jour",
                    type: "error",
                    isLoading: false,
                    autoClose: 3000,
               });
               console.error(e);
          } finally {
               getXPs();
               handleClose();
               setLoading(false);
          }   
     };
     const deleteXP = async (id:string) =>{
          setLoading(true);
          const load = toast.loading("Suppression en cours...");

          try { 
               await Promise.all(
                    spaces.map(sp=> {
                         const data:Record<string, any>=
                              sp?.meta_data && typeof sp.meta_data === "object"
                                   ? (sp.meta_data as Record<string, any>)
                                   : {};
                         data.experiencesId=(data.experiencesId || []).filter((Id:string)=> Id !== id);
                         return( 
                              updateSpaceById(sp.id, {name:sp.name, goal:sp.goal, profil_id:sp.profil_id, portfolio_id:sp.portfolio_id, resume_id: sp.resume_id, meta_data:data})                   
                         )
                    })               
               );
               await deleteExperienceById(id);
               toast.update(load, {
                    render: "Expérience supprimée",
                    type: "success",
                    isLoading: false,
                    autoClose: 3000,
               });
          } catch (e) {
               toast.update(load, {
                    render: "Erreur lors de la suppression",
                    type: "error",
                    isLoading: false,
                    autoClose: 3000,
               });
               console.error(e);
          } finally {
               getXPs();
               handleClose();
               setLoading(false);
          }                     
     };
     
     const [existingLanguages, setExistingLanguages] = React.useState<Record<string, any>[]>([]);
     const getLanguages = async () => {
          const resp = await getLanguagesByUserId();
          setExistingLanguages(resp.data);
     };
     const updateLanguage = async (id:string) => {
          setLoading(true);
          
          const currentVlt = vault.find(v=>v.id === id);
          if (!currentVlt) return ;
          if (JSON.stringify(newLanguage[0]) === JSON.stringify(currentVlt)) return ;
          const load = toast.loading("Mise à jour en cours...");

          const lang_data = {
               name: newLanguage[0].name,
               level: newLanguage[0].level
          };

          try {
               await updateLanguageById(id, lang_data);
               toast.update(load, {
                    render: "Langue(s) mise à jour",
                    type: "success",
                    isLoading: false,
                    autoClose: 3000,
               });
               
          } catch (e) {
               toast.update(load, {
                    render: "Erreur lors de la mis à jour",
                    type: "error",
                    isLoading: false,
                    autoClose: 3000,
               });
               console.error(e);
          } finally {
               getLanguages();
               handleClose();
               setLoading(false);
          }   
     };
     const deleteLanguage = async (id:string) =>{
          setLoading(true);
          const load = toast.loading("Suppression en cours...");
          try {  
               await Promise.all(
                    spaces.map(sp=> {
                         const data:Record<string, any>=
                              sp?.meta_data && typeof sp.meta_data === "object"
                                   ? (sp.meta_data as Record<string, any>)
                                   : {};
                         data.languagesId=(data.languagesId || []).filter((Id:string)=> Id !== id);
                         return( 
                              updateSpaceById(sp.id, {name:sp.name, goal:sp.goal, profil_id:sp.profil_id, portfolio_id:sp.portfolio_id, resume_id: sp.resume_id, meta_data:data})                   
                         )
                    })               
               );              
               await deleteLanguageById(id);
               toast.update(load, {
                    render: "Langue(s) supprimée(s)",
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
               getLanguages();
               handleClose();
               setLoading(false);
          };
     };

     const [existingAwards, setExistingAwards] = React.useState<Record<string, any>[]>([]);
     const getAwards = async () => {
          const resp = await getAwardsById();
          setExistingAwards(resp.data);
     };
     const updateAward = async (id:string) => {
          setLoading(true);
          
          const currentVlt = vault.find(v=>v.id === id);
          if (!currentVlt) return ;
          if (JSON.stringify(newAward) === JSON.stringify(currentVlt)) return ;
          const load = toast.loading("Mise à jour en cours...");

          const aw_data = {
               title: newAward.title,
               issuer: newAward.issuer,
               obtaining_date: newAward.obtaining_date,
               description: newAward.description,
               url: newAward.url || undefined
          };

          try {
               await updateAwardById(id, aw_data);
               toast.update(load, {
                    render: "Distinction mis à jour",
                    type: "success",
                    isLoading: false,
                    autoClose: 3000,
               });
               
          } catch (e) {
               toast.update(load, {
                    render: "Erreur lors de la mis à jour",
                    type: "error",
                    isLoading: false,
                    autoClose: 3000,
               });
               console.error(e);
          } finally {
               getAwards();
               handleClose();
               setLoading(false);
          }   
     };
     const deleteAward = async (id:string) =>{
          setLoading(true);
          const load = toast.loading("Suppression en cours...");
          try { 
               await Promise.all(
                    spaces.map(sp=> {
                         const data:Record<string, any>=
                              sp?.meta_data && typeof sp.meta_data === "object"
                                   ? (sp.meta_data as Record<string, any>)
                                   : {};
                         data.awardsId=(data.awardsId || []).filter((Id:string)=> Id !== id);
                         return( 
                              updateSpaceById(sp.id, {name:sp.name, goal:sp.goal, profil_id:sp.profil_id, portfolio_id:sp.portfolio_id, resume_id: sp.resume_id, meta_data:data})                   
                         )
                    })               
               );               
               await deleteAwardById(id);
               toast.update(load, {
                    render: "Distinction supprimé",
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
               getAwards();
               handleClose();
               setLoading(false);
          };
     };

     const [existingEducation, setExistingEducation] = React.useState<Record<string, any>[]>([]);
     const getEducations = async () => {
          const resp = await getEducationsById();
          setExistingEducation(resp.data);
     };
     const updateEducation = async (id:string) => {
          setLoading(true);
          
          const currentVlt = vault.find(v=>v.id === id);
          if (!currentVlt) return ;
          if (JSON.stringify(newEducation) === JSON.stringify(currentVlt)) return ;
          const load = toast.loading("Mise à jour en cours...");

          const edu_data = {
               is_certification: newEducation.is_certification || false,
               school: newEducation.school || "",
               degree: newEducation.degree || undefined,
               college: newEducation.college || undefined,
               location: newEducation.location || undefined,
               obtaining_year: newEducation.obtaining_year || undefined
          };

          try {
               await updateEducationById(id, edu_data);
               toast.update(load, {
                    render: "Formation mis à jour",
                    type: "success",
                    isLoading: false,
                    autoClose: 3000,
               });
               
          } catch (e) {
               toast.update(load, {
                    render: "Erreur lors de la mis à jour",
                    type: "error",
                    isLoading: false,
                    autoClose: 3000,
               });
               console.error(e);
          } finally {
               getEducations();
               handleClose();
               setLoading(false);
          }   
     };
     const deleteEducation = async (id:string) =>{
          setLoading(true);
          const load = toast.loading("Suppression en cours...");
          try { 
               await Promise.all(
                    spaces.map(sp=> {
                         const data:Record<string, any>=
                              sp?.meta_data && typeof sp.meta_data === "object"
                                   ? (sp.meta_data as Record<string, any>)
                                   : {};
                         data.educationsId=(data.educationsId || []).filter((Id:string)=> Id !== id);
                         return( 
                              updateSpaceById(sp.id, {name:sp.name, goal:sp.goal, profil_id:sp.profil_id, portfolio_id:sp.portfolio_id, resume_id: sp.resume_id, meta_data:data})                   
                         )
                    })               
               );               
               await deleteEducationById(id);
               toast.update(load, {
                    render: "Formation supprimée",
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
               getEducations();
               handleClose();
               setLoading(false);
          };
     };
     
     const [existingEngagements, setExistingEngagements] = React.useState<Record<string, any>[]>([]);
     const getEngagements = async (engsId?: string[]) => {
          if (!Array.isArray(engsId)) return;

          const resp = await getEngagementsById(engsId);
          setExistingEngagements(resp.data);
     };
     const updateEngagement = async (id:string) => {
          setLoading(true);
          
          const currentVlt = vault.find(v=>v.id === id);
          if (!currentVlt) return ;
          if (JSON.stringify(newEngagement) === JSON.stringify(currentVlt)) return ;
          const load = toast.loading("Mise à jour en cours...");

          const eng_data:EngagementData = {
               title: newEngagement.title,
               organization: newEngagement.organization,
               role: newEngagement.role,
               type: newEngagement.type,
               startDate: newEngagement.startDate,
               endDate: newEngagement.endDate,
               isOngoing: newEngagement.isOngoing,
               description: newEngagement.description,
               url: newEngagement.url,
          };

          try {
               await updateEngagementById(id, eng_data);
               toast.update(load, {
                    render: "Engagement mis à jour",
                    type: "success",
                    isLoading: false,
                    autoClose: 3000,
               });
               
          } catch (e) {
               toast.update(load, {
                    render: "Erreur lors de la mis à jour",
                    type: "error",
                    isLoading: false,
                    autoClose: 3000,
               });
               console.error(e);
          } finally {
               getEngagements();
               handleClose();
               setLoading(false);
          }   
     };
     const deleteEngagements = async (id:string) =>{
          setLoading(true);
          const load = toast.loading("Suppression en cours...");
          try { 
               await Promise.all(
                    spaces.map(sp=> {
                         const data:Record<string, any>=
                              sp?.meta_data && typeof sp.meta_data === "object"
                                   ? (sp.meta_data as Record<string, any>)
                                   : {};
                         data.engagementsId=(data.engagementsId || []).filter((Id:string)=> Id !== id);
                         return( 
                              updateSpaceById(sp.id, {name:sp.name, goal:sp.goal, profil_id:sp.profil_id, portfolio_id:sp.portfolio_id, resume_id: sp.resume_id, meta_data:data})                   
                         )
                    })               
               );               
               await deleteEngagementById(id);
               toast.update(load, {
                    render: "Engagement supprimée",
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
               getEducations();
               handleClose();
               setLoading(false);
          };
     };

     const [existingSkills, setExistingSkills] = React.useState<Record<string, any>[]>([]);
     const getSkills = async () => {
          const resp = await getSkillsById();
          setExistingSkills(resp.data);
     };
     const updateSkill = async (id:string) => {
          setLoading(true);
          
          const currentVlt = vault.find(v=>v.id === id);
          if (!currentVlt) return ;
          if (JSON.stringify(newSkill) === JSON.stringify(currentVlt)) return ;
          const load = toast.loading("Mise à jour en cours...");

          try {
               await updateSkillById(id, newSkill.name, newSkill.level, newSkill.features, newSkill.category);
               toast.update(load, {
                    render: "Compétence mis à jour",
                    type: "success",
                    isLoading: false,
                    autoClose: 3000,
               });
               
          } catch (e) {
               toast.update(load, {
                    render: "Erreur lors de la mis à jour",
                    type: "error",
                    isLoading: false,
                    autoClose: 3000,
               });
               console.error(e);
          } finally {
               getSkills();
               handleClose();
               setLoading(false);
          }   
     };
     const deleteSkill = async (id:string) =>{
          setLoading(true);
          const load = toast.loading("Suppression en cours...");
          try { 
               await Promise.all(
                    spaces.map(sp=> {
                         const data:Record<string, any>=
                              sp?.meta_data && typeof sp.meta_data === "object"
                                   ? (sp.meta_data as Record<string, any>)
                                   : {};
                         data.skillsId=(data.skillsId || []).filter((Id:string)=> Id !== id);
                         return( 
                              updateSpaceById(sp.id, {name:sp.name, goal:sp.goal, profil_id:sp.profil_id, portfolio_id:sp.portfolio_id, resume_id: sp.resume_id, meta_data:data})                   
                         )
                    })               
               );              
               await deleteSkillById(id);
               toast.update(load, {
                    render: "Compétence supprimée",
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
               getSkills();
               handleClose();
               setLoading(false);
          };
     };

     const [spaceSelected, setSpaceSelected] = React.useState<Record<string, any>[]>([]);
     const [spaces, setSpaces] = React.useState<Record<string, any>[]>([])
     const getSpaces = async () =>{
          const resp = await getSpacesById();
          setSpaces(Array.isArray(resp.data) ? resp.data : [resp.data]);
     };   

     const linkSpace = async (sps:Record<string, any>[], id:string) =>{
          const linkLoad = toast.loading("Mise à jour des espaces...");
          const vlt = filteredVault.find(v=>v.id===id);

          if (!vlt) {
               toast.update(linkLoad, {
                    render: "Élément introuvable",
                    type: "error",
                    isLoading: false,
                    autoClose: 3000,
               });
               return;
          }
          
          await Promise.all(
               sps.map(sp=> {
                    const data:Record<string, any>=
                         sp?.meta_data && typeof sp.meta_data === "object"
                              ? (sp.meta_data as Record<string, any>)
                              : {};
                    if (vlt.type === "project") { 
                         data.projectsId=[id, ...(data.projectsId || [])];
                    }
                    if (vlt.type === "xp") {
                         data.experiencesId=[id, ...(data.experiencesId || [])];
                    }
                    if (vlt.type === "education") {
                         data.educationsId=[id, ...(data.educationsId || [])];
                    }
                    if (vlt.type === "award") {
                         data.awardsId=[id, ...(data.awardsId || [])];
                    }
                    if (vlt.type === "skill") {
                         data.skillsId=[id, ...(data.skillsId || [])];
                    }
                    if (vlt.type === "interest") {
                         data.interestsId=[id, ...(data.interestsId || [])];
                    }
                    if (vlt.type === "language") { 
                         data.languagesId=[id, ...(data.languagesId || [])];
                    } 
                    return (
                         updateSpaceById(sp.id, {name:sp.name, goal:sp.goal, profil_id:sp.profil_id, portfolio_id:sp.portfolio_id, resume_id: sp.resume_id, meta_data:data})
                    )
               })               
          );
          await getSpaces();

          // notifier les autres onglets que le vault a été mis à jour
          console.log('linkSpace: envoi signal vault');
          if (typeof window !== "undefined" && "BroadcastChannel" in window) {
               const bc = new BroadcastChannel("vault_channel");
               bc.postMessage("vault:updated");
               bc.close();
          } 
          // else {
          //      localStorage.setItem("vault:updated", Date.now().toString());
          // }

          toast.update(linkLoad, { render: "Espaces mis à jour", type: "success", isLoading: false, autoClose: 3000 });
          setSpaceSelected([]);
          handleClose();
     };

     const handleClose = () =>{
          setIsOpen({});
          setNewXP({});
          setNewEducation({});
          setNewAward({});
          setNewInterest({});
          setNewLanguage([]);
          setNewSkill({});
          setOpenDeleteModals({});
          setOpenUpdateModals({});
          setOpenModals(prev=>Object.keys(prev).reduce((acc, key) => ({ ...acc, [`${key}`]:false }), {}));
          setSpaceSelected([])
          setLoading(false)
     };


     React.useEffect(() => {          
          if (!user?.id) return;

          const load_data = async () => {
               setLoading(true);
               try {
                    await Promise.all([
                         getSpaces(),
                         getSkills(),
                         getEducations(),
                         getAwards(),
                         getXPs(),
                         getLanguages(),
                         getInterests(),
                         getProjects(),
                         getProjectAssets(),
                    ]);
               } catch (error) {
                    toast.error("Erreur de chargement initial");
                    console.error("Erreur de chargement initial :", error);
               } finally {
                    setLoading(false);
               }
          };

          load_data();
     },[user?.id]);

     React.useEffect(() => {
          const proj: Record<string, any>[] = projects.map((project) => ({ ...project, type: "project" }));
          const awd: Record<string, any>[] = existingAwards.map((award) => ({ ...award, type: "award" }));
          const edu: Record<string, any>[] = existingEducation.map((education) => ({ ...education, type: "education" }));
          const int: Record<string, any>[] = existingInterests.map((interest) => ({ ...interest, type: "interest" }));
          const lng: Record<string, any>[] = existingLanguages.map((language) => ({ ...language, type: "language" }));
          const skl: Record<string, any>[] = existingSkills.map((skill) => ({ ...skill, type: "skill" }));
          const xp: Record<string, any>[] = existingXPs.map((experience) => ({ ...experience, type: "xp" }));
          const allActivities = [ 
               ...(proj || []), 
               ...(awd || []), 
               ...(edu || []),
               ...(int || []),
               ...(lng || []),
               ...(skl || []),
               ...(xp || [])
          ].sort((a, b) => new Date(b?.updated_at).getTime() - new Date(a?.updated_at).getTime());

          setVault(allActivities || []);
     },[projects, existingAwards, existingEducation, existingInterests, existingLanguages, existingSkills, existingXPs]);

     const handleSearch = (search?:string) => {
          setLoading(true);
          if (search) {
               setFilteredVault([...vault.filter((p:Record<string, any>)=> p.type.toLowerCase().includes(search.toLocaleLowerCase()))])
          } else if (user?.id)  {
               setFilteredVault(vault);  // Recharger si recherche vide
          }
          setLoading(false);
     };

     React.useEffect(() => {
          setLoading(true);
          const unUsedVlt:Record<string, any>[] = [];
          vault.map((vlt, i) => {          
               const spaceUseIt = (s:Record<string,any>) =>{
                    const meta_data:Record<string, any>=
                         s?.meta_data && typeof s.meta_data === "object"
                              ? (s.meta_data as Record<string, any>)
                              : {};

                    if (vlt.type === "project" && meta_data?.projectsId?.includes(vlt?.id)) return true;
                         else if (vlt.type === "xp" && meta_data?.experiencesId?.includes(vlt?.id)) return true ;
                         else if (vlt.type === "education" && meta_data?.educationsId?.includes(vlt?.id)) return true ;
                         else if (vlt.type === "award" && meta_data?.awardsId?.includes(vlt?.id)) return true ;
                         else if (vlt.type === "skill" && meta_data?.skillsId?.includes(vlt?.id)) return true ;
                         else if (vlt.type === "interest" && meta_data?.interestsId?.includes(vlt?.id)) return true ;
                         else if (vlt.type === "language" && meta_data?.languagesId?.includes(vlt?.id)) return true ;
                    else return false;
               };
               
               if (spaces.every(s=>!spaceUseIt(s)) ){
                    return unUsedVlt.push(vlt)
               }
          });
          setUnUsedVault(unUsedVlt);

          if (!filter) {
               setFilteredVault(vault);
          }
          setLoading(false);
     }, [vault, filter, spaces]);

     React.useEffect(() => {
          
          if (existingLanguages.length > 0 && JSON.stringify(existingLanguages[0]) !== JSON.stringify({}) ) {
               setNewLanguage(Array.isArray(existingLanguages) ? [...existingLanguages] : [])
              
          };
     },[existingLanguages]);
     
     const interestListRef = React.useRef<HTMLDivElement>(null);
     const langListRef = React.useRef<HTMLDivElement>(null);

     React.useEffect(() => {
          langListRef.current?.firstElementChild?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
          interestListRef.current?.lastElementChild?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
     }, [newInterest.meta_data, newLanguage]);

     if (loading || isLoading) {
          return (
               <div className=' w-full h-[100vh] flex justify-center items-center p-2 ' >
                    <Loader2 size={36} strokeWidth={2} className=' text-krono-amber-400/90 animate-spin transition-all duration-300 ease ' />
               </div>
          )
     }

     return (
          <MouseHalo opacity={0.055} diameter={125} >
          <div className='theme_1 relative w-full flex flex-row items-stretch gap-0 bgkrono-1000 min-hscreen '>
               <div className="absolute inset-0 h-full w-full bg-[linear-gradient(to_right,#55627034_1px,transparent_1px),linear-gradient(to_bottom,#55627034_1px,transparent_1px)] bg-size-[56px_56px] mask[radial-gradient(ellipse_50%_90%_at_50%_50%,#000_88%,transparent_100%)] -z-50"/>
                    
               {/* Sidebar */}
               <SideBar 
                    currentSection={"identity-vault"} 
                    ContainerClassName=" z-20"
                    SBclassName='' 
               />  

               <div className=' w-full h-screen flex flex-col justify-start items-center gap-10 min-[485px]:max-[960px]:p-4 p-3 text-gray-50/90 textkrono-10 overflow-auto scroll-auto  ' >
                    <div className=' relative shrink-0 w-full flex flex-col justify-center items-start gap-3 mt-2 mb-3 p-3 bg-linear-to-br from-krono-navy-700/30 from-40% to-krono-amber-400/25 rounded-2xl ' >
                         <div className=' text-[13px] font-medium text-krono-gray-500 ' >
                              Ressources utilisateur • {user?.name}
                         </div>

                         <div className=' w-full pl-2 flex justify-between items-center gap-4 '>
                              <div>
                                   Vos ressources professionnelles réutilisables
                              </div>

                              <div className=" text-[24px] font-medium tracking-wide font-bricolage_grotesque pr-[10%] " >{vault.length}</div>
                         </div>
                    </div>
                    
                    <div className=" shrink-0 relative w-full flex flex-wrap gap-3 justify-center backdrop-blur-[2px] overflow-hidden rounded-2xl p-4 max-[485px]:p-2 " >
                         <button type="button" className={` relative rounded-lg text-[14px] p-1.5 backdrop-blur-[1px] button cursor-pointer border[1.3px] ${filter === "all" || filter === "" ? " borderkrono-100/90 bg-krono-amber-400/80 text-krono-navy-800 font-semibold " : " bg-krono-navy-700/65 bordertransparent"} `}
                              onClick={()=>{
                                   setFilter("all");
                                   handleSearch("");
                                   setFilteredVault(vault);
                              }}
                              disabled={loading}
                              style={
                                   loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                              }
                         >
                              Tous
                         </button>                         
                         <button type="button" className={` relative rounded-lg text-[14px] p-1.5 bgkrono-700/65 backdrop-blur-[1px] button cursor-pointer border[1.3px] ${filter === "project" ? " borderkrono-100/90 textkrono-100/90 bg-krono-amber-400/80 text-krono-navy-800 font-semibold" : "bg-krono-navy-700/65 bordertransparent"} `}
                              onClick={()=>{
                                   setFilter("project");
                                   handleSearch("project")
                              }}
                              disabled={loading}
                              style={
                                   loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                              }
                         >
                              <div>Projets</div>
                              <div className={` absolute -top-2.5 -right-1 w-6 h-6 flex justify-center items-center rounded-full p-1 font-bricolage_grotesque text-[18px] ${filter === "project" ? "bg-krono-navy-700/70 text-krono-white" : "bg-krono-amber-400/25"}  `} >
                                   {projects.length}
                              </div>
                         </button>
                         <button type="button" className={` relative rounded-lg text-[14px] p-1.5 bgkrono-700/65 backdrop-blur-[1px] button cursor-pointer border[1.3px] ${filter === "xp" ? " borderkrono-100/90 textkrono-100/90 bg-krono-amber-400/80 text-krono-navy-800 font-semibold" : "bg-krono-navy-700/65 bordertransparent"} `}
                              onClick={()=>{
                                   setFilter("xp");
                                   handleSearch("xp")
                              }}
                              disabled={loading}
                              style={
                                   loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                              }
                         >
                              <div>Expériences </div>
                              <div className={` absolute -top-2.5 -right-1 w-6 h-6 flex justify-center items-center rounded-full p-1 font-bricolage_grotesque text-[18px] ${filter === "xp" ? "bg-krono-navy-700/70 text-krono-white" : "bg-krono-amber-400/25"} `} >
                                   {existingXPs.length}
                              </div>
                         </button>
                         <button type="button" className={` relative rounded-lg text-[14px] p-1.5 bgkrono-700/65 backdrop-blur-[1px] button cursor-pointer border[1.3px] ${filter === "xp" ? " borderkrono-100/90 textkrono-100/90 bg-krono-amber-400/80 text-krono-navy-800 font-semibold" : "bg-krono-navy-700/65 bordertransparent"} `}
                              onClick={()=>{
                                   setFilter("engs");
                                   handleSearch("engs")
                              }}
                              disabled={loading}
                              style={
                                   loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                              }
                         >
                              <div>Engagements </div>
                              <div className={` absolute -top-2.5 -right-1 w-6 h-6 flex justify-center items-center rounded-full p-1 font-bricolage_grotesque text-[18px] ${filter === "xp" ? "bg-krono-navy-700/70 text-krono-white" : "bg-krono-amber-400/25"} `} >
                                   {existingEngagements.length}
                              </div>
                         </button>
                         <button type="button" className={` relative rounded-lg text-[14px] p-1.5 bgkrono-700/65 backdrop-blur-[1px] button cursor-pointer border[1.3px] ${filter === "education" ? " borderkrono-100/90 textkrono-100/90 bg-krono-amber-400/80 text-krono-navy-800 font-semibold" : "bg-krono-navy-700/65 bordertransparent"} `}
                              onClick={()=>{
                                   setFilter("education");
                                   handleSearch("education")
                              }}
                              disabled={loading}
                              style={
                                   loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                              }
                         >
                              <div>Formations </div>
                              <div className={` absolute -top-2.5 -right-1 w-6 h-6 flex justify-center items-center rounded-full p-1 font-bricolage_grotesque text-[18px] ${filter === "education" ? "bg-krono-navy-700/70 text-krono-white" : "bg-krono-amber-400/25"} `} >
                                   {existingEducation.length}
                              </div>
                         </button>
                         <button type="button" className={` relative rounded-lg text-[14px] p-1.5 bgkrono-700/65 backdrop-blur-[1px] button cursor-pointer border[1.3px] ${filter === "award" ? " borderkrono-100/90 textkrono-100/90 bg-krono-amber-400/80 text-krono-navy-800 font-semibold" : "bg-krono-navy-700/65 bordertransparent"} `}
                              onClick={()=>{setFilter("award");
                                   handleSearch("award")
                              }}
                              disabled={loading}
                              style={
                                   loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                              }
                         >
                              <div>Distinctions </div>
                              <div className={` absolute -top-2.5 -right-1 w-6 h-6 flex justify-center items-center rounded-full p-1 font-bricolage_grotesque text-[18px] ${filter === "award" ? "bg-krono-navy-700/70 text-krono-white" : "bg-krono-amber-400/25"} `} >
                                   {existingAwards.length}
                              </div>
                         </button>                         
                         <button type="button" className={` relative rounded-lg text-[14px] p-1.5 bgkrono-700/65 backdrop-blur-[1px] button cursor-pointer border[1.3px] ${filter === "skill" ? " borderkrono-100/90 textkrono-100/90 bg-krono-amber-400/80 text-krono-navy-800 font-semibold" : "bg-krono-navy-700/65 bordertransparent"} `}
                              onClick={()=>{setFilter("skill");
                                   handleSearch("skill")
                              }}
                              disabled={loading}
                              style={
                                   loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                              }
                         >
                              <div>Compétenses </div>
                              <div className={` absolute -top-2.5 -right-1 w-6 h-6 flex justify-center items-center rounded-full p-1 font-bricolage_grotesque text-[18px] ${filter === "skill" ? "bg-krono-navy-700/70 text-krono-white" : "bg-krono-amber-400/25"} `} >
                                   {existingSkills.length}
                              </div>
                         </button>                         
                         <button type="button" className={` relative rounded-lg text-[14px] p-1.5 bgkrono-700/65 backdrop-blur-[1px] button cursor-pointer border[1.3px] ${filter === "interest" ? " borderkrono-100/90 textkrono-100/90 bg-krono-amber-400/80 text-krono-navy-800 font-semibold" : "bg-krono-navy-700/65 bordertransparent"} `}
                              onClick={()=>{setFilter("interest");
                                   handleSearch("interest")
                              }}
                              disabled={loading}
                              style={
                                   loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                              }
                         >
                              <div>Centres d'intérêt</div>
                              <div className={` absolute -top-2.5 -right-1 w-6 h-6 flex justify-center items-center rounded-full p-1 font-bricolage_grotesque text-[18px] ${filter === "interest" ? "bg-krono-navy-700/70 text-krono-white" : "bg-krono-amber-400/25"} `} >
                                   {existingInterests.length}
                              </div>
                         </button>                         
                         <button type="button" className={` relative rounded-lg text-[14px] p-1.5 bgkrono-700/65 backdrop-blur-[1px] button cursor-pointer border[1.3px] ${filter === "language" ? " borderkrono-100/90 textkrono-100/90 bg-krono-amber-400/80 text-krono-navy-800 font-semibold" : "bg-krono-navy-700/65 bordertransparent"} `}
                              onClick={()=>{setFilter("language");
                                   handleSearch("language")
                              }}
                              disabled={loading}
                              style={
                                   loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                              }
                         >
                              <div>Langues </div>
                              <div className={` absolute -top-2.5 -right-1 w-6 h-6 flex justify-center items-center rounded-full p-1 font-bricolage_grotesque text-[18px] ${filter === "language" ? "bg-krono-navy-700/70 text-krono-white" : "bg-krono-amber-400/25"} `} >
                                   {existingLanguages.length}
                              </div>
                         </button>                         
                         <button type="button" className={` relative rounded-lg text-[14px] p-1.5 bgkrono-700/65 backdrop-blur-[1px] button cursor-pointer border[1.3px] ${filter === "unused" ? " borderkrono-100/90 textkrono-100/90 bg-krono-amber-400/80 text-krono-navy-800 font-semibold" : "bg-krono-navy-700/65 bordertransparent"} `}
                              onClick={()=>{
                                   setFilter("unused");
                                   // const unUsedVault:Record<string, any>[] = [];
                                   // vault.map((vlt, i) => {          
                                   //      const spaceUseIt = (s:Record<string,any>) =>{
                                   //           const meta_data:Record<string, any>=
                                   //                s?.meta_data && typeof s.meta_data === "object"
                                   //                     ? (s.meta_data as Record<string, any>)
                                   //                     : {};

                                   //           if (vlt.type === "project" && meta_data?.projectsId?.includes(vlt?.id)) return true;
                                   //           else if (vlt.type === "xp" && meta_data?.experiencesId?.includes(vlt?.id)) return true ;
                                   //                else if (vlt.type === "education" && meta_data?.educationId?.includes(vlt?.id)) return true ;
                                   //                     else if (vlt.type === "award" && meta_data?.awardsId?.includes(vlt?.id)) return true ;
                                   //                          else if (vlt.type === "skill" && meta_data?.skillsId?.includes(vlt?.id)) return true ;
                                   //                               else if (vlt.type === "interest" && meta_data?.interestsId?.includes(vlt?.id)) return true ;
                                   //                                    else if (vlt.type === "language" && meta_data?.languagesId?.includes(vlt?.id)) return true ;
                                   //                                         else return false;
                                   //      };

                                        
                                   //      if (spaces.every(s=>!spaceUseIt(s)) ){
                                   //           return unUsedVault.push(vlt)
                                   //      }
                                   // });
                                   // handleSearch(); 
                                   setFilteredVault(unUsedVault);
                              }}
                              disabled={loading}
                              style={
                                   loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                              }
                         >
                              <div>Inutilisés</div>
                              <div className={` absolute -top-2.5 -right-1 w-6 h-6 flex justify-center items-center rounded-full p-1 font-bricolage_grotesque text-[18px] ${filter === "unused" ? "bg-krono-navy-700/65 text-krono-white" : "bg-krono-amber-400/25"} `} >
                                   {unUsedVault.length}
                              </div>
                         </button>

                         <div className=" absolute top-px -left-1 w-8 h-8 rounded-full blur-[28px] opacity0 bg-radial from-krono-amber-400/84 to-transparent z-0 " />
                         <div className=" absolute top-px -right-1 w-8 h-8 rounded-full blur-[28px] opacity0 bg-radial from-krono-amber-400/84 to-transparent z-0 " />
                         <div className=" absolute -bottom-16 right-0 w-full h-15 rounded-full blur-[46px] opacity0 bg-radial from-krono-amber-400/88 to-transparent z-0 " />                    
                    </div>
                    
                    <div className=' shrink-0 max-md:w-full md:w-[80%] max-h-[67vh] grid grid-cols-3 max-[580px]:grid-cols-1 max-[1152px]:min-[580px]:grid-cols-2 justifystart itemscenter gap-4 mt-1 mb-3 p-3 overflow-auto snap-y snap-mandatory bg-krono-navy-700/35 border-[1.3px] border-krono-navy-700/90 rounded-lg  ' >
                        { !loading 
                              ? ( filteredVault.length > 0 
                                   ? filteredVault.map((vlt, i) => {          
                                        const spaceUsed = (s:Record<string,any>) =>{
                                             const meta_data:Record<string, any>=
                                                  s?.meta_data && typeof s.meta_data === "object"
                                                       ? (s.meta_data as Record<string, any>)
                                                       : {};

                                             if (vlt.type === "project" && meta_data?.projectsId?.includes(vlt?.id)) return true;
                                             else if (vlt.type === "xp" && meta_data?.experiencesId?.includes(vlt?.id)) return true ;
                                                  else if (vlt.type === "education" && meta_data?.educationsId?.includes(vlt?.id)) return true ;
                                                       else if (vlt.type === "award" && meta_data?.awardsId?.includes(vlt?.id)) return true ;
                                                            else if (vlt.type === "skill" && meta_data?.skillsId?.includes(vlt?.id)) return true ;
                                                                 else if (vlt.type === "interest" && meta_data?.interestsId?.includes(vlt?.id)) return true ;
                                                                      else if (vlt.type === "language" && meta_data?.languagesId?.includes(vlt?.id)) return true ;
                                                                           else return false;
                                        };

                                        return (                  
                                             <div key={`${vlt.id}_${i}`} className=' group shrink-0 relative h-60 flex flex-col gap-2.5 justify-between items-satrt bg-slate-700/80 border-[1.5px]border-krono-navy-700 rounded-2xl hover:-translate-y-1 duration-300 ease overflow-hidden '>
                                                  <div className=" w-full flex flex-col gap-2 p-2 rounded-t-2xl z-10 ">
                                                       <div className=' w-fit py-0.75 px-1.25 bg-krono-amber-400/20 border-[1.3px]border-krono-amber-400/90 text-[12px] text-krono-amber-400/80 uppercase rounded-lg  '> 
                                                            {vlt.type === "xp" && (<div className=' flex flex-row gap-2 justify-center items-center '><Briefcase size={16} strokeWidth={1.5} /> Expérience</div>)}
                                                            {vlt.type === "education" && (<div className=' flex flex-row gap-2 '><GraduationCap size={16} strokeWidth={1.5} /> Formation</div>)}
                                                            {vlt.type === "skill" && (<div className=' flex flex-row gap-2 '><Wrench size={16} strokeWidth={1.5} /> Compétence</div>)}
                                                            {vlt.type === "award" && (<div className=' flex flex-row gap-2 '><Award size={16} strokeWidth={1.5} /> Distinction</div>)}
                                                            {vlt.type === "project" && (<div className=' flex flex-row gap-2 '><FolderOpen size={16} strokeWidth={1.5} /> Projet</div>)}
                                                            {vlt.type === "interest" && (<div className=' flex flex-row gap-2 '><Heart size={16} strokeWidth={1.5} className=' ' /> Centres d'intéreêt</div>)}
                                                            {vlt.type === "language" && (<div className=' flex flex-row gap-2 '><Speech size={16} strokeWidth={1.5} /> langues</div>)}
                                                            {vlt.type === "engagement" && (<div className=' flex flex-row gap-2  '><Handshake size={22} strokeWidth={2} /></div>)}
                                                       </div>
                                                       
                                                       <div className=' w-full h[80%] top15 flex flex-col justify-center items-start gap-1.5 text-[15px] grouphover:text-amber-400/75 '>
                                                            <div className={` w-full flex flex-row gap-2 overflow-auto scroll-auto snap-x snap-mandatory `} 
                                                                 style={{scrollbarWidth: "none"}}
                                                            >
                                                                 {vlt.type === "project" || vlt.type === "engagement"
                                                                      ?  <span>• {vlt?.title}</span>
                                                                      : vlt.type !== "interest" && vlt.type !== "language"
                                                                           ? <span>{vlt?.title || vlt?.name || vlt?.degree} • {vlt?.company || vlt?.school || vlt?.issuer || vlt?.features || vlt?.level}</span>
                                                                           : vlt.type === "interest" 
                                                                                ? vlt?.meta_data.map((int:any, i:number)=>{
                                                                                     return (
                                                                                          <span key={`${int}_${i}`} className=" text-nowrap bg-krono-navy-700 p-1.5 rounded-xl ">
                                                                                               {int}
                                                                                          </span>
                                                                                          )  
                                                                                     })
                                                                                : (
                                                                                     <span className=" text-nowrap text-[13px] bg-krono-navy-700 p-1.25 rounded-xl ">
                                                                                          {vlt.name} • {vlt.level}
                                                                                     </span>
                                                                                )                                                                           
                                                                 }
                                                            </div>
                                                       </div>
                                                       
                                                       <div className=' w-full flex flex-col justify-start items-start gap-2 '>
                                                            <div className=" text-[13px] text-krono-gray-500 " >Utilisé dans: </div>

                                                            {spaces.every(s=>!spaceUsed(s))
                                                                 ?(
                                                                      <div key={`${vlt.created_at}_div_${i}`} 
                                                                           className=" w-full flex flex-col justify-center items-start gap-2 "
                                                                      >
                                                                           <div className=" w-[70%] h-1.25 bg-krono-red-500/15 rounded-2xl p-px " />
                                                                           <div className=" w-[90%] h-1.25 bg-krono-red-500/15 rounded-2xl p-px " />
                                                                           <div className=" w-[60%] h-1.25 bg-krono-red-500/15 rounded-2xl p-px " />
                                                                      </div>
                                                                 )

                                                                 :(<div className=" w-full flex flex-row gap-2 overflow-auto scroll-auto snap-x snap-mandatory " 
                                                                      style={{scrollbarWidth: "none"}}
                                                                 >{spaces.filter(s=>spaceUsed(s)).map((s,idx)=>{
                                                                      // if (spaceUsed(s)) {
                                                                           return (
                                                                                <div key={`${vlt.created_at}_div_${idx}`} 
                                                                                     className=" flex justify-center items-center gap-2 bg-krono-navy-700/85 border-[1.3px] border-krono-navy-700 rounded-xl p-1.5 text-[13px] text-nowrap "
                                                                                >
                                                                                     <div className={` isolate relative`}>
                                                                                          <span className={` absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full z-0 bg-krono-emerald-500/80 `} />
                                                                                          <span className={` absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full z-10 bg-krono-emerald-500/50 `} />
                                                                                     </div>

                                                                                     <div className=' fontmedium ' >
                                                                                          {s?.name}
                                                                                     </div>
                                                                                </div>
                                                                           )
                                                                      // }                                                                           
                                                                 })
                                                                 }</div>)
                                                            }
                                                       </div>
                                                  </div>

                                                  <div className=' w-full h-15 flex flex-row justify-between items-center gap-3 p-2 text-[12px] rounded-b-2xl bg-krono-navy-900/45 z-10 '>
                                                       <div className=' text-[11px] text-krono-gray-500 '>
                                                            {formatDate(vlt.created_at, vlt.updated_at, undefined, "créé ", "modifié ", true, undefined, true)}
                                                       </div>

                                                       <Modal 
                                                            buttonClassName=""
                                                            buttonContent={
                                                                 <button key={`${vlt.created_at}_button_${i}`} className=' bg-slate-700/75 text-krono-amber-400/80 flex gap-1.5 rounded-lg p-1.5 button cursor-pointer '
                                                                      onClick={()=>{
                                                                           setSpaceSelected(prev=> [...prev, ...spaces.filter(sp=> spaceUsed(sp))])
                                                                      }}
                                                                 >
                                                                      <Replace size={18} strokeWidth={1.5} /> Réutiliser
                                                                 </button>
                                                            }
                                                            isOpen={isOpen[vlt.id]} 
                                                            setIsOpen={(is_open) => {
                                                                 setIsOpen(prev=>({...prev, [vlt.id]:is_open}));
                                                            }}
                                                            modalBackgroundActions={handleClose}
                                                       >
                                                            <div className=' w-[60vw] h-[65vh] max-md:w-[88vw] max-mdh-[88vh] flex flex-col justify-start items-center gap-3 max-[485px]:gap-2 max-[485px]:px-2 max-[485px]:pb-2 max-[485px]:pt-8 p-4 bg-krono-navy-1000/10 backdrop-blur-sm text-krono-gray-200 border-[1.5px] border-krono-navy-700/90 rounded-2xl overflow-auto snap-y snap-mandatory ' >
                                                                 <div className=' text-[16px] font-medium text-center ' >Lié cette ressource (<span className=" text-krono-amber-400" >{vlt?.title}</span>) à d'autre espaces</div>

                                                                 <div className=' w-full h-full flex flex-col justify-start items-center gap-3 overflow-auto snap-y snap-mandatory '  >
                                                                      {spaces.map(sp=>{
                                                                           return (
                                                                                <button type="button" key={`${sp?.created_at}_${i}`} className=' group w-full flex flex-row justify-between items-center gap-3 p-2 bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-lg cursor-pointer ' 
                                                                                     onClick={()=>{
                                                                                          setSpaceSelected(prev=> !prev.includes(sp) ? [...prev, sp] : [...prev.filter(p=>p.id !== sp.id)])
                                                                                     }}
                                                                                >
                                                                                     <div className=' text-[13px] font-medium ' >
                                                                                          {sp?.name}
                                                                                     </div> 
                                                                                     
                                                                                     <div className={` isolate relative w-6 h-6`}>
                                                                                          <span className={` absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full transition-all duration-300 ease z-0 ${spaceSelected.map(s=>s.id).includes(sp.id) ? "bg-krono-emerald-500/80" : "bg-krono-gray-500/80" }`} />
                                                                                          <span className={` absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-4.5 h-4.5 rounded-full transition-all duration-300 ease group-active:animate-ping z-10 ${spaceSelected.map(s=>s.id).includes(sp.id) ? "bg-krono-emerald-500/80" : "bg-krono-gray-500/85" }`} />
                                                                                     </div>
                                                                                </button> 
                                                                           )
                                                                      })}   
                                                                 </div> 

                                                                 <div className=' w-full flex flex-row justify-end items-center gap-4 text-[14px] font-semibold mt-3 '>
                                                                      <button type='button' className=' bg-krono-amber-400/15 hover:bg-krono-amber-400/30 border-[1.3px]border-transparenthover:border-red-500/75 hover:text-white text-krono-amber-400/80 py-2 px-4 rounded-xl cursor-pointer button ' 
                                                                           onClick={()=>{
                                                                                handleClose();
                                                                           }}
                                                                           disabled={loading}
                                                                           style={
                                                                                loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                           }
                                                                      >Annuler</button>
                                                       
                                                                      <button type="button" className=" w[65%] flex justify-center items-center gap-2 bg-green-300/25 hover:bg-green-300/35 text-green-500 hover:text-white py-2 px-4 rounded-xl cursor-pointer button "
                                                                           onClick={()=>{
                                                                                linkSpace(spaceSelected, vlt.id);
                                                                           }}
                                                                           disabled={loading}
                                                                           style={
                                                                                loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                           }
                                                                      >
                                                                           <Link size={18} strokeWidth={2} className=" text-krono-amber-400/90" /> Lier
                                                                      </button>
                                                                 </div>                       
                                                            </div>                       
                                                       </Modal> 

                                                       {vlt?.type === "project" 
                                                            ? (
                                                                 <Project 
                                                                      triggerContent={
                                                                           <button 
                                                                                type='button'
                                                                                className=' rounded-lg p-1.5 bg-krono-blue-500/30 backdrop-blur-[2px] cursor-pointer hover:border-krono-blue-500/90 active:border-krono-blue-500/90 border-krono-blue-500/75 border-[1.3px] text-krono-white/70 hover:text-krono-white hover:scale-105 button ' 
                                                                                onClick={()=>{ 
                                                                                }}
                                                                           >
                                                                                <PencilLine size={18} strokeWidth={1.5} />
                                                                           </button>
                                                                      }
                                                                      isCreate={false}
                                                                      isUpdate={true}
                                                                      isDelete={false}
                                                                      project={vlt}
                                                                      projectAssets={projectAssets}
                                                                      getProjects={getProjects}
                                                                      getProjectAssets={getProjectAssets}
                                                                 />                                                                 
                                                            )

                                                            :(                                                       
                                                                 <Modal
                                                                      buttonClassName=''
                                                                      buttonContent ={
                                                                           <button 
                                                                                type='button'
                                                                                className=' rounded-lg p-1.5 bg-krono-blue-500/30 backdrop-blur-[2px] cursor-pointer hover:border-krono-blue-500/90 active:border-krono-blue-500/90 border-krono-blue-500/75 border-[1.3px] text-krono-white/70 hover:text-krono-white hover:scale-105 button ' 
                                                                                onClick={()=>{
                                                                                     vlt.type === "xp"
                                                                                          ? setNewXP(vlt)
                                                                                          : vlt.type === "education" 
                                                                                               ? setNewEducation(vlt)
                                                                                               : vlt.type === "skill"
                                                                                                    ? setNewSkill(vlt)
                                                                                                    : vlt.type === "award"
                                                                                                         ? setNewAward(vlt)
                                                                                                         : vlt.type === "interest"
                                                                                                              ? setNewInterest(vlt)
                                                                                                              : setNewLanguage([vlt]); 
                                                                                }}
                                                                           >
                                                                                <PencilLine size={18} strokeWidth={1.5} />
                                                                           </button>
                                                                      }
                                                                      modalBackgroundActions={handleClose}
                                                                      isOpen={openUpdateModals[vlt.id] ?? false}
                                                                      setIsOpen={(isOpen) => {
                                                                           setOpenUpdateModals(prev => ({...prev, [vlt.id]: isOpen}));
                                                                      }}
                                                                 >
                                                                      <div className=' slide-bottom w-[65vw] h-[60vh] max-md:w-[90vw] max-md:h-[70vh] flex flex-col justify-start items-center gap-3 p-4 bg-krono-navy-1000/10 backdrop-blur-sm text-krono-gray-200 border-[1.5px] border-krono-navy-700/90 rounded-2xl overflow-autosnap-y snap-mandatory transition-all duration-300 ease-cubic-bezier '
                                                                           style={{scrollbarWidth: "none"}}
                                                                      >
                                                                           <div className=' text-center text-[16px] text-amber-500/90 w-full fontmedium '>Modifier ✏️</div>

                                                                           {vlt.type === "engagement" && (
                                                                                <form
                                                                                     onSubmit={(e)=>{
                                                                                          e.preventDefault();
                                                                                          updateEngagement(vlt.id);
                                                                                     }}
                                                                                     className='relative w-full h-full grid md:grid-cols-2 max-md:grid-cols-1 gap-6 text-[16px] overflow-y-auto scroll-auto snap-y snap-mandatory '
                                                                                     style={{scrollbarWidth: "none"}}
                                                                                >    
                                                                                     <label htmlFor='engagementType' className=' col-span-1 flex flex-col '>
                                                                                          <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-wider'>Type</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                          <Select 
                                                                                               values={['Leadership', 'Bénévolat', "Association", 'Club', 'Autre']}
                                                                                               value={newEngagement.type ? `${newEngagement.type === "leadership" ? "Leadership" : newEngagement.type === "volunteering" ? "Bénévolat" : newEngagement.type === "association" ? "Association" : newEngagement.type === "club" ? "Club" : "Autre"}` : "Sélectionner un type d'engagement"}
                                                                                               onSelect={(selected)=>{
                                                                                                    const newType = selected === "Leadership" ? "leadership" : selected === "Bénévolat" ? "volunteering" : selected === "Association" ? "association" : selected === "Club" ? "club" : "other";
                                                                                                    setNewEngagement(prev => ({...prev, type: newType}));
                                                                                               }}
                                                                                               dropdownClassName={"w-[18rem]max-md: w-full flex flex-row justify-center items-center "}
                                                                                               triggerClassName={" w-full flex flex-row justify-between items-center gap-2 text-[14px] bg-krono-navy-700/30 border-[1.5px] border-krono-navy-700/90 p-1.5 rounded-lg cursor-pointer transition duration-300 ease"}
                                                                                               ulClassName={"slide-bottom h-[9rem] top-full w-full flex flex-col gap-1 bg-krono-navy-800/40 rounded-lg shadow-black/35 shadow-[0_5px_12px_-1px] shadowlg p-1 overflow-y-auto scroll-auto scrollbar-thin scrollbar-thumb-krono-gray-500/50 scrollbar-track-krono-navy-700/50 "}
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
                                                                                               className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                               required
                                                                                               value={newEngagement["organization"] || ""}
                                                                                               onChange={(e) => {
                                                                                                    const newTitle = e.target.value;
                                                                                                    setNewEngagement(prev=>({...prev, organization: newTitle}));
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
                                                                                               className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                               required
                                                                                               value={newEngagement["title"] || ""}
                                                                                               onChange={(e) => {
                                                                                                    const newTitle = e.target.value;
                                                                                                    setNewEngagement(prev=>({...prev, title: newTitle}));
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
                                                                                               className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                               required
                                                                                               value={newXP["role"] || ""}
                                                                                               onChange={(e) => {
                                                                                                    const newTitle = e.target.value;
                                                                                                    setNewEngagement(prev => ({...prev, role: newTitle}));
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
                                                                                                                   {newEngagement["startDate"] ? fmtMonth(newEngagement["startDate"]) : "-------- ----"}
                                                                                                              </div>
                                                                                                              <ArrowRight size={22} strokeWidth={2} />
                                                                                                              <div>
                                                                                                                   {newEngagement["endDate"] !== null ? fmtMonth(newEngagement["endDate"]) : newEngagement["isOngoing"] ? "En cours" : "-------- ----"}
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
                                                                                                              {"from": newEngagement["startDate"], "to": newEngagement["endDate"]}
                                                                                                         } 
                                                                                                         onChange={(newRange, isOngoing) => {
                                                                                                              setNewEngagement(prev => ({...prev, startDate: newRange.from, endDate: newRange.to, isOngoing: isOngoing}));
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
                                                                                               className=' font-medium w-full text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                               // rows={4} 
                                                                                               required
                                                                                               value={newEngagement["description"] || ""}
                                                                                               onChange={(e) => {
                                                                                                    const newTitle = e.target.value;
                                                                                                    setNewEngagement(prev => ({...prev, description: newTitle}));
                                                                                               }}
                                                                                          />
                                                                                     </label>                                                                                                 
                                                                      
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
                                                                                               <Save size={18} strokeWidth={1.5} /> Enregistrer
                                                                                          </button>
                                                                                     </div>  
                                                                                </form>                                                                      
                                                                           )}

                                                                           {vlt.type === "xp" && (
                                                                                <form
                                                                                     onSubmit={(e)=>{
                                                                                          e.preventDefault();
                                                                                          updateXP(vlt.id);
                                                                                     }}
                                                                                     className='relative w-full h-full grid md:grid-cols-2 max-md:grid-cols-1 gap-6 text-[16px] overflow-y-auto scroll-auto snap-y snap-mandatory '
                                                                                     style={{scrollbarWidth: "none"}}
                                                                                >    
                                                                                     <label htmlFor='company' className=' col-span-1 flex flex-col '>
                                                                                          <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-wider'>Structure/Entreprise</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                          <input 
                                                                                               type='text' 
                                                                                               id='company'
                                                                                               placeholder='StarkCorp'
                                                                                               className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                               required
                                                                                               value={newXP["company"] || ""}
                                                                                               onChange={(e) => {
                                                                                                    const instNewXP = {...newXP};
                                                                                                    const newTitle = e.target.value;
                                                                                                    instNewXP.company= newTitle ;
                                                                                                    setNewXP(instNewXP);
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
                                                                                               className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                               required
                                                                                               value={newXP["title"] || ""}
                                                                                               onChange={(e) => {
                                                                                                    const instNewXP = {...newXP};
                                                                                                    const newTitle = e.target.value;
                                                                                                    instNewXP.title= newTitle ;
                                                                                                    setNewXP(instNewXP);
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
                                                                                               className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                               required
                                                                                               value={newXP["location"] || ""}
                                                                                               onChange={(e) => {
                                                                                                    const instNewXP = {...newXP};
                                                                                                    const newTitle = e.target.value;
                                                                                                    instNewXP.location= newTitle ;
                                                                                                    setNewXP(instNewXP);
                                                                                               }} 
                                                                                               style={
                                                                                                    loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                               }
                                                                                          />
                                                                                     </label> 
                                                                                     
                                                                                     <div className={`relative mdcol-span-2 rangeMonthsContainer `}>
                                                                                          <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span>Période</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                          
                                                                                          {/* <div className=' flex justify-between items-center gap-4 font-medium w-full text-[15px] focus:border-krono-navy-700/95 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl button cursor-pointer '
                                                                                               onClick={()=>{
                                                                                                    setIsOpenRM(prev => ({...prev, [vlt.id]: prev[vlt.id] !== undefined ? !prev[vlt.id] : true}));
                                                                                               }}                                                                                                         
                                                                                          >
                                                                                               
                                                                                               <div className=' shrink-0 w-3/4 flex justify-around items-center gap-1.5 ' >
                                                                                                    <div>
                                                                                                         {newXP["start_date"] ? fmtMonth(newXP["start_date"]) : "-------- ----"}
                                                                                                    </div>
                                                                                                    <ArrowRight size={22} strokeWidth={2} />
                                                                                                    <div>
                                                                                                         {newXP["end_date"] !== null ? fmtMonth(newXP["end_date"]) : newXP["is_current"] ? "En cours" : "-------- ----"}
                                                                                                    </div>
                                                                                               </div>

                                                                                               <div className=' flex justify-center items-center gap-0.5' >
                                                                                                    <ChevronDown size={20} strokeWidth={1.5} className={`transition-all duration-300 ${isOpenRM[vlt.id] ? " rotate-180 " : " rotate-0 "}`} />
                                                                                                    <CalendarDays size={22} strokeWidth={1.5} className=' shrink-0' />
                                                                                               </div>
                                                                                               
                                                                                          </div> */}
                                                                                          
                                                                                          {/* {isOpenRM[vlt.id] && (
                                                                                               <div className=' absolute mt-1 top-full right-1/2 translate-x-1/2 z-10 ' >
                                                                                                    <RangeMonths 
                                                                                                         value={
                                                                                                              {from: newXP["start_date"], to: newXP["end_date"]}
                                                                                                         } 
                                                                                                         onChange={(newRange, isOngoing) => {
                                                                                                              let instNewXP = {...newXP};
                                                                                                              instNewXP= {...instNewXP, ["start_date"]:newRange.from, ["end_date"]: newRange.to, ["is_current"]:isOngoing };
                                                                                                              setNewXP(instNewXP);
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
                                                                                                                   {newXP["start_date"] ? fmtMonth(newXP["start_date"]) : "-------- ----"}
                                                                                                              </div>
                                                                                                              <ArrowRight size={22} strokeWidth={2} />
                                                                                                              <div>
                                                                                                                   {newXP["end_date"] !== null ? fmtMonth(newXP["end_date"]) : newXP["is_current"] ? "En cours" : "-------- ----"}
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
                                                                                                              {"from": newXP["start_date"], "to": newXP["start_date"]}
                                                                                                         } 
                                                                                                         onChange={(newRange, isOngoing) => {
                                                                                                              let instNewXP = {...newXP};
                                                                                                              instNewXP= {...instNewXP, ["start_date"]:newRange.from, ["end_date"]: newRange.to, ["is_current"]:isOngoing };
                                                                                                              setNewXP(instNewXP);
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
                                                                                               className=' font-medium w-full text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                               // rows={4} 
                                                                                               required
                                                                                               value={newXP["description"] || ""}
                                                                                               onChange={(e) => {
                                                                                                    const instNewXP = {...newXP};
                                                                                                    const newTitle = e.target.value;
                                                                                                    instNewXP.description= newTitle ;
                                                                                                    setNewXP(instNewXP);
                                                                                               }}
                                                                                          />
                                                                                     </label>                                                                                                 
                                                                      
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
                                                                                               <Save size={18} strokeWidth={1.5} /> Enregistrer
                                                                                          </button>
                                                                                     </div>  
                                                                                </form>                                                                      
                                                                           )}
                                                                           
                                                                           {vlt.type === "education" && (
                                                                                <form
                                                                                     onSubmit={(e)=>{
                                                                                          e.preventDefault();
                                                                                          updateEducation(vlt.id);
                                                                                     }}
                                                                                     className='relative w-full h-full justify-start items-start grid md:grid-cols-2 max-md:grid-cols-1 gap-5 pt-3 text-[16px] '
                                                                                     style={{scrollbarWidth: "none"}}
                                                                                > 
                                                                                     <div className=' md:col-span-2 flex flex-row justify-center items-center gap-4 ' >
                                                                                          <div className={` flex gap-2 pl-1 mb-0.5 text-[13px] uppercase ${newEducation["is_certification"] ? "opacity-100" : "opacity-45"}`}><FileBadge size={16} strokeWidth={1.5} className='text-cyan-400/85' /> Certification</div>
                                                                                          <Toggle
                                                                                               checked={newEducation["is_certification"] || false}
                                                                                               onChange={(checked) => {
                                                                                                    setNewEducation({...newEducation, ["is_certification"]: checked });
                                                                                               }}
                                                                                               disabled={loading}
                                                                                          />
                                                                                     </div>

                                                                                     <label htmlFor='school' 
                                                                                          className=' col-span-1 flex flex-col '>
                                                                                          <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-wider'>{!newEducation["is_certification"] ? "école/fac" : "Institution"}</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                          <input 
                                                                                               type='text' 
                                                                                               id='school'
                                                                                               placeholder='42'
                                                                                               className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                               required
                                                                                               value={newEducation["school"] || ""}
                                                                                               onChange={(e) => {
                                                                                                    setNewEducation({...newEducation, ["school"]: e.target.value });
                                                                                               }} 
                                                                                               style={
                                                                                                    loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                               }
                                                                                          />
                                                                                     </label>
                                                                                          
                                                                                     <label htmlFor='degree' 
                                                                                          className=' col-span-1 flex flex-col '>
                                                                                          <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-widest'>{!newEducation["is_certification"] ? "Diplôme" : "Certification"}</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                          <input 
                                                                                               type='text' 
                                                                                               id='degree'
                                                                                               placeholder={`${!newEducation["is_certification"] ? 'Licence' : "AWS"}`}
                                                                                               className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                               required
                                                                                               value={newEducation["degree"] || ""}
                                                                                               onChange={(e) => {
                                                                                                    setNewEducation({...newEducation, ["degree"]: e.target.value });
                                                                                               }} 
                                                                                               style={
                                                                                                    loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                               }
                                                                                          />
                                                                                     </label> 

                                                                                     {!newEducation["is_certification"] && (
                                                                                          <label htmlFor='college' 
                                                                                               className=' flex flex-col '>
                                                                                               <div className=' flex pl-1 mb-0.75 text-[13px] uppercase '>Université</div>
                                                                                               <input 
                                                                                                    type='text' 
                                                                                                    id='college'
                                                                                                    placeholder='Univ'
                                                                                                    className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                                    value={newEducation["college"] || ""}
                                                                                                    onChange={(e) => {
                                                                                                         setNewEducation({...newEducation, ["college"]: e.target.value});
                                                                                                    }} 
                                                                                                    style={
                                                                                                         loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                                    }
                                                                                               />
                                                                                          </label> 
                                                                                     )}  
                                                                                                                                                                               
                                                                                     <label htmlFor='obtaining_year' 
                                                                                          className=' flex flex-col '
                                                                                          onBlur={(e) => {
                                                                                               if (!newEducation.obtaining_year) {
                                                                                                    toast.error("Veuillez remplir le champs Année d'obtention!");
                                                                                                    const child = e.currentTarget.lastElementChild?.firstElementChild;
                                                                                                    child?.classList.add("border-krono-red-500/65");
                                                                                                    child?.classList.remove("border-krono-navy-700/90");
                                                                                               }
                                                                                          }}
                                                                                          onFocus={(e) => {
                                                                                               const child = e.currentTarget.lastElementChild?.firstElementChild;
                                                                                               child?.classList.remove("border-krono-red-500/65");
                                                                                               child?.classList.add("border-krono-navy-700/90");
                                                                                          }}
                                                                                     >
                                                                                          <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-widest'>Année d'obtention</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                          {/* <input 
                                                                                               type='number' 
                                                                                               id='obtaining_year'
                                                                                               placeholder=' 0000'
                                                                                               className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                               required                                                                                                  
                                                                                               value={newEducation["obtaining_year"] || new Date().getFullYear()}
                                                                                               onChange={(e) => {
                                                                                                    setNewEducation({...newEducation, ["obtaining_year"]: e.target.value });
                                                                                               }} 
                                                                                               style={
                                                                                                    loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                               }
                                                                                          /> */}

                                                                                          <Select 
                                                                                               // une liste des 50 dernières années en passant par la courante pour les 50 prochaines
                                                                                               values={Array.from({length: 101}, (_, i) => (new Date().getFullYear() - 50 + i).toString())}
                                                                                               value={(newEducation["obtaining_year"] || new Date()).getFullYear().toString()}
                                                                                               onSelect={(selected)=>{
                                                                                                    setNewEducation(prev => ({...prev, ["obtaining_year"]: new Date(`${selected}-01-01`)}) );
                                                                                               }}
                                                                                               dropdownClassName={"w-full flex flex-row justify-center items-center "}
                                                                                               triggerClassName={" w-full flex flex-row justify-between items-center gap-2 text-[14px] bg-krono-navy-700/30 border-[1.5px] border-krono-navy-700/90 p-1.5 rounded-lg cursor-pointer transition duration-300 ease"}
                                                                                               ulClassName={"slide-top h-[8rem] bottom-full w-full flex flex-col justify-start items-start gap-1 bg-krono-navy-700/82 rounded-lg shadow-black/35 shadow-[0_5px_12px_-1px] shadowlg p-1 overflow-y-auto scroll-auto scrollbar-thin scrollbar-thumb-krono-gray-500/50 scrollbar-track-krono-navy-700/50 "}
                                                                                               liClassName={" w-full justify-between bg-krono-navy-800/30 p-1.5 text-[13px] border-[1.8px] border-transparent hover:border-krono-gray-200/30 rounded-lg transition duration-300 esae "}
                                                                                               liSelectedClassName={" w-full justify-between bg-krono-navy-800/50 p-1.5 text-[14px] rounded-lg transition duration-300 esae "}
                                                                                          />
                                                                                     </label>
                                                                                     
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
                                                                                               <Save size={18} strokeWidth={1.5} /> Enregistrer
                                                                                          </button>
                                                                                     </div>  
                                                                                </form>     
                                                                           )}

                                                                           {vlt.type === "award" && (
                                                                                <form
                                                                                     onSubmit={(e)=>{
                                                                                          e.preventDefault();
                                                                                          updateAward(vlt.id);
                                                                                     }}
                                                                                     className='relative w-full h-full justify-start items-start grid md:grid-cols-2 max-md:grid-cols-1 gap-5 text-[16px] '
                                                                                     style={{scrollbarWidth: "none"}}
                                                                                > 
                                                                                     <label htmlFor='title' 
                                                                                          className=' col-span-1 flex flex-col '
                                                                                     >
                                                                                          <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-wider'>Titre</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                          <input 
                                                                                               type='text' 
                                                                                               id='title'
                                                                                               placeholder="Tableau d'honneur"
                                                                                               className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                               required
                                                                                               value={newAward.title || ""}
                                                                                               onChange={(e) => {
                                                                                                    setNewAward({...newAward, ["title"]: e.target.value });
                                                                                                    e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                                                    e.currentTarget.classList.add("border-krono-navy-700/60");
                                                                                               }} 
                                                                                               onBlur={(e) => {
                                                                                                    if (!newAward.title) {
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
                                                                                          className=' col-span-1 flex flex-col '
                                                                                     >
                                                                                          <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '>Description</div>
                                                                                          <input 
                                                                                               type='text' 
                                                                                               id='description'
                                                                                               placeholder='Description'
                                                                                               className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                               value={newAward.description || ""}
                                                                                               onChange={(e) => {
                                                                                                    setNewAward({...newAward, ["description"]: e.target.value });
                                                                                               }} 
                                                                                               disabled={loading}
                                                                                               style={
                                                                                                    loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                               }
                                                                                          />
                                                                                     </label> 
                                                                                          
                                                                                     <label htmlFor='issuer' 
                                                                                          className=' flex flex-col '
                                                                                     >
                                                                                          <div className=' flex pl-1 mb-0.75 text-[13px] uppercase tracking-widest '>Entité octroyante <span className=' text-red-400/65 font-bold ' >&nbsp;*</span></div>
                                                                                          <input 
                                                                                               type='issuer' 
                                                                                               id='college'
                                                                                               placeholder='Universié X'
                                                                                               className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                                               required
                                                                                               value={newAward.issuer || ""}
                                                                                               onChange={(e) => {
                                                                                                    setNewAward({...newAward, ["issuer"]: e.target.value });
                                                                                                    e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                                                    e.currentTarget.classList.add("border-krono-navy-700/60");
                                                                                               }} 
                                                                                               onBlur={(e) => {
                                                                                                    if (!newAward.issuer) {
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
                                                                                          className=' flex flex-col '
                                                                                          onBlur={(e) => {
                                                                                               if (!newAward.obtaining_date) {
                                                                                                    toast.error("Veuillez remplir le champs Année d'obtention!");
                                                                                                    const child = e.currentTarget.lastElementChild?.firstElementChild;
                                                                                                    child?.classList.add("border-krono-red-500/65");
                                                                                                    child?.classList.remove("border-krono-navy-700/90");
                                                                                               }
                                                                                          }}
                                                                                          onFocus={(e) => {
                                                                                               const child = e.currentTarget.lastElementChild?.firstElementChild;
                                                                                               child?.classList.remove("border-krono-red-500/65");
                                                                                               child?.classList.add("border-krono-navy-700/90");
                                                                                          }}
                                                                                     >
                                                                                          <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-widest'>Année d'obtention</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                                                          
                                                                                          <Select 
                                                                                               // une liste des 50 dernières années en passant par la courante pour les 50 prochaines
                                                                                               values={Array.from({length: 101}, (_, i) => (new Date().getFullYear() - 50 + i).toString())}
                                                                                               value={(newAward.obtaining_date || new Date()).getFullYear().toString()}
                                                                                               onSelect={(selected)=>{
                                                                                                    setNewAward(prev => ({...prev, ["obtaining_date"]: new Date(`${selected}-01-01`)}) );
                                                                                               }}
                                                                                               dropdownClassName={"w-full flex flex-row justify-center items-center "}
                                                                                               triggerClassName={" w-full flex flex-row justify-between items-center gap-2 text-[14px] bg-krono-navy-700/30 border-[1.5px] border-krono-navy-700/90 p-1.5 rounded-lg cursor-pointer transition duration-300 ease"}
                                                                                               ulClassName={"slide-top h-[8rem] bottom-full w-full flex flex-col justify-start items-start gap-1 bg-krono-navy-700/82 rounded-lg shadow-black/35 shadow-[0_5px_12px_-1px] shadowlg p-1 overflow-y-auto scroll-auto scrollbar-thin scrollbar-thumb-krono-gray-500/50 scrollbar-track-krono-navy-700/50 "}
                                                                                               liClassName={" w-full justify-between bg-krono-navy-800/30 p-1.5 text-[13px] border-[1.8px] border-transparent hover:border-krono-gray-200/30 rounded-lg transition duration-300 esae "}
                                                                                               liSelectedClassName={" w-full justify-between bg-krono-navy-800/50 p-1.5 text-[14px] rounded-lg transition duration-300 esae "}
                                                                                          />
                                                                                     </label>  
                                                                                     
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
                                                                                               <Save size={18} strokeWidth={1.5} /> Enregistrer
                                                                                          </button>
                                                                                     </div>  
                                                                                </form> 
                                                                           )}

                                                                           {vlt.type === "skill" && (
                                                                                <form
                                                                                     onSubmit={(e)=>{
                                                                                          e.preventDefault();
                                                                                          updateSkill(vlt.id);
                                                                                     }}
                                                                                     className='relative w-full h-full flex flex-col justify-between items-center gap-3 text-[16px] '
                                                                                     style={{scrollbarWidth: "none"}}
                                                                                > 
                                                                                     <div className="w-full flex flex-row max-md:flex-col justify-start items-center gap-3" >                                                                                     
                                                                                          <label htmlFor={`skillName`} 
                                                                                               className=' flex gap-2 items-center justify-start w-1/3 max-md:w-full font-medium '
                                                                                          >
                                                                                               • <input 
                                                                                                    type='text' 
                                                                                                    id={`skillName`}
                                                                                                    placeholder='Domaine...'
                                                                                                    className=' w-full text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                                    value={newSkill.name || ""}
                                                                                                    onChange={(e) => {
                                                                                                         setNewSkill({...newSkill, ["name"]: e.target.value});
                                                                                                    }}  
                                                                                                    disabled={loading}
                                                                                                    style={
                                                                                                         loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                                    }                                                                                        
                                                                                               />
                                                                                          </label>

                                                                                          <label htmlFor={`skillFeatures`} 
                                                                                               className=' w-[85%] max-md:w-full font-medium '
                                                                                          >
                                                                                               <input 
                                                                                                    type='text' 
                                                                                                    id={`skillFeatures`}
                                                                                                    placeholder='compétence 1, compétence 2...'
                                                                                                    className=' w-full text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                                    value={newSkill.features || ""}
                                                                                                    onChange={(e) => {
                                                                                                         setNewSkill({...newSkill, ["features"]: e.target.value});
                                                                                                    }} 
                                                                                                    disabled={loading}
                                                                                                    style={
                                                                                                         loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                                    }                                                                                        
                                                                                               />
                                                                                          </label>
                                                                                     </div>      

                                                                                     <div className=' self-end w-full flex flex-row justify-end items-center gap-4 text-[14px] font-semibold '>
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
                                                                                               <Save size={18} strokeWidth={1.5} /> Enregistrer
                                                                                          </button>
                                                                                     </div>  
                                                                                </form>
                                                                           )}

                                                                           {vlt.type === "interest" && (
                                                                                <form
                                                                                     onSubmit={(e)=>{
                                                                                          e.preventDefault();
                                                                                          updateInterest(vlt.id);
                                                                                     }}
                                                                                     className='relative w-full h-full flex flex-col justify-between items-start gap-5 text-[16px] '
                                                                                     style={{scrollbarWidth: "none"}}
                                                                                > 
                                                                                     <label htmlFor="interest" 
                                                                                          className={` w-full flex flex-col justify-start items-start `}
                                                                                     >
                                                                                          <div className=' pl-1 mb-0.5 text-[13px] uppercase '>Centre d'intérêt</div>

                                                                                          <div className={` w-full border-[1.8px] ${newInterest.meta_data?.length > 0? "border-krono-navy-700/80" : "border-krono-navy-700/55"} p-3 rounded-2xl `}>
                                                                                               <div ref={interestListRef} className={` w-full max-h-[11rem] max-md:max-h-[15rem] flex flex-row flex-wrap justify-start items-start gap-2.5 p-1.25 overflow-auto scroll-auto snap-y snap-mandatory `}>
                                                                                                    {newInterest.meta_data && newInterest.meta_data.map((it:string, idx:number) => (
                                                                                                         <div key={`${it}_${idx}`} 
                                                                                                              className=" max-w-[90%] flex flex-row justify-center items-center gap-1.5 text-[12px] font-medium bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-full px-2 py-1 "
                                                                                                         >
                                                                                                              <div className=" max-w-[90%] max-h-18 overflow-auto snap-y snap-x snap-mandatory rounded-2xl " >{it}</div>
                                                                                                              <button 
                                                                                                                   type="button"
                                                                                                                   className=' text-red-400/65 bg-none hover:text-red-400/95 hover:shadow hover:shadow-red-500/75 hover:rotate-90 cursor-pointer button transition-all duration-400 ease '
                                                                                                                   onClick={(e)=>{
                                                                                                                        const newItMD = newInterest.meta_data.filter((cIt:string, i:number) => idx !== i );
                                                                                                                        setNewInterest({...newInterest, ["meta_data"]:newItMD});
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
                                                                                                         className=' w-62 max-md:w-42 text-[15px] font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                                         value={newInterest.currentInterest || ""}
                                                                                                         onChange={(e) => setNewInterest({...newInterest, ["currentInterest"]:e.target.value})} 
                                                                                                         onKeyPress={(e) => {
                                                                                                              if (e.key === "Enter") {
                                                                                                                   e.preventDefault();
                                                                                                                   if (newInterest.currentInterest === "") return;
                                                                                                                   const newItMD = [...newInterest.meta_data, newInterest.currentInterest];
                                                                                                                   setNewInterest({...newInterest, ["currentInterest"]:"", ["meta_data"]:newItMD});

                                                                                                              }
                                                                                                         }}
                                                                                                         disabled={loading}
                                                                                                         style={
                                                                                                              loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                                         }
                                                                                                    />

                                                                                                    <button type='button' className=' bg-cyan-400/25 hover:bg-cyan-400/35 text-amber-400/75 hover:text-amber-400/85 hover:scale-105 p-1 rounded-xs button cursor-pointer '
                                                                                                         onClick={(e) =>{
                                                                                                              e.preventDefault();
                                                                                                              if (newInterest.currentInterest === "") return;
                                                                                                              const newItMD = [...newInterest.meta_data, newInterest.currentInterest];
                                                                                                              setNewInterest({...newInterest, ["currentInterest"]:"", ["meta_data"]:newItMD});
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
                                                                                     
                                                                                     <div className=' self-end w-full flex flex-row justify-end items-center gap-4 text-[14px] font-semibold mt3 '>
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
                                                                                               <Save size={18} strokeWidth={1.5} /> Enregistrer
                                                                                          </button>
                                                                                     </div>  
                                                                                </form> 
                                                                           )}
                                                                           
                                                                           {vlt.type === "language" && (
                                                                                <form
                                                                                     onSubmit={(e)=>{
                                                                                          e.preventDefault();
                                                                                          updateLanguage(vlt.id);
                                                                                     }}
                                                                                     className='relative w-full h-full flex flex-col gap-4 justify-start items-start text-[16px] '
                                                                                     style={{scrollbarWidth: "none"}}
                                                                                > 
                                                                                     <div ref={langListRef} className=' shrink-0 w-full md:h-[10rem] max-md:h-[75%] flex flex-col justify-start items-center gap-4 overflow-y-auto scroll-auto snap-y snap-mandatory '
                                                                                          style={{scrollbarWidth: "none"}}
                                                                                     >
                                                                                          {newLanguage.map((lg:Record<string,any>, idx:number)=>{
                                                                                               // Récupère le nom de la compétence (exclut "id")
                                                                                               const newLanguageName = lg.name || "";
                                                                                               const newLanguageLevel = lg.level || "";   
                                        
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
                                                                                                                   className=' w-full text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                                                   value={newLanguageName}
                                                                                                                   onChange={(e) => {
                                                                                                                        e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                                                                        e.currentTarget.classList.add("border-krono-navy-700/60");

                                                                                                                        const newName = e.target.value;
                                                                                                                        // Renomme la clé et préserve l'id
                                                                                                                        setNewLanguage(prev => (Array.isArray(prev) ? prev : []).map((item:Record<string, string>, i:number) =>
                                                                                                                             i === idx ? {name: newName, level: newLanguageLevel } : {...item }
                                                                                                                        ));
                                                                                                                   }}
                                                                                                                   onKeyPress={(e) => {
                                                                                                                        if (e.key === "Enter") {
                                                                                                                             e.preventDefault();                                                                                                    
                                                                                                                        }
                                                                                                                   }}  
                                                                                                                   onBlur={(e) => {
                                                                                                                        if (!newLanguageName) {
                                                                                                                             toast.error("Veuillez remplir le champs langue!");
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
                                        
                                                                                                         <div className=' w-1/2 max-md:w-full flex flex-row gap-3  '
                                                                                                              onBlur={(e) => {
                                                                                                                   if (!newLanguageLevel) {
                                                                                                                        toast.error("Veuillez choisir un niveau de langue!");
                                                                                                                        const child = e.currentTarget.firstElementChild?.firstElementChild;
                                                                                                                        child?.classList.add("border-krono-red-500/65");
                                                                                                                        child?.classList.remove("border-krono-navy-700/90");
                                                                                                                   }
                                                                                                              }}
                                                                                                              onFocus={(e) => {
                                                                                                                   const child = e.currentTarget.firstElementChild?.firstElementChild;
                                                                                                                   child?.classList.remove("border-krono-red-500/65");
                                                                                                                   child?.classList.add("border-krono-navy-700/90");
                                                                                                              }}
                                                                                                         >
                                                                                                              <Select 
                                                                                                                   values={['Natif', 'Courant (B1)', "Intermédiaire (B2)", 'Avancé (C1)', 'Expert (C2)']}
                                                                                                                   value={newLanguageLevel ? `${newLanguageLevel === "natif" ? "Natif" : newLanguageLevel.includes("B1") ? "Courant (B1)" : newLanguageLevel.includes("B2") ? "Intermédiaire (B2)" : newLanguageLevel.includes("C1") ? "Avancé (C1)" : "Expert (C2)"}` : "Sélectionner un niveau"}
                                                                                                                   onSelect={(selected)=>{
                                                                                                                        const newLevel = selected === "Natif" ? "natif" : selected.includes("B1") ? "B1" : selected.includes("B2") ? "B2" : selected.includes("C1") ? "C1" : "C2";
                                                                                                                        setNewLanguage(prev => (Array.isArray(prev) ? prev : []).map((item:Record<string, string>, i:number) =>
                                                                                                                             i === idx ? {name: newLanguageName, level: newLevel } : {...item }
                                                                                                                        ));
                                                                                                                   }}
                                                                                                                   dropdownClassName={"w-[18rem]max-md: w-full flex flex-row justify-center items-center "}
                                                                                                                   triggerClassName={" w-full flex flex-row justify-between items-center gap-2 text-[14px] bg-krono-navy-700/30 border-[1.5px] border-krono-navy-700/90 p-1.5 rounded-lg cursor-pointer transition duration-300 ease"}
                                                                                                                   ulClassName={"slide-bottom h-[9rem] top-full w-full flex flex-col gap-1 bg-krono-navy-700/62 rounded-lg shadow-black/35 shadow-[0_5px_12px_-1px] shadowlg p-1 overflow-y-auto scroll-auto scrollbar-thin scrollbar-thumb-krono-gray-500/50 scrollbar-track-krono-navy-700/50 "}
                                                                                                                   liClassName={" w-full justify-between bg-krono-navy-800/30 p-1.5 text-[12px] border-[1.8px] border-transparent hover:border-krono-gray-200/30 rounded-lg transition duration-300 esae "}
                                                                                                                   liSelectedClassName={" w-full justify-between bg-krono-navy-800/50 p-1.5 text-[13px] rounded-lg transition duration-300 esae "}
                                                                                                              />
                                        
                                                                                                              <button 
                                                                                                                   type='button'
                                                                                                                   className='bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-gray-200/90 text-red-400/60 font-semibold p-2 rounded-lg cursor-pointer button ' 
                                                                                                                   onClick={(e)=>{
                                                                                                                        setNewLanguage(prev => Array.isArray(prev) ? [...prev.filter((_:Record<string, any>, i:number) => i !== idx)] : [])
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
                                                                                     
                                                                                     <div className=' mtauto w-full flex flex-row justify-end items-center gap-4 text-[14px] font-semibold mt3 '>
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
                                                                                               <Save size={18} strokeWidth={1.5} /> Enregistrer
                                                                                          </button>
                                                                                     </div>  
                                                                                </form> 
                                                                           )}
                                                                      </div>
                                                                 </Modal>
                                                            )
                                                       }
                                                       
                                                       {vlt?.type === "project" 
                                                            ? (
                                                                 <Project 
                                                                      isCreate={false}
                                                                      isUpdate={false}
                                                                      isDelete={true}
                                                                      project={vlt}
                                                                      projectAssets={projectAssets}
                                                                      getProjects={getProjects}
                                                                      getProjectAssets={getProjectAssets}
                                                                 />                                                                 
                                                            )
                                                            :(
                                                                 <Modal 
                                                                      buttonClassName=""
                                                                      buttonContent={
                                                                           <button className=' rounded-lg p-1.5 text-red-400/80 bg-red-400/30 hover:bg-red-400/45 border-[1.3px] border-transparent hover:border-red-400/45 button cursor-pointer '>
                                                                                <Trash size={18} strokeWidth={1.5} />
                                                                           </button>
                                                                      }
                                                                      isOpen={openDeleteModals[vlt.id] ?? false} // si openDeleteModals[proj.id] est undefined, on considère que le modal est fermé
                                                                      setIsOpen={(isOpen) => {
                                                                           setOpenDeleteModals(prev=>({...openDeleteModals,[vlt.id]:isOpen}));
                                                                      }}
                                                                 >
                                                                      <div className=' w-[40vw] h[75vh] max-md:w-[70vw] max-md:h[60vh] flex flex-col justify-start items-center gap-4 p-4 bg-amber-400/8 bgkrono-950/6 backdrop-blur-sm text-gray-50/90 textkrono-10 border-[1.3px] borderkrono-700/90 border-amber-500/75 rounded-2xl overflow-auto snap-y snap-mandatory'
                                                                           style={{scrollbarWidth: "none"}}
                                                                      >
                                                                           <div className=' text-[18px] text-center '>
                                                                                Etes vous sûr de vouloir supprimer cette ressource<br />
                                                                                {/* <span className=' text-amber-400/75 ' > {vlt?.title} </span>?<br /> */}
                                                                                Elle sera supprimer tous les espaces qui lui sont liés
                                                                                Cette action est irréversible.
                                                                           </div>

                                                                           <div className=' w-full flex flex-row justify-center items-center gap-6 ' >
                                                                                <button type='button' className='bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-gray-200/90 text-red-400/60 font-semibold p-2 rounded-xl cursor-pointer button '
                                                                                     onClick={()=>{
                                                                                          vlt.type === "xp"
                                                                                               ? deleteXP(vlt.id)
                                                                                               : vlt.type === "education" 
                                                                                                    ? deleteEducation(vlt.id)
                                                                                                    : vlt.type === "skill"
                                                                                                         ? deleteSkill(vlt.id)
                                                                                                         : vlt.type === "award"
                                                                                                              ? deleteAward(vlt.id)
                                                                                                              : vlt.type === "interest"
                                                                                                                   ? deleteInterest(vlt.id)
                                                                                                                   : deleteLanguage(vlt.id); 
                                                                                     }}
                                                                                >Oui, supprimer</button>

                                                                                <button type='button' className='bg-amber-500/15 hover:bg-amber-500/25 border-[1.3px] border-transparent hover:border-amber-500/75 text-amber-400/75 hover:text-amber-400/95 font-semibold py-2 px-4 rounded-xl cursor-pointer button '
                                                                                     onClick={(e)=>{
                                                                                          handleClose()
                                                                                     }}
                                                                                >Non, annuler</button>
                                                                           </div>
                                                                      </div>                            
                                                                 </Modal> 
                                                            )
                                                       }
                                                  </div>

                                                  <div className={` absolute bottom-4 -left-1 w-15 h-15 rounded-full blur-[13px] opacity0 bg-radial from-gray-200/20 to-transparent z-0 `} />
                                                  <div className={` absolute -bottom-5 -right-4 w-30 h-30 group-hover:w-6 group-hover:h-6 rounded-full blur-[15px] opacity0 transition-all duration-300 transform bg-radial from-cyan-400/20 to-transparent z-0 `} />
                                                  <div className={` absolute -top-15 -right-15 w-30 h-30 group-hover:w-60 group-hover:h-60 rounded-full blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-300 transform bg-radial from-slate-700/65 -krono-emerald-500/15 to-transparent z-0 `} />
                                             </div>
                                        )
                                        
                                   })                                        

                                   :    <div className=" w-full col-span-3 flex flex-col justify-center items-center gap-3 text-[16px] mt-5 " >
                                             <span className=" text-3xl font-extralight ">¯\_(ツ)_/¯</span>
                                             <span>Rien pour l'instant!</span>
                                        </div>
                              )
                              :<Loader className={`${loading ? "animate-spin" : "hidden"} flex justify-center items-center max-[1152px]:min-[580px]:col-span-2 max-[580px]:col-span-1 col-span-3 w-8 h-8 text-cyan-400/80 `} />
                         }  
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
                                                  <div className={`p-2 rounded-lg bg-krono-emerald-500/50 text-krono-emerald-500/75 `} 
                                                       onClick={()=>{
                                                            // setOpenModals(prev=>({...prev, ["project"]:true}));
                                                       }}
                                                  >
                                                       <FolderOpen size={20} strokeWidth={2} />
                                                  </div>
                                             }
                                        />
                                   ), onClick:()=>{}},

                                   {name:"Expérience", content:(
                                        <Modal 
                                             buttonClassName=''
                                             buttonContent ={
                                                  <button 
                                                       type='button'
                                                       className={`p-2 rounded-lg bg-slate-400/50 text-slate-400/75 cursor-pointer hover:scale-105 transition-all duration-200 ease `} 
                                                       onClick={()=>{
                                                            
                                                       }}
                                                  >
                                                       <Briefcase size={20} strokeWidth={2} />
                                                  </button>                                                  
                                             }
                                             modalBackgroundActions={handleClose}
                                             isOpen={openModals["xp"] || false}
                                             setIsOpen={(isOpen) => {
                                                  setOpenModals(prev => ({...prev, ["xp"]: isOpen}));
                                             }}
                                        >
                                             <div className=' w-[65vw] h-[75vh] max-md:w-[90vw] max-md:h-[70vh] flex flex-col justify-start items-center gap-3 p-4 bg-krono-navy-1000/10 backdrop-blur-sm text-krono-gray-200 border-[1.5px] border-krono-navy-700/90 rounded-2xl overflow-autosnap-y snap-mandatory'
                                                  style={{scrollbarWidth: "none"}}
                                             >
                                                  <div className=' text-center text-[16px] textamber-500/90 w-full fontmedium '>C'est parti ⚡ Ajouter une nouvelle expérience</div>

                                                  <form
                                                       onSubmit={(e)=>{
                                                            e.preventDefault();
                                                            
                                                            const createXPs = async (xp: Record<string, any>) => {
                                                                 const createLoad = toast.loading("Enregistrement de l'expérience...");
                                                                 setLoading(true);

                                                                 try {
                                                                      const xp_data:ExperienceData = {
                                                                           title: xp.title,
                                                                           company: xp.company,
                                                                           location: xp.location,
                                                                           start_date: xp.start_date,
                                                                           end_date: xp.end_date,
                                                                           description: xp.description,
                                                                           is_current: xp.is_current,
                                                                      };
                                                                      const resp = await createExperienceById(xp_data);
                                                                      toast.update(createLoad, { 
                                                                           render: "Expérience ajouter", 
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
                                                                      setLoading(false);
                                                                      getXPs();
                                                                      handleClose();
                                                                 }
                                                            };
                                                            createXPs(newXP);
                                                       }}
                                                       className='relative w-full h-full grid md:grid-cols-2 max-md:grid-cols-1 gap-6 text-[16px] overflow-y-auto scroll-auto snap-y snap-mandatory '
                                                       style={{scrollbarWidth: "none"}}
                                                  >    
                                                       <label htmlFor='company' className=' col-span-1 flex flex-col '>
                                                            <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-wider'>Structure/Entreprise</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                            <input 
                                                                 type='text' 
                                                                 id='company'
                                                                 placeholder='StarkCorp'
                                                                 className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                 required
                                                                 value={newXP["company"] || ""}
                                                                 onChange={(e) => {
                                                                      const instNewXP = {...newXP};
                                                                      const newTitle = e.target.value;
                                                                      instNewXP.company= newTitle ;
                                                                      setNewXP(instNewXP);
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
                                                                 className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                 required
                                                                 value={newXP["title"] || ""}
                                                                 onChange={(e) => {
                                                                      const instNewXP = {...newXP};
                                                                      const newTitle = e.target.value;
                                                                      instNewXP.title= newTitle ;
                                                                      setNewXP(instNewXP);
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
                                                                 className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                 required
                                                                 value={newXP["location"] || ""}
                                                                 onChange={(e) => {
                                                                      const instNewXP = {...newXP};
                                                                      const newTitle = e.target.value;
                                                                      instNewXP.location= newTitle ;
                                                                      setNewXP(instNewXP);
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
                                                                                     {newXP["start_date"] ? fmtMonth(newXP["start_date"]) : "-------- ----"}
                                                                                </div>
                                                                                <ArrowRight size={22} strokeWidth={2} />
                                                                                <div>
                                                                                     {newXP["end_date"] !== null ? fmtMonth(newXP["end_date"]) : newXP["is_current"] ? "En cours" : "-------- ----"}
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
                                                                                {"from": newXP["start_date"], "to": newXP["start_date"]}
                                                                           } 
                                                                           onChange={(newRange, isOngoing) => {
                                                                                let instNewXP = {...newXP};
                                                                                instNewXP= {...instNewXP, ["start_date"]:newRange.from, ["end_date"]: newRange.to, ["is_current"]:isOngoing };
                                                                                setNewXP(instNewXP);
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
                                                                 className=' font-medium w-full text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                 // rows={4} 
                                                                 required
                                                                 value={newXP["description"] || ""}
                                                                 onChange={(e) => {
                                                                      const instNewXP = {...newXP};
                                                                      const newTitle = e.target.value;
                                                                      instNewXP.description= newTitle ;
                                                                      setNewXP(instNewXP);
                                                                 }}
                                                            />
                                                       </label>                                                                                                 
                                        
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
                                                                 <Save size={18} strokeWidth={1.5} /> Enregistrer
                                                            </button>
                                                       </div>  
                                                  </form>
                                             </div>
                                        </Modal>
                                   ), onClick:()=>{ setOpenModals(prev=>({...prev, ["xp"]:true})) }},
                                   
                                   {name:"Formation", content:(
                                        <Modal 
                                             buttonClassName=''
                                             buttonContent ={
                                                  <button 
                                                       type='button'
                                                       className={`p-2 rounded-lg bg-krono-violet-500/40 textcyan-400/7 cursor-pointer hover:scale-105 transition-all duration-200 ease `} 
                                                       onClick={()=>{                                                            
                                                       }}
                                                  >
                                                       <GraduationCap size={20} strokeWidth={2} />
                                                  </button>                                                  
                                             }
                                             modalBackgroundActions={handleClose}
                                             isOpen={openModals["education"] || false}
                                             setIsOpen={(isOpen) => {
                                                  setOpenModals(prev => ({...prev, ["education"]: isOpen}));
                                             }}
                                        >
                                             <div className=' w-[65vw] h-[75vh] max-md:w-[90vw] max-md:h-[70vh] flex flex-col justify-start items-center gap-3 p-4 bg-krono-navy-1000/10 backdrop-blur-sm text-krono-gray-200 border-[1.5px] border-krono-navy-700/90 rounded-2xl overflow-autosnap-y snap-mandatory'
                                                  style={{scrollbarWidth: "none"}}
                                             >
                                                  <div className=' text-center text-[16px] textamber-500/90 w-full fontmedium '>C'est parti ⚡Ajouter une nouvelle formation</div>

                                                  <form
                                                       onSubmit={(e)=>{
                                                            e.preventDefault();

                                                            const createEducation = async (ed: Record<string, any>) => {
                                                                 const createLoad = toast.loading("Enregistrement de la formation...");
                                                                 setLoading(true);
                                                                 
                                                                 try {
                                                                      const ed_data:EducationData = {
                                                                           is_certification: ed.is_certification,
                                                                           school: ed.school,
                                                                           degree: ed.degree,
                                                                           college: ed.college,
                                                                           location: ed.location,
                                                                           obtaining_year: ed.obtaining_year,
                                                                           is_current: ed.is_current,
                                                                      };
                                                                      const repEd = await createEducationById(ed_data);
                                                                      
                                                                      toast.update(createLoad, { 
                                                                           render: "Formation ajoutée", 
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
                                                                      setLoading(false);
                                                                      getEducations();
                                                                      handleClose();
                                                                 }                                        
                                                            };  
                                                            createEducation(newEducation);
                                                       }}
                                                       className='relative w-full h-full justify-start items-start grid md:grid-cols-2 max-md:grid-cols-1 gap-5 pt-3 text-[16px] '
                                                       style={{scrollbarWidth: "none"}}
                                                  > 
                                                       <div className=' md:col-span-2 flex flex-row justify-center items-center gap-4 ' >
                                                            <div className={` flex gap-2 pl-1 mb-0.5 text-[13px] uppercase ${newEducation["is_certification"] ? "opacity-100" : "opacity-45"}`}><FileBadge size={16} strokeWidth={1.5} className='text-cyan-400/85' /> Certification</div>
                                                            <Toggle
                                                                 checked={newEducation["is_certification"] || false}
                                                                 onChange={(checked) => {
                                                                      setNewEducation({...newEducation, ["is_certification"]: checked });
                                                                 }}
                                                                 disabled={loading}
                                                            />
                                                       </div>

                                                       <label htmlFor='school' 
                                                            className=' col-span-1 flex flex-col '>
                                                            <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-wider'>{!newEducation["is_certification"] ? "école/fac" : "Institution"}</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                            <input 
                                                                 type='text' 
                                                                 id='school'
                                                                 placeholder='42'
                                                                 className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                 required
                                                                 value={newEducation["school"] || ""}
                                                                 onChange={(e) => {
                                                                      setNewEducation({...newEducation, ["school"]: e.target.value });
                                                                 }} 
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            />
                                                       </label>
                                                            
                                                       <label htmlFor='degree' 
                                                            className=' col-span-1 flex flex-col '>
                                                            <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-widest'>{!newEducation["is_certification"] ? "Diplôme" : "Certification"}</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                            <input 
                                                                 type='text' 
                                                                 id='degree'
                                                                 placeholder={`${!newEducation["is_certification"] ? 'Licence' : "AWS"}`}
                                                                 className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                 required
                                                                 value={newEducation["degree"] || ""}
                                                                 onChange={(e) => {
                                                                      setNewEducation({...newEducation, ["degree"]: e.target.value });
                                                                 }} 
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            />
                                                       </label> 

                                                       {!newEducation["is_certification"] && (
                                                            <label htmlFor='college' 
                                                                 className=' flex flex-col '>
                                                                 <div className=' flex pl-1 mb-0.75 text-[13px] uppercase '>Université</div>
                                                                 <input 
                                                                      type='text' 
                                                                      id='college'
                                                                      placeholder='Univ'
                                                                      className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                      value={newEducation["college"] || ""}
                                                                      onChange={(e) => {
                                                                           setNewEducation({...newEducation, ["college"]: e.target.value});
                                                                      }} 
                                                                      style={
                                                                           loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                      }
                                                                 />
                                                            </label> 
                                                       )}  
                                                                                                                                                 
                                                       <label htmlFor='obtaining_year' 
                                                            className=' flex flex-col '
                                                       >
                                                            <div className=' flex justify-start items-start gap-4 pl-1 mb-0.5 text-[13px] uppercase '>
                                                                 <span className=' tracking-widest'>Année d'obtention</span><p className=' text-red-400 font-bold'>&nbsp; *</p>
                                                                 <Checkbox
                                                                      check={newEducation["is_current"] || false}
                                                                      onCheck={(check)=>{
                                                                           setNewEducation(prev => ({...prev, ["is_current"]: check}));
                                                                      }}
                                                                      checkedClassName=' text-krono-blue-500/90 bg-krono-blue-500/25 backdrop-blur-[2px] border-krono-blue-500/60 '
                                                                      unCheckClassName=' bg-krono-navy-800/55 backdrop-blur-[2px] border-r-krono-gray-500/30 '
                                                                 />
                                                            </div>
                                                            
                                                            <Select 
                                                                 // une liste des 50 dernières années en passant par la courante pour les 50 prochaines
                                                                 values={Array.from({length: 101}, (_, i) => (new Date().getFullYear() - 50 + i).toString())}
                                                                 value={(newEducation["obtaining_year"] || new Date()).getFullYear().toString()}
                                                                 onSelect={(selected)=>{
                                                                      setNewEducation(prev => ({...prev, ["obtaining_year"]: new Date(`${selected}-01-01`)}) );
                                                                 }}
                                                                 dropdownClassName={"w-full flex flex-row justify-center items-center "}
                                                                 triggerClassName={" w-full flex flex-row justify-between items-center gap-2 text-[14px] bg-krono-navy-700/30 border-[1.5px] border-krono-navy-700/90 p-1.5 rounded-lg cursor-pointer transition duration-300 ease"}
                                                                 ulClassName={"slide-top h-[8rem] bottom-full w-full flex flex-col justify-start items-start gap-1 bg-krono-navy-700/95 rounded-lg shadow-black/35 shadow-[0_5px_12px_-1px] shadowlg p-1 overflow-y-auto scroll-auto scrollbar-thin scrollbar-thumb-krono-gray-500/50 scrollbar-track-krono-navy-700/50 "}
                                                                 liClassName={" w-full justify-between bg-krono-navy-800/30 p-1.5 text-[13px] border-[1.8px] border-transparent hover:border-krono-gray-200/30 rounded-lg transition duration-300 esae "}
                                                                 liSelectedClassName={" w-full justify-between bg-krono-navy-800/50 p-1.5 text-[14px] rounded-lg transition duration-300 esae "}
                                                            />
                                                       </label>
                                                       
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
                                                                 <Save size={18} strokeWidth={1.5} /> Enregistrer
                                                            </button>
                                                       </div>  
                                                  </form>
                                             </div>
                                        </Modal>
                                   ), onClick:()=>{ setOpenModals(prev=>({...prev, ["education"]:true})) }},
                                   
                                   {name:"Distinction", content:(
                                        <Modal 
                                             buttonClassName=''
                                             buttonContent ={
                                                  <button 
                                                       type='button'
                                                       className={`p-2 rounded-lg bg-amber-400/30 text-amber-400/75 cursor-pointer hover:scale-105 transition-all duration-200 ease 
                                                       `} 
                                                       onClick={()=>{
                                                            
                                                       }}
                                                  >
                                                       <Award size={20} strokeWidth={2} />
                                                  </button>                                                  
                                             }
                                             modalBackgroundActions={handleClose}
                                             isOpen={openModals["award"] || false}
                                             setIsOpen={(isOpen) => {
                                                  setOpenModals(prev => ({...prev, ["award"]: isOpen}));
                                             }}
                                        >
                                             <div className=' w-[65vw] h-[75vh] max-md:w-[90vw] max-md:h-[70vh] flex flex-col justify-start items-center gap-3 p-4 bg-krono-navy-1000/10 backdrop-blur-sm text-krono-gray-200 border-[1.5px] border-krono-navy-700/90 rounded-2xl overflow-autosnap-y snap-mandatory'
                                                  style={{scrollbarWidth: "none"}}
                                             >
                                                  <div className=' text-center text-[16px] textamber-500/90 w-full fontmedium '>C'est parti ⚡Ajouter une nouvelle distinction</div>

                                                  <form
                                                       onSubmit={(e)=>{
                                                            e.preventDefault();
                                                            
                                                            const createAward = async (aw: Record<string, any>) => {
                                                                 const createLoad = toast.loading("Enregistrement de la distinction...");
                                                                 setLoading(true);

                                                                 try {
                                                                      const aw_data:AwardData = {
                                                                           title: aw.title,
                                                                           issuer: aw.issuer,
                                                                           obtaining_date: aw.obtaining_date,
                                                                           description: aw.description,
                                                                           url: aw.url,
                                                                      };
                                                                      const repAws = await createAwardById(aw_data);
                                                                      toast.update(createLoad, { 
                                                                           render: "Distinction ajouter", 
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
                                                                      setLoading(false);
                                                                      getAwards();
                                                                      handleClose();
                                                                 }   
                                                                 
                                                            };
                                                            createAward(newAward);
                                                       }}
                                                       className='relative w-full h-full justify-start items-start grid md:grid-cols-2 max-md:grid-cols-1 gap-5 text-[16px] '
                                                       style={{scrollbarWidth: "none"}}
                                                  > 
                                                       <label htmlFor='title' 
                                                            className=' col-span-1 flex flex-col '
                                                       >
                                                            <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-wider'>Titre</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                            <input 
                                                                 type='text' 
                                                                 id='title'
                                                                 placeholder="Tableau d'honneur"
                                                                 className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                 required
                                                                 value={newAward.title || ""}
                                                                 onChange={(e) => {
                                                                      setNewAward({...newAward, ["title"]: e.target.value });
                                                                      e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                      e.currentTarget.classList.add("border-krono-navy-700/60");
                                                                 }} 
                                                                 onBlur={(e) => {
                                                                      if (!newAward.title) {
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
                                                            className=' col-span-1 flex flex-col '
                                                       >
                                                            <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '>Description</div>
                                                            <input 
                                                                 type='text' 
                                                                 id='description'
                                                                 placeholder='Description'
                                                                 className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                 value={newAward.description || ""}
                                                                 onChange={(e) => {
                                                                      setNewAward({...newAward, ["description"]: e.target.value });
                                                                 }} 
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            />
                                                       </label> 
                                                            
                                                       <label htmlFor='issuer' 
                                                            className=' flex flex-col '
                                                       >
                                                            <div className=' flex pl-1 mb-0.75 text-[13px] uppercase tracking-widest '>Entité octroyante <span className=' text-red-400/65 font-bold ' >&nbsp;*</span></div>
                                                            <input 
                                                                 type='issuer' 
                                                                 id='college'
                                                                 placeholder='Universié X'
                                                                 className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                                 required
                                                                 value={newAward.issuer || ""}
                                                                 onChange={(e) => {
                                                                      setNewAward({...newAward, ["issuer"]: e.target.value });
                                                                      e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                      e.currentTarget.classList.add("border-krono-navy-700/60");
                                                                 }} 
                                                                 onBlur={(e) => {
                                                                      if (!newAward.issuer) {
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
                                                            className=' flex flex-col '
                                                       >
                                                            <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '><span className=' tracking-widest'>Année d'obtention</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                            
                                                            <Select 
                                                                 // une liste des 50 dernières années en passant par la courante pour les 50 prochaines
                                                                 values={Array.from({length: 101}, (_, i) => (new Date().getFullYear() - 50 + i).toString())}
                                                                 value={(newAward.obtaining_date || new Date()).getFullYear().toString()}
                                                                 onSelect={(selected)=>{
                                                                      setNewAward(prev => ({...prev, ["obtaining_date"]: new Date(`${selected}-01-01`)}) );
                                                                 }}
                                                                 dropdownClassName={"w-full flex flex-row justify-center items-center "}
                                                                 triggerClassName={" w-full flex flex-row justify-between items-center gap-2 text-[14px] bg-krono-navy-700/30 border-[1.5px] border-krono-navy-700/90 p-1.5 rounded-lg cursor-pointer transition duration-300 ease"}
                                                                 ulClassName={"slide-top h-[8rem] bottom-full w-full flex flex-col justify-start items-start gap-1 bg-krono-navy-700/95 rounded-lg shadow-black/35 shadow-[0_5px_12px_-1px] shadowlg p-1 overflow-y-auto scroll-auto scrollbar-thin scrollbar-thumb-krono-gray-500/50 scrollbar-track-krono-navy-700/50 "}
                                                                 liClassName={" w-full justify-between bg-krono-navy-800/30 p-1.5 text-[13px] border-[1.8px] border-transparent hover:border-krono-gray-200/30 rounded-lg transition duration-300 esae "}
                                                                 liSelectedClassName={" w-full justify-between bg-krono-navy-800/50 p-1.5 text-[14px] rounded-lg transition duration-300 esae "}
                                                            />
                                                       </label>  
                                                       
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
                                                                 <Save size={18} strokeWidth={1.5} /> Enregistrer
                                                            </button>
                                                       </div>  
                                                  </form> 
                                             </div>
                                        </Modal>
                                   ), onClick:()=>{ setOpenModals(prev=>({...prev, ["award"]:true})) }},
                                   
                                   {name:"Compétence", content:(
                                        <Modal 
                                             buttonClassName=''
                                             buttonContent ={
                                                  <button 
                                                       type='button'
                                                       className={`p-2 rounded-lg bg-lime-400/30 text-lime-400/75 cursor-pointer hover:scale-105 transition-all duration-200 ease `} 
                                                       onClick={()=>{
                                                            
                                                       }}
                                                  >
                                                       <Wrench size={20} strokeWidth={2} />
                                                  </button>                                                  
                                             }
                                             modalBackgroundActions={handleClose}
                                             isOpen={openModals["skill"] || false}
                                             setIsOpen={(isOpen) => {
                                                  setOpenModals(prev => ({...prev, ["skill"]: isOpen}));
                                             }}
                                        >
                                             <div className=' w-[65vw] h-[75vh] max-md:w-[90vw] max-md:h-[70vh] flex flex-col justify-start items-center gap-3 p-4 bg-krono-navy-1000/10 backdrop-blur-sm text-krono-gray-200 border-[1.5px] border-krono-navy-700/90 rounded-2xl overflow-autosnap-y snap-mandatory'
                                                  style={{scrollbarWidth: "none"}}
                                             >
                                                  <div className=' text-center text-[16px] textamber-500/90 w-full fontmedium '>C'est parti ⚡Ajouter une nouvelle compétence</div>

                                                  <form
                                                       onSubmit={(e)=>{
                                                            e.preventDefault();
                                                            
                                                            const createSkill = async (skill: Record<string, any>) => {
                                                                 const createLoad = toast.loading("Enregistrement de la compétence...");
                                                                 setLoading(true);
                                                                 
                                                                 try {
                                                                      const repSkill = await createSkillById(skill.type, skill.name, skill.level, skill.features, undefined);
                                                                      
                                                                      toast.update(createLoad, { 
                                                                           render: "Compétence ajoutée", 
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
                                                                      setLoading(false);
                                                                      handleClose();
                                                                      getSkills();
                                                                 }
                                                            };
                                                            createSkill(newSkill);
                                                       }}
                                                       className='relative w-full h-full flex flex-col justify-between items-center gap-3 text-[16px] '
                                                       style={{scrollbarWidth: "none"}}
                                                  > 
                                                       <div className="w-full flex flex-col justify-start items-center gap-5" >                                                                                     
                                                            <label htmlFor={`skillType`} 
                                                                 className=' flex justify-start items-center gap-2 font-medium '
                                                            >
                                                                 <div className=' flex justify-start items-center gap-2' >
                                                                      Technique
                                                                      <div className={` isolate relative w-6 h-6 cursor-pointer active:scale-110 transition-all duration-200 ease-cubic-bezier `}
                                                                           onClick={()=>{
                                                                                setNewSkill(prev => ({...prev, type: "hard"}));
                                                                           }}
                                                                      >
                                                                           <span className={` absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full transition-all duration-300 ease z-0 ${newSkill.type === "hard" ? "bg-krono-emerald-500/80" : "bg-krono-gray-500/80" }`} />
                                                                           <span className={` absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-4.5 h-4.5 rounded-full transition-all duration-300 ease group-active:animate-ping z-10 ${newSkill.type === "hard" ? "bg-krono-emerald-500/80" : "bg-krono-gray-500/85" }`} />
                                                                      </div>
                                                                 </div>

                                                                 <div className=' flex justify-start items-center gap-2' >
                                                                      Qualité
                                                                      <div className={` isolate relative w-6 h-6 cursor-pointer active:scale-110 transition-all duration-200 ease-cubic-bezier `}
                                                                           onClick={()=>{
                                                                                setNewSkill(prev => ({...prev, type: "soft"}));
                                                                           }}
                                                                      >
                                                                           <span className={` absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full transition-all duration-300 ease z-0 ${newSkill.type === "soft" ? "bg-krono-emerald-500/80" : "bg-krono-gray-500/80" }`} />
                                                                           <span className={` absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-4.5 h-4.5 rounded-full transition-all duration-300 ease group-active:animate-ping z-10 ${newSkill.type === "soft" ? "bg-krono-emerald-500/80" : "bg-krono-gray-500/85" }`} />
                                                                      </div>
                                                                 </div>
                                                            </label>
                                                            
                                                            <label htmlFor={`skillName`} 
                                                                 className=' flex gap-2 items-center justify-start w-[90%] font-medium '
                                                            >
                                                                 <input 
                                                                      type='text' 
                                                                      id={`skillName`}
                                                                      placeholder='Domaine...'
                                                                      className=' w-full text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                      value={newSkill.name || ""}
                                                                      onChange={(e) => {
                                                                           setNewSkill({...newSkill, ["name"]: e.target.value});
                                                                      }}  
                                                                      disabled={loading || newSkill.type === "soft"}
                                                                      style={
                                                                           loading || newSkill.type === "soft" ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                      }                                                                                        
                                                                 />
                                                            </label>

                                                            <label htmlFor={`skillFeatures`} 
                                                                 className=' w-full font-medium '
                                                            >
                                                                 <input 
                                                                      type='text' 
                                                                      id={`skillFeatures`}
                                                                      placeholder='compétence 1, compétence 2...'
                                                                      className=' w-full text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                      value={newSkill.features || ""}
                                                                      onChange={(e) => {
                                                                           setNewSkill({...newSkill, ["features"]: e.target.value});
                                                                      }} 
                                                                      disabled={loading}
                                                                      style={
                                                                           loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                      }                                                                                        
                                                                 />
                                                            </label>
                                                       </div>      

                                                       <div className=' self-end w-full flex flex-row justify-end items-center gap-4 text-[14px] font-semibold '>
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
                                                                 <Save size={18} strokeWidth={1.5} /> Enregistrer
                                                            </button>
                                                       </div>  
                                                  </form>
                                             </div>
                                        </Modal>
                                   ), onClick:()=>{ setOpenModals(prev=>({...prev, ["skill"]:true})) }},
                                   
                                   {name:"Intérêt", content:(
                                        <Modal 
                                             buttonClassName=''
                                             buttonContent ={
                                                  <button 
                                                       type='button'
                                                       className={`p-2 rounded-lg bg-krono-red-500/50 cursor-pointer hover:scale-105 transition-all duration-200 ease `} 
                                                       onClick={()=>{
                                                            
                                                       }}
                                                  >
                                                       <Heart size={20} strokeWidth={2} className=' ' />
                                                  </button>                                                  
                                             }
                                             modalBackgroundActions={handleClose}
                                             isOpen={openModals["interest"] || false}
                                             setIsOpen={(isOpen) => {
                                                  setOpenModals(prev => ({...prev, ["interest"]: isOpen}));
                                             }}
                                        >
                                             <div className=' w-[65vw] h-[75vh] max-md:w-[90vw] max-md:h-[70vh] flex flex-col justify-start items-center gap-3 p-4 bg-krono-navy-1000/10 backdrop-blur-sm text-krono-gray-200 border-[1.5px] border-krono-navy-700/90 rounded-2xl overflow-autosnap-y snap-mandatory'
                                                  style={{scrollbarWidth: "none"}}
                                             >
                                                  <div className=' text-center text-[16px] textamber-500/90 w-full fontmedium '>C'est parti ⚡Ajouter de nouveaux centres d'intérêt</div>

                                                  <form
                                                       onSubmit={(e)=>{
                                                            e.preventDefault();
                                                            
                                                            const createInterest = async (interest: Record<string, any>) => {
                                                                 const createLoad = toast.loading("Enregistrement du centre d'intérêt...");
                                                                 setLoading(true);

                                                                 try {   
                                                                      const it_data:InterestData = {
                                                                           meta_data:interest.meta_data
                                                                      };
                                                                      const repIts = await createInterestById(it_data);
                                                                      toast.update(createLoad, { 
                                                                           render: "Centre d'intérêt ajouté", 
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
                                                                      setLoading(false);
                                                                      handleClose();
                                                                      getInterests();
                                                                 }
                                                            };
                                                            createInterest(newInterest);
                                                       }}
                                                       className='relative w-full h-full flex flex-col justify-between items-start gap-5 text-[16px] '
                                                       style={{scrollbarWidth: "none"}}
                                                  > 
                                                       <label htmlFor="interest" 
                                                            className={` w-full flex flex-col justify-start items-start `}
                                                       >
                                                            <div className=' pl-1 mb-0.5 text-[13px] uppercase '>Centre d'intérêt</div>

                                                            <div className={` w-full border-[1.8px] ${newInterest.meta_data?.length > 0? "border-krono-navy-700/80" : "border-krono-navy-700/55"} p-3 rounded-2xl `}>
                                                                 <div ref={interestListRef} className={` w-full max-h-[11rem] max-md:max-h-[15rem] flex flex-row flex-wrap justify-start items-start gap-2.5 p-1.25 overflow-auto scroll-auto snap-y snap-mandatory `}>
                                                                      {newInterest.meta_data && newInterest.meta_data.map((it:string, idx:number) => (
                                                                           <div key={`${it}_${idx}`} 
                                                                                className=" max-w-[90%] flex flex-row justify-center items-center gap-1.5 text-[12px] font-medium bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-full px-2 py-1 "
                                                                           >
                                                                                <div className=" max-w-[90%] max-h-18 overflow-auto snap-y snap-x snap-mandatory rounded-2xl " >{it}</div>
                                                                                <button 
                                                                                     type="button"
                                                                                     className=' text-red-400/65 bg-none hover:text-red-400/95 hover:shadow hover:shadow-red-500/75 hover:rotate-90 cursor-pointer button transition-all duration-400 ease '
                                                                                     onClick={(e)=>{
                                                                                          const newItMD = newInterest.meta_data.filter((cIt:string, i:number) => idx !== i );
                                                                                          setNewInterest({...newInterest, ["meta_data"]:newItMD});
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
                                                                           className=' w-62 max-md:w-42 text-[15px] font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                           value={newInterest.currentInterest || ""}
                                                                           onChange={(e) => setNewInterest({...newInterest, ["currentInterest"]:e.target.value})} 
                                                                           onKeyPress={(e) => {
                                                                                if (e.key === "Enter") {
                                                                                     e.preventDefault();
                                                                                     if (newInterest.currentInterest === "") return;
                                                                                     const newItMD = [...(newInterest.meta_data || []), newInterest.currentInterest];
                                                                                     setNewInterest({...newInterest, ["currentInterest"]:"", ["meta_data"]:newItMD});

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
                                                                                if (newInterest.currentInterest === "") return;
                                                                                const newItMD = [...(newInterest.meta_data || []), newInterest.currentInterest];
                                                                                setNewInterest({...newInterest, ["currentInterest"]:"", ["meta_data"]:newItMD});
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
                                                       
                                                       <div className=' self-end w-full flex flex-row justify-end items-center gap-4 text-[14px] font-semibold mt3 '>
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
                                                                 <Save size={18} strokeWidth={1.5} /> Enregistrer
                                                            </button>
                                                       </div>  
                                                  </form> 
                                             </div>
                                        </Modal>
                                   ), onClick:()=>{ setOpenModals(prev=>({...prev, ["interest"]:true})) }},
                                   
                                   {name:"Langue", content:(
                                        <Modal 
                                             buttonClassName=''
                                             buttonContent ={
                                                  <button 
                                                       type='button'
                                                       className={`p-2 rounded-lg bg-krono-red-900/50 text-amber-400/55 cursor-pointer hover:scale-105 transition-all duration-200 ease `} 
                                                       onClick={()=>{
                                                            setNewLanguage([]);
                                                       }}
                                                  >
                                                       <Speech size={20} strokeWidth={2} />
                                                  </button>                                                  
                                             }
                                             modalBackgroundActions={handleClose}
                                             isOpen={openModals["language"] || false}
                                             setIsOpen={(isOpen) => {
                                                  setOpenModals(prev => ({...prev, ["language"]: isOpen}));
                                             }}
                                        >
                                             <div className=' w-[65vw] h-[75vh] max-md:w-[90vw] max-md:h-[70vh] flex flex-col justify-start items-center gap-3 p-4 bg-krono-navy-1000/10 backdrop-blur-sm text-krono-gray-200 border-[1.5px] border-krono-navy-700/90 rounded-2xl overflow-autosnap-y snap-mandatory'
                                                  style={{scrollbarWidth: "none"}}
                                             >
                                                  <div className=' text-center text-[16px] textamber-500/90 w-full fontmedium '>C'est parti ⚡Ajouter une nouvelle langue</div>

                                                  <form
                                                       onSubmit={(e)=>{
                                                            e.preventDefault();
                                                            
                                                            const createLanguage = async (language: Record<string, any>[]) => {
                                                                 const createLoad = toast.loading("Enregistrement de(s) langue(s)..");
                                                                 setLoading(true);

                                                                 try {
                                                                      const lg_data = [...(language || []).map((l: Record<string, any>) => ({
                                                                           name: l.name, level: l.level
                                                                      }))];
                                                                      const repLgs  = await createLanguageByUserId(lg_data);
                                                                      
                                                                      toast.update(createLoad, { 
                                                                           render: "Langue(s) ajoutée(s)", 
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
                                                                      setLoading(false);
                                                                      getLanguages();
                                                                      handleClose();
                                                                 }
                                                            };
                                                            createLanguage([...newLanguage]);
                                                       }}
                                                       className='relative w-full h-full flex flex-col gap-4 justify-start items-start text-[16px] '
                                                       style={{scrollbarWidth: "none"}}
                                                  > 
                                                       <button type='button'
                                                            className=' shrink-0 w-full flex justify-center items-center text-center text-[14px] font-medium text-krono-emerald-500/70 hover:text-krono-emerald-500/80 bg-krono-emerald-500/20 hover:bg-krono-emerald-500/25 rounded-lg border border-dashed border-transparent hover:border-krono-emerald-500/85 p-2 cursor-pointer button ' 
                                                            onClick={()=>{
                                                                 const newLanguageId = crypto.randomUUID();
                                                                 setNewLanguage(prev=> Array.isArray(prev) ? [...prev, {name: `langue ${newLanguage.length + 1}`, level:""}] : [{name: `langue ${newLanguage.length + 1}`, level:""}]);
                                                            }}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       >
                                                            <Plus size={16} strokeWidth={2.5} /> Langue
                                                       </button>

                                                       <div ref={langListRef} className=' shrink-0 w-full md:h-[15rem] max-md:h-[75%] flex flex-col justify-start items-center gap-4 overflow-y-auto scroll-auto snap-y snap-mandatory '
                                                            style={{scrollbarWidth: "none"}}
                                                       >
                                                            {newLanguage.map((lg:Record<string,any>, idx:number)=>{
                                                                 const newLanguageName = lg.name || "";
                                                                 const newLanguageLevel = lg.level || "";   

                                                                 return (
                                                                      <div key={`${lg.id}_${idx}`}
                                                                           className=' shrink-0 w-full flex flex-row max-md:flex-col justify-start items-center gap-3 pb-1.5 rounded-lg border-b-[1.6px] border-b-krono-navy-700  ' 
                                                                      >
                                                                           <label htmlFor={`newLanguageName_${idx}`} 
                                                                                className=' w-1/2 max-md:w-full font-medium '
                                                                           >
                                                                                <input 
                                                                                     type='text' 
                                                                                     id={`newLanguageName_${idx}`}
                                                                                     placeholder='Langue'
                                                                                     className=' w-full text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                     value={newLanguageName}
                                                                                     onChange={(e) => {
                                                                                          e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                                          e.currentTarget.classList.add("border-krono-navy-700/60");

                                                                                          const newName = e.target.value;
                                                                                          setNewLanguage(prev => (Array.isArray(prev) ? prev : []).map((item:Record<string, string>, i:number) =>
                                                                                               i === idx ? {name: newName, level: newLanguageLevel } : {...item }
                                                                                          ));
                                                                                     }}
                                                                                     onKeyPress={(e) => {
                                                                                          if (e.key === "Enter") {
                                                                                               e.preventDefault();                                                                                                    
                                                                                          }
                                                                                     }}  
                                                                                     onBlur={(e) => {
                                                                                          if (!newLanguageName) {
                                                                                               toast.error("Veuillez remplir le champs langue!");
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

                                                                           <div className=' w-1/2 max-md:w-full flex flex-row gap-3  '>
                                                                                <Select 
                                                                                     values={['Natif', 'Courant (B1)', "Intermédiaire (B2)", 'Avancé (C1)', 'Expert (C2)']}
                                                                                     value={newLanguageLevel ? `${newLanguageLevel === "natif" ? "Natif" : newLanguageLevel.includes("B1") ? "Courant (B1)" : newLanguageLevel.includes("B2") ? "Intermédiaire (B2)" : newLanguageLevel.includes("C1") ? "Avancé (C1)" : "Expert (C2)"}` : "Sélectionner un niveau"}
                                                                                     onSelect={(selected)=>{
                                                                                          const newLevel = selected === "Natif" ? "natif" : selected.includes("B1") ? "B1" : selected.includes("B2") ? "B2" : selected.includes("C1") ? "C1" : "C2";
                                                                                          setNewLanguage(prev => (Array.isArray(prev) ? prev : []).map((item:Record<string, string>, i:number) =>
                                                                                               i === idx ? {name: newLanguageName, level: newLevel } : {...item }
                                                                                          ));
                                                                                     }}
                                                                                     dropdownClassName={"w-[18rem]max-md: w-full flex flex-row justify-center items-center "}
                                                                                     triggerClassName={" w-full flex flex-row justify-between items-center gap-2 text-[14px] bg-krono-navy-700/30 border-[1.5px] border-krono-navy-700/90 p-1.5 rounded-lg cursor-pointer transition duration-300 ease"}
                                                                                     ulClassName={"slide-bottom h-[9rem] top-full w-full flex flex-col gap-1 bg-krono-navy-700/95 rounded-lg shadow-black/35 shadow-[0_5px_12px_-1px] shadowlg p-1 overflow-y-auto scroll-auto scrollbar-thin scrollbar-thumb-krono-gray-500/50 scrollbar-track-krono-navy-700/50 "}
                                                                                     liClassName={" w-full justify-between bg-krono-navy-800/30 p-1.5 text-[12px] border-[1.8px] border-transparent hover:border-krono-gray-200/30 rounded-lg transition duration-300 esae "}
                                                                                     liSelectedClassName={" w-full justify-between bg-krono-navy-800/50 p-1.5 text-[13px] rounded-lg transition duration-300 esae "}
                                                                                />

                                                                                <button 
                                                                                     type='button'
                                                                                     className='bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-gray-200/90 text-red-400/60 font-semibold p-2 rounded-lg cursor-pointer button ' 
                                                                                     onClick={(e)=>{
                                                                                          setNewLanguage(prev => Array.isArray(prev) ? [...prev.filter((_:Record<string, any>, i:number) => i !== idx)] : [])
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
                                                       
                                                       <div className=' mtauto w-full flex flex-row justify-end items-center gap-4 text-[14px] font-semibold mt3 '>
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
                                                                 <Save size={18} strokeWidth={1.5} /> Enregistrer
                                                            </button>
                                                       </div>  
                                                  </form> 
                                             </div>
                                        </Modal>
                                   ), onClick:()=>{ setOpenModals(prev=>({...prev, ["language"]:true})) }},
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
                              tooltipClassName="rounded-lg px-2.5 py-1 bg-slate-500/30 text-[12px] font-medium shadow-md shadow-black/30 border border-krono-white/10 backdrop-blur-sm"
                              // radius = {90}
                              // startAngle = {180}
                              // endAngle = {260}
                              gap={52}
                              tooltipSide="left"
                         />
                    )}
               </div>
          </div>
          </MouseHalo>
     )
}

export default page
