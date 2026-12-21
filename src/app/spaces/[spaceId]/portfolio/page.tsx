"use client";

import React from 'react'
import { useAuth } from '@/hooks/useAuth';
import { useParams, useRouter } from "next/navigation";
import DragAndDrop from '../../../components/DragAndDrop';
import Modal from '../../../components/Modal';
import Image from "next/image";
import { ArrowRight, ArrowUpRightFromSquare, BriefcaseBusiness, Calendar, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeftRight, Eye, EyeClosedIcon, EyeIcon, EyeOff, FileBadge, Files, FileText, FileUp, FolderOpen, GalleryHorizontal, Globe, GripVertical, ImageIcon, ImageUp, Layout, LayoutTemplate, Link, Loader2, Mail, Palette, Pencil, PencilLine, Phone, Plus, Save, Search, Shield, Trash, University, User, X } from 'lucide-react';
import { createPortfolioById, deleteDocumentById, getPortfolioById, PortfolioData, updatePortfolioById } from '@/utils/docs';
import { createSkillById, deleteSkillById, getSkillsById, updateSkillById } from '@/utils/skills';
import { createProjectsById, deleteProjectById, getProjectsById, projectData } from '@/utils/projects';
import { toast } from 'react-toastify';
import {getColorTheme, getStructure, getTemplate } from '@/utils/styles';
import { createProfilById, deleteProfilById, getProfilById, ProfilData, updateProfilById } from '@/utils/profil';
import Toggle from '../../../components/Toggle';
import { createProjectAssetById, updateProjectAssetById } from '@/utils/projects_assets';
import { RangeMonths } from '../../../components/RangeMonths';
import SideBar from '../../../components/SideBar';
import { getExperiencesById } from '@/utils/experiences';
import { getSpacesById, updateSpaceById } from '@/utils/spaces';
import Vault from '@/app/components/Vault';
import Select from '@/app/components/Select';
import { PortfolioStructureList } from '@/app/components/portfolio/PortfolioRenderer';
import { createEducationById, EducationData, getEducationsById, updateEducationById } from '@/utils/educations';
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
}

const fmtMonth = (d: Date | null | undefined): string | undefined =>{
     const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
     
     if (!d) return undefined;

     const date = typeof d === "string" ? new Date(d) : d;
     if (Number.isNaN(date.getTime())) return undefined;

     return capitalize(date.toLocaleDateString("fr-FR", {month: "long", year: "numeric" }));   
}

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

const page = () => {
     const router = useRouter();
     const { user, isAuthenticated, isLoading, role } = useAuth();
     const spaceId = useParams().spaceId as string;
     const [authorized, setAuthorized] = React.useState(false);

     
     const [pfSection, setPfSection] = React.useState<string>("infos");
     const [loading, setLoading] = React.useState<boolean>(false);

     const [isOpen, setIsOpen] = React.useState<Record<string, boolean>>({});
     const [isOpenRM, setIsOpenRM] = React.useState<Record<string, boolean>>({});

     const [navIndex, setNavIndex] = React.useState<number>(0);
     const navIndexRef = React.useRef<HTMLDivElement>(null);
     const [newSkills, setNewSkills] = React.useState<Record<string, any>[]>([]);
     const [newEducation, setNewEducation] = React.useState<Record<string, any>[]>([]);
     const [newProjects, setNewProjects] = React.useState<Record<string, any>[]>([]);
     const [addedPrevProjects, setAddedPrevProjects] = React.useState<Record<string, any>[]>([]);
     const [currentSkill, setCurrentSkill] = React.useState<string>("");
     const [currentParticipant, setCurrentParticipant] = React.useState<string>("");
     const [infos, setInfos] = React.useState<InfosData>({isPublic:false} as InfosData);
     const [templateId, setTemplateId] = React.useState<string>("");
     const [templateSelected, setTemplateSelected] = React.useState<string>("");
     const [structureId, setStructureId] = React.useState<string>("");
     const [structureSelected, setStructureSelected] = React.useState<string>("");
     const [colorThemeId, setColorThemeId] = React.useState<string>("");

     const handlePfClose = () =>{
          setInfos({isPublic:false} as InfosData);
          setTemplateId("");
          setColorThemeId("");
          setNewSkills([]);
          setNewEducation([]);
          setNewProjects([]);
          setAddedPrevProjects([]);
          setCurrentParticipant("");
          setCurrentSkill("");
     }

     const generateSlug = (title: string) => {
          return title
               .toLowerCase()
               .trim()
               .replace(/[^a-z0-9]+/g, '-') // Remplace les caractères non alphanumériques par des tirets
               .replace(/^-+|-+$/g, ''); // Supprime les tirets au début et à la fin
     }     
     const checkSlugExists = async (slug: string) => {
          const existingPortfolios = await getPortfolioById(spaceId);
          return existingPortfolios.data?.slug === slug;
     }
     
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
     }

     const resetBorder = (ref: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>) => {
          ref.current?.classList.remove('border-red-400/65')
          ref.current?.classList.add("border-krono-navy-700/60")
     };     
     const setErrorBorder = (ref: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>) => {
          ref.current?.classList.remove("border-krono-navy-700/60")
          ref.current?.classList.add('border-red-400/65')
     };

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
          return resp.data
     };

     const [existingProfil, setExistingProfil] = React.useState<Record<string, any>>({});
     const getProfil = async () => {
          const resp = await getProfilById(spaceId).then((resp) => Array.isArray(resp.data) ? resp.data[0] : resp.data);
          if (resp && (JSON.stringify(resp) !== "{}")) setExistingProfil(resp);
     };

     const [existingSkills, setExistingSkills] = React.useState<Record<string, any>[]>([]);
     const getSkills = async (ids?: string[]) => {
          if (!Array.isArray(ids)) return;

          const resp = await getSkillsById(ids);
          setExistingSkills(resp.data);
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
                         is_current: ed.is_current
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
          const respTemplate = await getTemplate();
          setTemplate(respTemplate);
          const respColorTheme = await getColorTheme();
          setColorTheme(respColorTheme);
          const respStructure = await getStructure(false);
          setStructure(respStructure);
     };

     const [space, setSpace] = React.useState<Record<string, any>>({})
     const getSpace = async () =>{
          let resp;
          resp = await getSpacesById(spaceId, undefined);
          const currentSpace = Array.isArray(resp.data) ? resp.data[0] : resp.data;
          setSpace(currentSpace);
          return currentSpace;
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
                    body: JSON.stringify({ files: filesToUpload, userId: user!.id }),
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
                         return createProjectAssetById({ "asset_url": url, "type": type, "role": role, "order": order });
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
               
                    // Upload la galerie
                    let galleryUrls = await uploadFiles(prj.gallery);
               
                    // Upload la documentation
                    let docsUrls = await uploadFiles(prj.docsSup);

                    let coverAssetId: string | undefined = undefined;
                    if (coverImageUrls.length > 0) {
                         const created = await createProjectAsset(coverImageUrls, "image", "coverImage", 0);
                         coverAssetId = created?.data;
                    }

                    let galleryAssetIds: string[] | undefined = undefined;
                    if (galleryUrls.length > 0) {
                         const galleryAssets = await Promise.all(
                              galleryUrls.map((url:string, idx:number) =>
                                   createProjectAsset(url, "image", "galleryImage", idx)
                              )
                         );
                         const ids = galleryAssets ? galleryAssets.map(a => a.id) : []
                         galleryAssetIds = [...(galleryAssetIds || []), ...ids];
                    }

                    let docsAssetIds: string[] | undefined = undefined;
                    if (docsUrls.length > 0) {
                         const docsAssets = await Promise.all(
                              docsUrls.map((url:string, idx:number) =>
                                   createProjectAsset(url, "document", "documentation", idx)
                              )
                         );
                         const ids = docsAssets ? docsAssets.map(a => a.id) : []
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
                         
                    if (Array.isArray(resp)) {
                         repPrjs.push(resp[0].id);
                         // toast.success("Projet créer avec succes !")
                    }                   
                                             
               } catch (err: any) {
                    toast.error(err.message || "Une erreur est survenue. Veuillez réessayer.");
                    console.error("Login error:", err.message);
               }
          }
          return repPrjs;
     };
     
     const createUpdateProfil = async (profil_update?:Record<string, any>) => {
          try {
               if (!profil_update) {
                    const profilData:ProfilData = {
                         first_name: infos.firstName,
                         last_name: infos.lastName,
                         headline: infos.title || "",
                         bio: infos.bio || "",
                         email: infos.email,
                         phone: infos.tel,
                         website: infos.web,
                         avatarId: undefined,
                         social_links: {
                              linkedin: infos.linkedIn,
                              github: infos.gitHub,
                              twitter: infos.twitterX,
                         },
                         availability: infos.availability === "" ? undefined : infos.availability
                    };

                    const resp = await createProfilById(spaceId, profilData);
                    if (Array.isArray(resp)) {
                         // setExistingProfil([existingProfil, resp[0]]);
                         const profilResp = resp[0];
                         return profilResp;
                    }
               } else {
                    const profilData:ProfilData = {
                         first_name: profil_update?.first_name,
                         last_name: profil_update?.last_name,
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

                    const resp = await updateProfilById(profil_update.id, profilData);
                    const profilResp = resp.data;
                    return profilResp;
               }
          } catch (error) {
               console.error("Erreur profil:", error)
               throw error;
          }
     };

     const createUpdateSkills = async (skills: Record<string, any>[], isEdit?: boolean) => {
          const repSkills:string[] = [];
          if (!isEdit) {
               for (const skill of skills) {
                    await createSkillById(skill.type, skill.name, skill.level.toString())
                    .then((newSkill) => {
                         repSkills.push(newSkill.data);
                    });
               }
          } else {
               for (const skill of skills) {
                    await updateSkillById(user!.id, skill.id, skill.type, skill.name, skill.level.toString())
                    .then((newSkill) => {
                         repSkills.push(newSkill.data);
                    });
               }
          }
          return repSkills;
     };

     const createUpdatePortfolio = async () => {
          setLoading(true);
          const loadingToast = toast.loading("Chargement...")
          try {
               // 1. VALIDATIONS
               if (!templateId || templateId.trim() === "") {
                    toast.error("Veuillez sélectionner un template !");
                    return;
               }
               if (!colorThemeId || colorThemeId.trim() === "") {
                    toast.error("Veuillez sélectionner un thème !");
                    return;
               }

               // 2. GÉRER LE PROFIL
               let profil_Id: string =""; 
               if (existingProfil && JSON.stringify(existingProfil) !== JSON.stringify({}) ) {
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
                         availability: infos.availability || "",
                    };
                    if (JSON.stringify(p) !== JSON.stringify(i)) {
                         toast.update(loadingToast, {
                              render: "Mise à jour du profil...",
                              type: "default",
                              isLoading: true,
                              autoClose: 3000,
                         });
                         const profilResp = await createUpdateProfil(i);
                         profil_Id = profilResp?.id || "";

                         toast.update(loadingToast, {
                              render: "Profil modifié avec succès !",
                              type: "success",
                              isLoading: false,
                              autoClose: 3000,
                         });
                    } else {
                         profil_Id = existingProfil.id;
                    }
               } else{
                    toast.update(loadingToast, {
                         render: "Création du profil...",
                         type: "default",
                         isLoading: true,
                         autoClose: 3000,
                    });
                    const profilResp = await createUpdateProfil();
                    profil_Id = profilResp?.id || "";
                    
                    toast.update(loadingToast, {
                         render: "Profil créé avec succès !",
                         type: "success",
                         isLoading: false,
                         autoClose: 3000,
                    });
               }
              

               // 3. PRÉPARER LES COMPÉTENCES
               let skills_Ids: string[] = [];
               if (newSkills.length > 0) {
                    toast.update(loadingToast, {
                         render: "Enregistrement de(s) compétence(s)...",
                         type: "default",
                         isLoading: true,
                         autoClose: 3000,
                    });
                         
                    // Compétences existantes non modifiées
                    const skillsToKeep = newSkills.filter(s => 
                         existingSkills.some(es => es.id === s.id) 
                    );
                    // NOUVELLES compétences (n'existent pas encore)
                    const skillsToCreate = newSkills.filter(s => 
                         !existingSkills.some(es => es.id === s.id)
                    );
                    const createdSkillsIds = await createUpdateSkills(skillsToCreate);
                    skills_Ids = [...skillsToKeep.map(s=>s.id), ...createdSkillsIds];

                    toast.update(loadingToast, {
                         render: "Compétences enregistré!",
                         type: "success",
                         isLoading: false,
                         autoClose: 3000,
                    });                    
               }

               // 4. PRÉPARER LES FORMATIONS
               let educations_Ids: string[] = [];
               if (newEducation.length > 0) {
                    // Formations existantes modifiées
                    const educsToUpdate = newEducation.filter(ned => 
                         existingEducation.some(ed => ed.id === ned.id && JSON.stringify(ed) !== JSON.stringify(ned))
                    );
                    // Formations existantes non modifiées
                    const educsToKeep = newEducation.filter(ned => 
                         existingEducation.some(ed => ed.id === ned.id && JSON.stringify(ed) === JSON.stringify(ned))
                    );

                    // NOUVELLES Formations (n'existent pas encore)
                    const educsToCreate = newEducation.filter(ned => 
                         !existingEducation.some(ed => ed.id === ned.id)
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

               // 4. PRÉPARER LES PROJETS
               let projectsIds: string[] = [...addedPrevProjects.map(p => p.id)];
               if (newProjects.length > 0) {
                    toast.update(loadingToast, {
                         render: "Chargement de(s) projet(s)...",
                         type: "default",
                         isLoading: true,
                         autoClose: 3000,
                    });
                    const createdProjectIds = await createProjects(newProjects);
                    projectsIds = [...projectsIds, ...createdProjectIds];
                    toast.update(loadingToast, {
                         render: "Projet(s) enregistré(s)",
                         type: "success",
                         isLoading: false,
                         autoClose: 3000,
                    });
               }

               // 5. CRÉER OU METTRE À JOUR LE PORTFOLIO
               toast.update(loadingToast, {
                    render: "Dernière ligne droite...",
                    type: "default",
                    isLoading: true,
                    autoClose: 3000,
               });
               
               const portfolio_data: PortfolioData = {
                    is_published: infos.isPublic,
                    title: infos.docTitle || "",
                    slug: generateSlug(infos.docTitle || ""),
                    description: infos.description || "",
                    profil_Id: profil_Id,
                    template_id: templateId,
                    theme_id: colorThemeId,
                    structure_id: structureId,
                    meta_data: {
                         skillsId: skills_Ids,
                         educationsId: educations_Ids,
                         projectsId: projectsIds,
                    }
               };
          
               const result = await createPortfolioById(spaceId, portfolio_data);

               // helper pour merger sans doublons (existants d'abord, puis ajouts uniques)
               const mergeIds = (existing: string[] | undefined, additions: string[] | undefined) => {
                    const exist = Array.isArray(existing) ? existing : [];
                    const add = Array.isArray(additions) ? additions : [];
                    const set = new Set<string>(exist);
                    for (const id of add) if (!set.has(id)) set.add(id);
                    return Array.from(set);
               };
               
               if (result.data) {
                    const md = space?.meta_data || {};
                    const newMeta = {
                         ...md,
                         skillsId: mergeIds(md.skillsId, skills_Ids),
                         educationsId: mergeIds(md.educationsId, educations_Ids),
                         projectsId: mergeIds(md.projectsId, projectsIds),
                    };

                    await updateSpaceById(spaceId, {name:space.name, goal:space.goal, profil_id:space.profil_id, portfolio_id:result.data, resume_id: space.resume_id, meta_data: newMeta});

                    toast.update(loadingToast, {
                         render: "Portfolio créé avec succès !",
                         type: "default",
                         isLoading: false,
                         autoClose: 3000,
                    });
               }

          } catch (error) {
               console.error("Erreur portfolio:", error);
               toast.update(loadingToast, {
                    render: "Une erreur est survenue",
                    type: "default",
                    isLoading: true,
                    autoClose: 3000,
               });
          } finally {
               handlePfClose();
               setLoading(false);
               router.push(`/spaces/${spaceId}`)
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

               if (currentSpace?.portfolio_id) {
                    // déjà un portfolio sur cet espace → on bloque l’accès à la création
                    router.replace(`/spaces/${spaceId}`);
                    return;
               }

               setAuthorized(true);
          };

          checkAccess();
     }, [isAuthenticated, isLoading, user?.id, spaceId, router]);


     React.useEffect(() => {
          if (existingProfil && JSON.stringify(existingProfil) !== JSON.stringify({}) ) {
               setInfos({
                    ...infos, 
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
                    isPublic:false
               })
          };
     },[spaceId, existingProfil]);

     React.useEffect(() => {          
          if (!user?.id) return;

          const load_data = async () => {
               setLoading(true);
               try {
                    let meta_data:Record<string, any> = {};
                    const currentSpace = await getSpace().then(data => meta_data = data?.meta_data as Record<string, any>);
                    
                    await getProfil();
                    await getSkills(meta_data.skillsId ? meta_data.skillsId : []);
                    await getEducation(meta_data.educationsId ? meta_data.educationsId : []);
                    
                    const prjs = await getProjects(meta_data.projectsId && Array.isArray(meta_data.projectsId) ? meta_data.projectsId : []);
                                        
                    await getTemplateColorThemeStructure();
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
          
     },[user?.id, spaceId]);

     React.useEffect(() => {
          if (!navIndexRef.current) return;

          const currentSection = navIndexRef.current.childNodes[navIndex] as HTMLDivElement;
          // currentSection.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
          currentSection.click()
     },[navIndex]);

     if (isLoading) return null;

     if (loading || isLoading) {
          return (
               <div className=' w-full h-[100vh] flex justify-center items-center p-2 ' >
                    <Loader2 size={36} strokeWidth={2} className=' text-krono-amber-400/90 animate-spin transition-all duration-300 ease ' />
               </div>
          )
     }
     
     return (
          <div className='theme_1 relative w-full flex flex-row items-stretch bgkrono-1000 min-hscreen' >
               {/* <div className="absolute inset-0 h-full w-full bg-[linear-gradient(to_right,#55627034_1px,transparent_1px),linear-gradient(to_bottom,#55627034_1px,transparent_1px)] bg-size-[56px_56px] mask[radial-gradient(ellipse_50%_90%_at_50%_50%,#000_88%,transparent_100%)] -z-50"/> */}
               <div className="absolute inset-0 h-full w-full bg-[radial-gradient(#55627034_2px,transparent_2px)] bg-size-[22px_22px] mask-[radial-gradient(ellipse_50%_90%_at_50%_50%,#000_88%,transparent_100%)] -z-50"/> 
               
               {/* Sidebar */}
               
               <SideBar 
                    currentSection={"spaces"} 
                    ContainerClassName=" z-20"
                    SBclassName='' 
                    currentSpace={spaceId}                    
               />

               <div className=' w-full h-screen flex flex-col justify-start items-center gap-6 min-[485px]:max-[960px]:p-4 p-3 text-gray-50 textkrono-10 overflow-auto scroll-auto  ' >
                    
                    <div className=' shrink-0 w-full h-full flex flex-col justify-start items-center gap-4 relative'>
                         <div className=' w-full flex flex-row justify-between items-center gap-3 text-3xl  my-2'>
                              <div className=' flex justify-center items-center gap-2 uppercase text-[15px] text-violet-400 ' >
                                   <BriefcaseBusiness size={16} strokeWidth={1.5} />
                                   <div>Mon portfolio</div>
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
                                        setNavIndex(prev=> prev > 0 ? prev - 1 : 6);
                                   }}
                                   className={`md:hidden w-10 flex justify-center items-center absolute-left-4active:-left-7 active:-translate-x-1.5 bg-krono-navy-700/70 p-1.5 border[1.5px] borderkrono-700/90 rounded-xl z-10 transition-all duration-300 ease `}
                              >
                                   <ChevronLeft size={26} strokeWidth={3} />
                              </button>
                              
                              <div ref={navIndexRef} className=' w-full max-md:w-3/4  flex flex-row justify-start items-center gap-3 p-1 rounded-xl border-[1.3px] border-krono-navy-700/90 bg-krono-navy-700/50 overflow-x-auto scroll-auto snap-x snap-mandatory ' 
                                   style={{scrollbarWidth: "none"}}
                              >
                                   <button type='button' className={` text-center text-[14px] p-1.5 bg-krono-navy-700/50 ${pfSection === "infos" ? "border-cyan-400/75 text-cyan-400/75" : " border-transparent"} border-[1.3px] rounded-lg cursor-pointer button transition-all duration-200 ease-cubic-bezier`} 
                                        onClick={(e)=>{
                                             if (loading) return;
                                             setPfSection("infos");
                                             e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
                                        }}
                                   >
                                        Infos
                                   </button>
                                   <button type='button' className={` text-center text-[14px] p-1.5 bg-krono-navy-700/50 border-[1.3px] ${pfSection === "skills" ? "border-cyan-400/75 text-cyan-400/75" : " border-transparent"} rounded-lg cursor-pointer button transition-all duration-200 ease-cubic-bezier`} 
                                        onClick={(e)=>{
                                             if (loading) return;
                                             setPfSection("skills");
                                             e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
                                        }}
                                   >
                                        Compétences
                                   </button>
                                   <button type='button' className={` text-center text-[14px] p-1.5 bg-krono-navy-700/50 border-[1.3px] ${pfSection === "education" ? "border-cyan-400/75 text-cyan-400/75" : " border-transparent"} rounded-lg cursor-pointer button transition-all duration-200 ease-cubic-bezier `} 
                                        onClick={(e)=>{
                                             if (loading) return;
                                             setPfSection("education");
                                                  e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
                                        }}
                                   >
                                        Formations
                                   </button>
                                   <button type='button' className={` text-center text-[14px] p-1.5 bg-krono-navy-700/50 border-[1.3px] ${pfSection === "projects" ? "border-cyan-400/75 text-cyan-400/75" : " border-transparent"} rounded-lg cursor-pointer button transition-all duration-200 ease-cubic-bezier`} 
                                        onClick={(e)=>{
                                             if (loading) return;
                                             setPfSection("projects");
                                             e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
                                        }}
                                   >
                                        Projets
                                   </button>
                                   <button type='button' className={` text-center text-[14px] p-1.5 bg-krono-navy-700/50 border-[1.3px] ${pfSection === "style" ? "border-cyan-400/75 text-cyan-400/75" : " border-transparent"} rounded-lg cursor-pointer button transition-all duration-200 ease-cubic-bezier`} 
                                        onClick={(e)=>{
                                             if (loading) return;
                                             setPfSection("style");
                                             e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
                                        }}
                                   >
                                        style
                                   </button>                                              
                                   <button type='button' className={` text-center text-[14px] p-1.5 bg-krono-navy-700/50 border-[1.3px] ${pfSection === "status" ? "border-cyan-400/75 text-cyan-400/75" : " border-transparent"} rounded-lg cursor-pointer button transition-all duration-200 ease-cubic-bezier`} 
                                        onClick={(e)=>{
                                             if (loading) return;
                                             setPfSection("status");
                                             e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
                                        }}
                                   >
                                        Statut
                                   </button>
                                   <button type='button' className={` text-center text-[14px] p-1.25 bg-krono-navy-700/50 border-[1.3px] ${pfSection === "preview" ? "border-cyan-400/85 text-cyan-400/85" : "border-transparent"} rounded-lg cursor-pointer button transition-all duration-200 ease-cubic-bezier `} 
                                        onClick={(e)=>{
                                             if (loading) return;
                                             setPfSection("preview");
                                             e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
                                        }}
                                   >
                                        <div>Rendu</div>
                                   </button>  
                              </div>

                              {/* Bouton suivant */}
                              <button
                                   type="button"
                                   onClick={(e)=>{
                                        e.preventDefault();
                                        setNavIndex(prev=> prev < 5 ? prev + 1 : 6);
                                   }}
                                   className={`md:hidden w-10 flex justify-center items-center absolute-right-4active:-right-7 active:translate-x-1.5 z-10 bg-krono-navy-700/70 p-1.5 border[1.5px] borderkrono-700/90 rounded-xl transition-all duration-300 ease `}
                              >
                                   <ChevronRight size={26} strokeWidth={3} />
                              </button>  
                         </div>

                         <form 
                              onSubmit={(e)=>{
                                   e.preventDefault();
                                   createUpdatePortfolio();
                              }}
                              className=' shrink-0 relative w-full flex flex-col justify-between items-center gap-2 ' 
                              style={{scrollbarWidth: "none"}}
                         >
                              <div className=' shrink-0 w-full h-[75vh] max-md:h-[80vh] p-1 bgkrono-750/65 rounded2xl scroll-auto overflow-auto snap-y snap-mandatory ' >
                                   {pfSection === "infos" && (
                                        <div className=' flex flex-col gap-4 justify-start items-start ' >
                                             <div className=' w-full grid md:grid-cols-2 max-md:grid-cols-1 gap-4 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-3' >
                                                  <div className=' flex flex-row md:col-span-2 justify-start items-center gap-1.5 ' >
                                                       <FileText size={18} strokeWidth={2} className=' text-cyan-400/85 ' />
                                                       <div className=' text-[16px] font-medium '>Informations du Portfolio</div>
                                                  </div>                                             

                                                  <label htmlFor='docTitle' 
                                                       className=' col-span-1 flex flex-col '>
                                                       <div className=' flex pl-1 mb-0.5 text-[14px] '><span>Titre du Portfolio</span> <p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                       <input 
                                                            type='text' 
                                                            id='docTitle' 
                                                            // ref={docTitleRef_edit}
                                                            placeholder='Portfolio Ingénieur'
                                                            className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                            value={infos.docTitle || ""}
                                                            onChange={(e) => {
                                                                 setInfos({...infos, ["docTitle"]:e.target.value});
                                                                 // resetBorder(titleRef);
                                                                 e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                 e.currentTarget.classList.add("border-krono-navy-700/60");

                                                                 const input = e.currentTarget as HTMLInputElement;
                                                                 const slug = generateSlug(e.target.value);
                                                                 checkSlugExists(slug).then(exists => {
                                                                      if (exists) {
                                                                           // setErrorBorder(docTitleRef);
                                                                           input.classList.add("border-krono-red-500/65");
                                                                           input.classList.remove("border-krono-navy-700/60");
                                                                           toast.error("Un portfolio avec un titre similaire existe déjà. Veuillez choisir un titre différent.");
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
                                                                      // setErrorBorder(docTitleRef_edit);
                                                                      e.currentTarget.classList.add("border-krono-red-500/65");
                                                                      e.currentTarget.classList.remove("border-krono-navy-700/60");
                                                                 }
                                                            }}
                                                            // onFocus={()=>{resetBorder(titleRef)}}
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            } 
                                                       />
                                                  </label>

                                                  <label htmlFor='docDescription' 
                                                       className=' flex flex-col '>
                                                       <div className=' pl-1 mb-0.5 text-[14px] '>Description</div>
                                                       <input 
                                                            type='text'
                                                            id='docDescription' 
                                                            // ref={bioRef}
                                                            placeholder='Portfolio pour les candidatures ingé...'
                                                            className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                            // rows={5} 
                                                            value={infos.description || ""}
                                                            onChange={(e) => {
                                                                 setInfos({...infos, ["description"]: e.target.value});
                                                            }}
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            } 
                                                       />
                                                  </label>
                                             </div>

                                             <div className=' w-full grid md:grid-cols-2 max-md:grid-cols-1 gap-4 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-3' >
                                                  <div className=' flex flex-row md:col-span-2 justify-start items-center gap-1.5 ' >
                                                       <User size={18} strokeWidth={2} className=' text-krono-violet-500/75 ' />
                                                       <div className=' text-[16px] font-medium '>Informations personnelles</div>
                                                  </div>
                                                  
                                                  <label htmlFor='lastName' 
                                                       className=' col-span-1 flex flex-col '>
                                                       <div className=' flex pl-1 mb-0.5 text-[14px] '><span>Nom</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                       <input 
                                                            type='text' 
                                                            id='lastName' 
                                                            // ref={lastNameRef_edit}
                                                            placeholder='Tony Stark'
                                                            className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                            required
                                                            value={infos.lastName || ""}
                                                            onChange={(e) => {
                                                                 setInfos({...infos, ["lastName"]:e.target.value});
                                                                 e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                 e.currentTarget.classList.add("border-krono-navy-700/60");
                                                            }} 
                                                            onBlur={(e) => {
                                                                 if (!infos.lastName) {
                                                                      toast.error("Veuillez remplir le champs Nom !");
                                                                      // setErrorBorder(lastNameRef_edit);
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
                                                  
                                                  <label htmlFor='firstName' 
                                                       className=' col-span-1 flex flex-col '>
                                                       <div className=' flex pl-1 mb-0.5 text-[14px] '><span>Prénom</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                       <input 
                                                            type='text' 
                                                            id='firstName' 
                                                            // ref={firstNameRef_edit}
                                                            placeholder='Tony Stark'
                                                            className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                            required
                                                            value={infos.firstName || ""}
                                                            onChange={(e) => {
                                                                 setInfos({...infos, ["firstName"]:e.target.value});
                                                                 e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                 e.currentTarget.classList.add("border-krono-navy-700/60");
                                                            }} 
                                                            onBlur={(e) => {
                                                                 if (!infos.firstName) {
                                                                      toast.error("Veuillez remplir le champs Prénom !");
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
                                                       <div className=' flex pl-1 mb-0.5 text-[14px] tracking-wider '><span>Titre/Poste</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                       <input 
                                                            type='text' 
                                                            id='title' 
                                                            // ref={titleRef_edit}
                                                            placeholder='Ingénieur'
                                                            className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                            required
                                                            value={infos.title || ""}
                                                            onChange={(e) => {
                                                                 setInfos({...infos, ["title"]:e.target.value});
                                                                 e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                 e.currentTarget.classList.add("border-krono-navy-700/60");
                                                            }} 
                                                            onBlur={(e) => {
                                                                 if (!infos.title) {
                                                                      toast.error("Veuillez remplir le champs Titre/Poste !");
                                                                      // setErrorBorder(titleRef_edit);
                                                                      e.currentTarget.classList.add("border-krono-red-500/65");
                                                                      e.currentTarget.classList.remove("border-krono-navy-700/60");
                                                                 }
                                                            }}
                                                            // onFocus={()=>{resetBorder(proTitleRef)}}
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
                                                                 setInfos({...infos, ["availability"]:e.target.value});
                                                            }}
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       />
                                                  </label>              

                                                  <label htmlFor='bio' 
                                                       className=' md:col-span-2 flex flex-col '>
                                                       <div className=' flex pl-1 mb-0.5 text-[14px] '><span>Bio Rapide</span><p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                       <textarea 
                                                            id='bio' 
                                                            // ref={proBioRef}
                                                            placeholder='Ingénieur de genie et milliardaire...'
                                                            className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl text-[15px] font-medium placeholder:font-normal '
                                                            // rows={5} 
                                                            required
                                                            value={infos.bio || ""}
                                                            onChange={(e) => {
                                                                 setInfos({...infos, ["bio"]: e.target.value});
                                                                 e.currentTarget.classList.remove("border-krono-red-500/65");
                                                                 e.currentTarget.classList.add("border-krono-navy-700/60");
                                                            }}
                                                            onBlur={(e) => {
                                                                 if (!infos.bio) {
                                                                      toast.error("Veuillez remplir le champs Bio !");
                                                                      // setErrorBorder(bioRef_edit);
                                                                      e.currentTarget.classList.add("border-krono-red-500/65");
                                                                      e.currentTarget.classList.remove("border-krono-navy-700/60");
                                                                 }
                                                            }}
                                                            // onFocus={()=>{resetBorder(proBioRef)}}
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            } 
                                                       />
                                                  </label>
                                             </div>

                                             <div className=' w-full grid md:grid-cols-2 max-md:grid-cols-1 gap-4 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-3' >
                                                  <div className=' md:col-span-2 col-span-1 flex flex-row justify-start items-center text-[14px] gap-3 ' >
                                                       <Link size={16} strokeWidth={2} className=' text-amber-300 ' />
                                                       <div>Liens et réseaux</div>
                                                  </div>

                                                  <label htmlFor="Email"
                                                       className=' col-span-1 flex flex-col'>
                                                       <div className=' flex flex-row text-[14px] font-normal'>Email<p className=' text-red-400 font-bold'>&nbsp; *</p></div>
                                                       <div className=' flex flex-row justify-start items-center gap-3 px-2 border-[1.8px] border-krono-navy-700/60 rounded-xl focus-within:border-krono-navy-700 ' 
                                                            onBlur={(e) => {
                                                                 const to = e.relatedTarget as HTMLElement | null;
                                                                 if (!e.currentTarget.contains(to)) {
                                                                      // le focus est sorti du container
                                                                      if (!infos.email || !validateEmail(infos.email)) {
                                                                           toast.error("Veuillez remplir le champs Email avec une adresse valide ex:email@email.txt!");
                                                                           // setErrorBorder(emailRef_edit);
                                                                           e.currentTarget.classList.add("border-krono-red-500/65");
                                                                           e.currentTarget.classList.remove("border-krono-navy-700/60");
                                                                      }
                                                                 }
                                                            }}
                                                       >
                                                            <Mail size={15} strokeWidth={2} />
                                                            <input 
                                                                 type="email" 
                                                                 name="email" 
                                                                 id='Email'
                                                                 // ref={emailRef_edit}
                                                                 required
                                                                 placeholder='ex: tony@starkindustries.com'
                                                                 className=' w-full outline-0 focus:outline-0 text-[15px] font-medium placeholder:font-normal p-1.5 '
                                                                 value={infos.email || ""}
                                                                 onChange={(e)=>{
                                                                      setInfos({...infos, ["email"]: e.target.value.trim()});
                                                                      (e.currentTarget.parentElement as HTMLElement)?.classList.remove("border-krono-red-500/65");
                                                                      (e.currentTarget.parentElement as HTMLElement)?.classList.add("border-krono-navy-700/60");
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
                                                       <div className=' flex flex-row justify-start items-center gap-3 px-2 border-[1.8px] border-krono-navy-700/60 rounded-xl focus-within:border-krono-navy-700 ' 
                                                            // ref={telRef}
                                                            onBlur={(e) => {
                                                                 const to = e.relatedTarget as HTMLElement | null;
                                                                 if (!e.currentTarget.contains(to)) {
                                                                      // le focus est sorti du container
                                                                      if (!infos.tel || !validatePhoneNumber(infos.tel)) {
                                                                           toast.error("Veuillez remplir le champs Tel avec un numéro valide ex:+000 0000000000!");
                                                                           // setErrorBorder(telRef_edit);
                                                                           e.currentTarget.classList.add("border-krono-red-500/65");
                                                                           e.currentTarget.classList.remove("border-krono-navy-700/60");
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
                                                                      (e.currentTarget.parentElement as HTMLElement)?.classList.remove("border-krono-red-500/65");
                                                                      (e.currentTarget.parentElement as HTMLElement)?.classList.add("border-krono-navy-700/60");
                                                                 }}
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            />
                                                       </div>                                                            
                                                  </label>

                                                  <label htmlFor='web' 
                                                       className=' col-span-1 flex flex-col '
                                                  >
                                                       <div className=' pl-1 mb-0.5 text-[14px] '>Site web</div>
                                                       <div className=' flex flex-row justify-start items-center gap-3 px-2 rounded-xl border-[1.8px] border-krono-navy-700/80 focus-within:border-krono-navy-700 ' >
                                                            <Globe size={15} strokeWidth={2} />
                                                            <input 
                                                                 type="text" 
                                                                 id="web"
                                                                 // ref={webRef}
                                                                 placeholder='www.mon-site.com'
                                                                 className=' w-full focus:outline-0 p-1.5 text-[15px] font-medium placeholder:font-normal '
                                                                 value={infos.web || ""}
                                                                 onChange={(e)=>{setInfos({...infos, ["web"]: e.target.value})}}
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 } 
                                                            />
                                                       </div>                                                            
                                                  </label>

                                                  <label htmlFor="linkedIn"
                                                       className=' col-span-1 flex flex-col'>
                                                       <div className=' flex flex-row text-[14px] '>LinkedIn</div>
                                                       <div className=' flex flex-row justify-start items-center gap-3 px-2 rounded-xl border-[1.8px] border-krono-navy-700/80 focus-within:border-krono-navy-700 ' >
                                                            <Globe size={15} strokeWidth={2} />
                                                            <input 
                                                                 type="text" 
                                                                 name="linkedIn" 
                                                                 id='linkedIn'
                                                                 // ref={linkedInRef}
                                                                 placeholder='ex: tony@starkindustries.com'
                                                                 className=' w-full focus:outline-0 text-[15px] font-medium placeholder:font-normal p-1.5 '
                                                                 value={infos.linkedIn || ""}
                                                                 onChange={(e)=>{
                                                                      setInfos({...infos, ["linkedIn"]: e.target.value})
                                                                 }}
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 } 
                                                            />
                                                       </div>                                                            
                                                  </label>

                                                  <label htmlFor="gitHub"
                                                       className=' col-span-1 flex flex-col'>
                                                       <div className=' flex flex-row text-[14px] '>GitHub</div>
                                                       <div className=' flex flex-row justify-start items-center gap-3 px-2 rounded-xl border-[1.8px] border-krono-navy-700/80 focus-within:border-krono-navy-700 ' >
                                                            <Globe size={15} strokeWidth={2} />
                                                            <input 
                                                                 type="text" 
                                                                 name="gitHub" 
                                                                 id='gitHub'
                                                                 // ref={gitHubRef}
                                                                 placeholder='ex: tony@starkindustries.com'
                                                                 className=' w-full focus:outline-0 text-[15px] font-medium placeholder:font-normal p-1.5 '
                                                                 value={infos.gitHub || ""}
                                                                 onChange={(e)=>{
                                                                      setInfos({...infos, ["gitHub"]: e.target.value})
                                                                 }}
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 } 
                                                            />
                                                       </div>                                                            
                                                  </label>

                                                  <label htmlFor="twitterX"
                                                       className=' col-span-1 flex flex-col'>
                                                       <div className=' flex flex-row text-[14px] '>X</div>
                                                       <div className=' flex flex-row justify-start items-center gap-3 px-2 rounded-xl border-[1.8px] border-krono-navy-700/80 focus-within:border-krono-navy-700 ' >
                                                            <Globe size={15} strokeWidth={2} />
                                                            <input 
                                                                 type="text" 
                                                                 name="twitterX" 
                                                                 id='twitterX'
                                                                 // ref={twiterXRef}
                                                                 placeholder='ex: tony@starkindustries.com'
                                                                 className=' w-full focus:outline-0 text-[15px] font-medium placeholder:font-normal p-1.5 '
                                                                 value={infos.twitterX || ""}
                                                                 onChange={(e)=>{
                                                                      setInfos({...infos, ["twitterX"]: e.target.value})
                                                                 }}
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 } 
                                                            />
                                                       </div>                                                            
                                                  </label>                                                                           
                                             </div>
                                        </div>
                                   )}
                                   {pfSection === "skills" && (
                                        <div className=' w-full h-full flex flex-col gap-4 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-2  ' >
                                             <div>Compétences et niveaux</div>
                                             
                                             <div className=' shrink-0 relative w-full flex flex-row max-md:justify-start justify-between items-center gap-3 text-[14px] font-medium ' >
                                                  <button 
                                                       type='button'
                                                       className=' shrink-0 flex justify-center items-center text-center font-medium text-krono-emerald-500/70 hover:text-krono-emerald-500/80 bg-krono-emerald-500/20 hover:bg-krono-emerald-500/25 rounded-lg border border-transparent hover:border-krono-emerald-500/85 p-2 cursor-pointer button ' 
                                                       onClick={()=>{
                                                            const newId = crypto.randomUUID(); // Générer un ID unique pour la compétence temporaire
                                                            setNewSkills(prev=> Array.isArray(prev) ? [{id: newId, name: `compétence ${prev.length + 1}`, level: 0.5}, ...prev] : [{id: newId, name: "compétence", level: 0.5}]);
                                                       }}
                                                       disabled={loading}
                                                       style={
                                                            loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                       } 
                                                  >
                                                       <Plus size={16} strokeWidth={2} /> Nouvelle
                                                  </button>

                                                  <Vault
                                                       children={existingSkills.filter(sl => sl.level)}
                                                       selected={newSkills}
                                                       setSelected={setNewSkills}
                                                  />
                                             </div>

                                             <div className=' shrink-0 w-full h-[70%] flex flex-col justify-start items-center gap-4 overflow-y-auto snap-y snap-mandatory  '>
                                                  {newSkills.map((s, idx)=>{
                                                       const skillName = s.name || "";
                                                       const skillValue = s.level || 0.5; 

                                                       return (
                                                            <div key={`${s.id}_${idx}`}
                                                                 className=' shrink-0 w-full flex flex-row max-md:flex-col justify-start items-start gap-3 pb-1.5 rounded-lg border-b-[1.6px] border-b-krono-navy-700  ' 
                                                            >
                                                                 <label htmlFor={`skill_${idx}`} 
                                                                      className=' w-1/2 w[70%] max-md:w-full font-medium '
                                                                 >
                                                                      <input 
                                                                           type='text' 
                                                                           id={`skill_${idx}`}
                                                                           placeholder='compétence...'
                                                                           className=' w-full text-[15px] focus:border-krono-navy-700/95 focus:outline-0 bg-krono-navy-700/50 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                           value={skillName}
                                                                           onChange={(e) => {
                                                                                const newSkillsInst = [...newSkills];
                                                                                const newName = e.target.value;
                                                                                // Renomme la clé et préserve l'id
                                                                                newSkillsInst[idx] = { id: s.id, ["name"]:newName, ["level"]:skillValue };
                                                                                setNewSkills(newSkillsInst);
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

                                                                 <div className=' w-1/2 w[30%] max-md:w-full flex flex-row gap-3  '>
                                                                      <label htmlFor={`skill_level_${idx}`} className=' w-full flex flex-row justify-center items-center gap-3 ' >
                                                                           <input 
                                                                                type="range" 
                                                                                name="skill_level" 
                                                                                id={`skill_level_${idx}`}
                                                                                className=' w-full '
                                                                                min={0.5}
                                                                                max={5}
                                                                                step={0.5}
                                                                                value={skillValue}
                                                                                onChange={(e)=>{
                                                                                     const newSkillsInst = [...newSkills];
                                                                                     newSkillsInst[idx] = { id: s.id, ["name"]:skillName, ["level"]:parseFloat(e.target.value) };
                                                                                     setNewSkills(newSkillsInst);
                                                                                }}
                                                                                style={
                                                                                     loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                }
                                                                                disabled={loading}
                                                                           />

                                                                           <div className=' text-center w-12 text-[18px] ' >
                                                                                {skillValue}/5
                                                                           </div>
                                                                      </label>

                                                                      <button 
                                                                           type='button'
                                                                           className='bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-gray-200/90 text-red-400/60 font-semibold p-2 rounded-lg cursor-pointer button ' 
                                                                           onClick={(e)=>{
                                                                                setNewSkills(prev => prev.filter((_, i) => i !== idx))
                                                                           }}
                                                                           disabled={loading}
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
                                   )}
                                   {pfSection === "education" && (
                                        <div className=' w-full h-full flex flex-col gap-4 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-2 ' >
                                             <div className=' shrink-0 relative w-full flex flex-row max-[385px]:flex-col max-[385px]:justify-start justify-between items-center gap-3 text-[16px] font-medium ' >
                                                  <button 
                                                       type='button'
                                                       className=' shrink-0 flex justify-center items-center w35 text-center text-[14px] font-medium text-krono-emerald-500/70 hover:text-krono-emerald-500/80 bg-krono-emerald-500/20 hover:bg-krono-emerald-500/25 rounded-lg border border-dashed border-transparent hover:border-krono-emerald-500/85 p-1.5 cursor-pointer button ' 
                                                       onClick={()=>{
                                                            const newEducId = crypto.randomUUID(); // Générer un ID unique pour le projet temporaire
                                                            setNewEducation(prev=> Array.isArray(prev) ? [{keyId: newEducId, school:"Entité", is_certification: false}, ...prev] : [{keyId: newEducId, school:"Entité", is_certification: false}]);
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
                                                       const school = ed["school"] || "";
                                                       const degree = ed["degree"] || "";
                                                       const college = ed["college"] || "";
                                                       const obtaining_year:Date = new Date(ed["obtaining_year"]) || new Date(2026, 0, 1);
                                                       const is_certification = ed["is_certification"];
                                                       const is_current:boolean = ed["is_current"] || false;
                                                       
                                                       return (
                                                            <div key={`${ed.keyId}_${idx}`}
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
                                                                                     setIsOpen(prev => ({...prev, [ed.keyId]: prev[ed.keyId] !== undefined ? !prev[ed.keyId] : true}));
                                                                                }}
                                                                                style={
                                                                                     loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                }
                                                                           >
                                                                                <div className=' text-[14px] font-medium ' >{school}</div>
                                                                                <ChevronDown size={20} strokeWidth={2} className={` ml-5 transition-all duration-300 ${isOpen[ed.keyId] ? " rotate-180 " : " rotate-0 "}`} />
                                                                           </button>                                                                                     
                                                                      </div>

                                                                      <button
                                                                           type='button' 
                                                                           className=' rounded-lg p-1 text-red-400/75 bg-red-400/25 hover:bg-red-400/35 border-[1.3px] border-transparent hover:border-red-400/35 cursor-pointer buttton ' 
                                                                           style={
                                                                                loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                           }
                                                                           onClick={()=>{
                                                                                const instNewEd = [...newEducation];
                                                                                const NewInstNewEd = instNewEd.filter((cEd) => cEd !== ed && cEd.keyId !== ed.keyId );
                                                                                setNewEducation(NewInstNewEd);
                                                                           }}
                                                                      >
                                                                           <Trash size={18} strokeWidth={1.5} />
                                                                      </button>
                                                                 </div>

                                                                 {isOpen[ed.keyId] && (
                                                                      <div className=' shrink-0 slide-bottom relative w-full grid md:grid-cols-2 max-md:grid-cols-1 gap-5 justify-start items-start '
                                                                           // style={{scrollbarWidth: "none"}}
                                                                      >
                                                                           <div className=' md:col-span-2 flex flex-row justify-center items-center gap-4 ' >
                                                                                <div className={` flex gap-2 pl-1 mb-0.5 text-[13px] uppercase ${is_certification ? "opacity-100" : "opacity-45"}`}><FileBadge size={16} strokeWidth={1.5} className='text-cyan-400/85' /> Certification</div>
                                                                                <Toggle
                                                                                     checked={is_certification}
                                                                                     onChange={(checked) => {
                                                                                          const instNewEd = [...newEducation];
                                                                                          instNewEd[idx] = {...ed, ["is_certification"]: checked };
                                                                                          setNewEducation(instNewEd);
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
                                                                                          const instNewEd = [...newEducation];
                                                                                          const newSchool = e.target.value;
                                                                                          instNewEd[idx] = {...ed, ["school"]: newSchool };
                                                                                          setNewEducation(instNewEd);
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
                                                                                          const instNewEd = [...newEducation];
                                                                                          const newDeg = e.target.value;
                                                                                          instNewEd[idx] = {...ed, ["degree"]: newDeg };
                                                                                          setNewEducation(instNewEd);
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
                                                                                               const instNewEd = [...newEducation];
                                                                                               const newCollege = e.target.value;
                                                                                               instNewEd[idx] = {...ed, ["college"]: newCollege };
                                                                                               setNewEducation(instNewEd);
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
                                                                                     En cours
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
                                   {pfSection === "projects" && (
                                        <div className=' w-full h-full flex flex-col justify-start items-start gap-3 bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-2 ' >
                                             <div className=' relative w-full flex flex-row  justify-between items-center gap-3  ' >
                                                  <button type='button' className=' shrink-0 text-center text-[14px] font-medium text-krono-emerald-500/70 hover:text-krono-emerald-500/80 bg-krono-emerald-500/20 hover:bg-krono-emerald-500/25 rounded-lg border border-transparent hover:border-krono-emerald-500/85 pb-1 px-2 cursor-pointer button ' 
                                                       onClick={()=>{
                                                            const newProjectId = crypto.randomUUID(); // Générer un ID unique pour le projet temporaire
                                                            setNewProjects(prev=> Array.isArray(prev) 
                                                                 ? [{"keyId": newProjectId, title:`Projet n° ${newProjects.length + 1}`, description:"", coverImage:[], gallery:[], link:"", skills:[], participants:[], start_date:null, end_date:null, is_current:false, docsSup:[]}, ...prev] 
                                                                 : [{"keyId": newProjectId, title:`Projet n° ${newProjects.length + 1}`, description:"", coverImage:[], gallery:[], link:"", skills:[], participants:[], start_date:null, end_date:null, is_current:false, docsSup:[]}]
                                                            );
                                                            setIsOpen(prev => ({...prev, [`${newProjectId}`]: false}));
                                                            
                                                       }}
                                                       disabled={loading}
                                                       style={
                                                            loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                       }
                                                  >
                                                       <span className='text-xl'>+</span> Nouveau
                                                  </button>

                                                  <Vault
                                                       children={projects}
                                                       selected={addedPrevProjects}
                                                       setSelected={setAddedPrevProjects}
                                                  />
                                             </div>
                                             
                                             <div className=' w-full h-[85%] px-2 mt-1 flex flex-col justify-start items-center gap-4 overflow-auto snap-y snap-mandatory ' >
                                                  {addedPrevProjects.length > 0 && addedPrevProjects.map((proj, i)=>( 
                                                       <div key={`${proj.id}_${i}`}
                                                            className=' shrink-0 w-full flex flex-row justify-between items-center bg-krono-navy-700/50 p-1.5 rounded-lg border-[1.3px] border-krono-navy-700/90 ' 
                                                       >
                                                            <div className=' flex flex-row justify-center items-center gap-4 ' >
                                                                 {/* <GripVertical size={16} strokeWidth={2} className=' cursor-grab ' /> */}

                                                                 <div className=' flex flex-row justify-center items-center gap-2 text-[14px] font-medium  '
                                                                      onClick={()=>{}}
                                                                 >Projet: {proj.title}
                                                                 </div>                                                                                     
                                                            </div>

                                                            <button 
                                                                 type='button'
                                                                 className=' rounded-lg p-1 text-red-400/75 bg-red-400/25 hover:bg-red-400/35 border-[1.3px] border-transparent hover:border-red-400/35 cursor-pointer buttton ' 
                                                                 onClick={()=>{
                                                                      const instAddedPrevPrj = [...addedPrevProjects];
                                                                      const NewInstAddedPrevPrj = instAddedPrevPrj.filter((p) => p !== proj && p.id !== proj.id );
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

                                                  {newProjects && newProjects.map((prj, idx)=>{
                                                       const keyId = prj.keyId;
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
                                                                 className=' shrink-0 w-full flex flex-col justify-start items-start gap-3 bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700/90 p-1.5 rounded-lg overflow-auto ' 
                                                            >
                                                                 <div className=' shrink-0 w-full flex flex-row justify-between items-center pb-1 border-b-[1.3px] border-b-krono-navy-700/90 ' >
                                                                      <div className=' flex flex-row justify-center items-center gap-4 ' >
                                                                           {/* <GripVertical size={16} strokeWidth={2} className=' cursor-grab ' /> */}

                                                                           <div className=' flex flex-row justify-center items-center gap-2 cursor-pointer button '
                                                                                onClick={(e)=>{
                                                                                     setIsOpen(prev => ({...prev, [prj.keyId]: prev[prj.keyId] !== undefined ? !prev[prj.keyId] : true}));
                                                                                     // (e.currentTarget.lastChild as HTMLElement).classList.toggle("rotate-180")
                                                                                }}
                                                                                style={
                                                                                     loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                }
                                                                           >
                                                                                <div className=' text-[14px] font-medium ' >Projet: {title}</div>
                                                                                <ChevronDown size={20} strokeWidth={2} className={`ml-5 transition-all duration-300 ${isOpen[prj.keyId] ? " rotate-180 " : " rotate-0 "}`} />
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
                                                                                const NewInstNewPrj = instNewPrj.filter((p) => p !== prj && p.keyId !== prj.keyId );
                                                                                setNewProjects(NewInstNewPrj);
                                                                           }}
                                                                      >
                                                                           <Trash size={18} strokeWidth={1.5} />
                                                                      </button>
                                                                 </div>

                                                                 {isOpen[prj.keyId] && (
                                                                      <div className=' shrink-0 slide-bottom relative w-full grid md:grid-cols-2 max-md:grid-cols-1 gap-6 text-[16px] '
                                                                           // style={{scrollbarWidth: "none"}}
                                                                      >
                                                                           <label htmlFor='projectName' 
                                                                                className=' md:col-span-2 md:col-start-1 font-medium'>
                                                                                <div className=' pl-1 mb-0.5 text-[13px] '>Nom du projet</div>
                                                                                     <input 
                                                                                          type='text' 
                                                                                          id='projectName' 
                                                                                          placeholder='Projet 402...'
                                                                                          className=' w-full text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                          value={title}
                                                                                          onChange={(e) => {
                                                                                               const instNewPrj = [...newProjects];
                                                                                               const newTitle = e.target.value;
                                                                                               instNewPrj[idx] = {...prj, ["title"]: newTitle };
                                                                                               setNewProjects(instNewPrj);
                                                                                          }}
                                                                                          disabled={loading}
                                                                                          style={
                                                                                               loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                          }
                                                                                     />
                                                                           </label>                    

                                                                           <label htmlFor='projectDescription' 
                                                                                className=' md:col-span-2 md:col-start-1 font-medium'>
                                                                                <div className=' pl-1 mb-0.5 text-[13px] '>Description</div>
                                                                                <textarea 
                                                                                     id='projectDescription' 
                                                                                     placeholder='Décrivez le projet...'
                                                                                     className=' w-full text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                     // rows={5} 
                                                                                     value={description}
                                                                                     onChange={(e) => {
                                                                                          const instNewPrj = [...newProjects];
                                                                                          const newDesc = e.target.value;
                                                                                          instNewPrj[idx] = {...prj, ["description"]: newDesc };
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

                                                                           <DragAndDrop
                                                                                className=' md:col-span-2 md:col-start-1 text-[13px] font-medium w[15vw] h-[10rem] flex flex-col items-center justify-center gap-4 border-[1.5px] border-dashed border-krono-gray-500/10 rounded-xl p-2 cursor-pointer hover:border-krono-gray-500/30 transition-all duration-300 ease '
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
                                                                                               ?(                        
                                                                                                    <div className=" flex flex-row justify-center items-center gap-4">
                                                                                                    {coverImage.map((file: File, index: number) => (
                                                                                                         <div key={`${file.name}_${index}`} className=" relative flex flex-col justify-center items-center gap-1">
                                                                                                              <img 
                                                                                                                   src={URL.createObjectURL(file)} 
                                                                                                                   alt={file.name} 
                                                                                                                   width={550}
                                                                                                                   height={0}
                                                                                                                   className=" w-20 h-20 object-cover rounded-lg border-[1.4px] border-amber-400/75 " 
                                                                                                              />
                                                                                                              <button type='button' 
                                                                                                                   className=' absolute -top-1.5 -right-1.5 text-red-300/90 hover:text-red-400 bg-red-500/40 rounded-full cursor-pointer hover:scale-108 hover:rotate-90 transition-all duration-250 ease '
                                                                                                                   onClick={(e)=>{
                                                                                                                        const newcoverImage = coverImage.filter((c_file: File) => c_file !== file );
                                                                                                                        setCoverImage(newcoverImage);
                                                                                                                   }} 
                                                                                                                   disabled={loading}
                                                                                                                   style={
                                                                                                                        loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                                                   } 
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
                                                                           {/* <div className={` md:col-span-1 md:col-start-2 flex flex-col justify-start items-center gap-2 ${coverImage.length > 0 ? "border-krono-navy-700/95" : "border-krono-navy-700/55"} border-[1.3px] rounded-2xl p-1.5 `}>
                                                                                <div className=" w-full ">
                                                                                     <div className={` w-full text-start ${coverImage.length > 0 ? "text-amber-400/90" : "text-amber-400/50"} text-[10px] font-medium uppercase `}>Image sélectionnée</div>
                                                                                     
                                                                                </div>
                                                                           </div>                     */}

                                                                           <DragAndDrop
                                                                                className=' md:col-span-2 md:col-start-1 text-[13px] font-medium w[15vw] h-[10rem] flex flex-col items-center justify-center gap-4 border-[1.5px] border-dashed border-krono-gray-500/10 rounded-xl p-2 cursor-pointer hover:border-krono-gray-500/30 transition-all duration-300 ease '
                                                                                id='setGallery'
                                                                                multiple={true}
                                                                                accept="image/*"
                                                                                maxSize={3.5}
                                                                                onFilesSelected={setGallery}
                                                                                filesSelected={gallery} 
                                                                                content={
                                                                                     <div className=" w-full flex flex-col justify-center items-center gap-4 p-2 " >
                                                                                          {gallery.length > 0 
                                                                                               ? (                          
                                                                                                    <div className=" w-full flex flex-row justify-start items-center gap-4 p-1.25 overflow-auto snap-x snap-mandatory ">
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
                                                                                                              <button type='button' 
                                                                                                                   className=' absolute -top-1.5 -right-1.5 text-red-300/90 hover:text-red-400 bg-red-500/40 rounded-full cursor-pointer hover:scale-108 hover:rotate-90 transition-all duration-250 ease '
                                                                                                                   onClick={(e)=>{
                                                                                                                        const newGallery = gallery.filter((c_file: File) => c_file !== file );
                                                                                                                        setGallery(newGallery);
                                                                                                                   }}
                                                                                                                   disabled={loading}
                                                                                                                   style={
                                                                                                                        loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                                                   } 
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
                                                                           {/* <div className={` md:col-span-1 md:col-start-2 flex flex-col justify-start items-center gap-2 ${gallery.length > 0 ? "border-krono-navy-700/95" : "border-krono-navy-700/55"} border-[1.3px] rounded-2xl p-1.5 `}>
                                                                                <div className=" w-full flex flex-col justify-center gap-3">
                                                                                     <div className={` w-full text-start ${gallery.length > 0 ? "text-amber-400/90" : "text-amber-400/50"} text-[10px] font-medium uppercase `}>Images sélectionnées</div>
                                                                                     
                                                                                </div>
                                                                           </div>                     */}

                                                                           <label htmlFor='projectLink' className='text-[15px] font-medium'>
                                                                                <div className=' pl-1 mb-0.5 text-[13px] '>Lien du projet</div>
                                                                                <input 
                                                                                     type="text" 
                                                                                     id="projectLink"
                                                                                     className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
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
                                                                                
                                                                                {/* <div className=' flex justify-between items-center gap-4 font-medium w-full text-[15px] focus:border-krono-navy-700/95 border-[1.8px] border-krono-navy-700/60 p-1.5 rounded-xl button cursor-pointer '
                                                                                     onClick={()=>{
                                                                                          setIsOpenRM(prev => ({...prev, [prj.keyId]: prev[prj.keyId] !== undefined ? !prev[prj.keyId] : true}));
                                                                                     }}                                                                                                         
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
                                                                                          <ChevronDown size={20} strokeWidth={1.5} className={`transition-all duration-300 ${isOpenRM[prj.keyId] ? " rotate-180 " : " rotate-0 "}`} />
                                                                                          <CalendarDays size={22} strokeWidth={1.5} className=' shrink-0' />
                                                                                     </div>
                                                                                     
                                                                                </div>
                                                                                
                                                                                {isOpenRM[prj.keyId] && (
                                                                                     <div className=' absolute mt-1 top-full right-1/2 translate-x-1/2 z-10 ' >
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
                                                                                className={` md:col-span-2 md:col-start-1 flex flex-col justify-start items-center gap-3 text-[16px] font-medium `}
                                                                           >
                                                                                <div className=' pl-1 mb-0.5 text-[13px] '>Compétences Utilisées/obtenues</div>

                                                                                <div className={` w-full border-[1.8px] ${projectSkills.length > 0? "border-krono-navy-700/80" : "border-krono-navy-700/55"} p-3 rounded-2xl `}>
                                                                                     <div className={` w-full flex flex-row flex-wrap justify-start items-start gap-2.5 `}>
                                                                                          {projectSkills.length > 0 && projectSkills.map((s:string, index:number) => (
                                                                                               <div key={`${s}_${index}`} 
                                                                                                    className=" flex flex-row justify-center items-center gap-1.5 text-[12px] bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-full px-2 py-1 ">
                                                                                                    <div>{s}</div>
                                                                                                    <button type="button"
                                                                                                         className=' text-red-400/65 bg-none hover:text-red-400/95 hover:shadow hover:shadow-red-500/75 cursor-pointer button '
                                                                                                         onClick={(e)=>{
                                                                                                              const newSkills = projectSkills.filter((sk:string) => sk !== s );
                                                                                                              const instNewPrj = [...newProjects];
                                                                                                              instNewPrj[idx] = { ...prj, "skills": newSkills };
                                                                                                              setNewProjects(instNewPrj);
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
                                                                                               id="projectSkills"
                                                                                               placeholder='Canva...'
                                                                                               className=' w-62 max-md:w-42 text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                               value={currentSkill}
                                                                                               onChange={(e) => setCurrentSkill(e.target.value)} 
                                                                                               onKeyPress={(e) => {
                                                                                                    if (e.key === "Enter") {
                                                                                                         e.preventDefault();
                                                                                                         if (currentSkill.trim() === "") return;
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
                                                                                                    if (currentSkill.trim() === "") return;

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
                                                                                className=' md:col-span-2 md:col-start-1 flex flex-col justify-start items-center gap-3 text-[16px] font-medium'
                                                                           >
                                                                                <div className=' w-full pl-1 mb-0.5 text-center text-[13px] '>Personnes ayant participé au projet</div>
                                                                                
                                                                                <div className={` w-full border-[1.8px] ${participants.length > 0 ? "border-krono-navy-700/80" : "border-krono-navy-700/50"} p-3 rounded-2xl `}>
                                                                                     <div className={` w-full flex flex-row flex-wrap justify-start items-start gap-2.5 `}>
                                                                                          {participants.length > 0 && participants.map((ptp:string, index:number) => (
                                                                                               <div key={`${ptp}_${index}`} 
                                                                                                    className=" flex flex-row justify-center items-center gap-1.5 text-[12px] bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-full px-2 py-1 ">
                                                                                                    <div>{ptp.trim()}</div>
                                                                                                    <button type="button"
                                                                                                         className=' text-red-400/65 bg-none hover:text-red-400/95 hover:shadow hover:shadow-red-500/75 cursor-pointer button '
                                                                                                         onClick={(e)=>{
                                                                                                              const newParticants = participants.filter((c_p:string) => c_p !== ptp );
                                                                                                              const instNewPrj = [...newProjects];
                                                                                                              instNewPrj[idx] = { ...prj, "participants": newParticants };
                                                                                                              setNewProjects(instNewPrj);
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

                                                                                     <div className='  w-full flex flex-row justify-end items-center gap-3 mt-4 '>
                                                                                          <input 
                                                                                               type="text" 
                                                                                               id="projectParticipants"
                                                                                               placeholder='Klaus Mikaelson...'
                                                                                               className=' w-62 max-md:w-42 text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                                                                               value={currentParticipant}
                                                                                               onChange={(e) => setCurrentParticipant(e.target.value)}  
                                                                                               onKeyPress={(e) => {
                                                                                                    if (e.key === "Enter") {
                                                                                                         e.preventDefault();
                                                                                                         if (currentParticipant.trim() === "") return;
                                                                                                         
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
                                                                                                    if (currentParticipant.trim() ==="" ) return;
                                                                                                    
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
                                                                                className=' md:col-span-2 md:col-start-1 text-[13px] font-medium w[15vw] h-[10rem] flex flex-col items-center justify-center gap-4 border-[1.5px] border-dashed border-krono-gray-500/10 rounded-xl p-2 cursor-pointer hover:border-krono-gray-500/30 transition-all duration-300 ease '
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
                                                                                               ?(                          
                                                                                                    <div className=" w-full flex flex-row flex-wrap justify-start items-center gap-2 ">
                                                                                                         {docsSup.map((file: File, index: number) => (
                                                                                                              <div key={`${file.name}_${index}`} className=" flex flex-row justify-center items-center gap-1.5 text-start text-[12px] bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-full px-2 py-1 ">
                                                                                                                   <div>{file.name.length > 18 ? `${file.name.slice(0, 12)}...` : file.name}</div>
                                                                                                                   
                                                                                                                   <button type='button' 
                                                                                                                        className=' text-red-300/90 hover:text-red-400 bg-red-500/40 rounded-full cursor-pointer hover:scale-108 hover:rotate-90 transition-all duration-250 ease '
                                                                                                                        disabled={loading}
                                                                                                                        style={
                                                                                                                             loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                                                        }
                                                                                                                        onClick={(e)=>{
                                                                                                                             const newDocs = docsSup.filter((doc: File) => doc.name !== file.name );
                                                                                                                             docsSup = newDocs;
                                                                                                                             setDocsSup(newDocs);
                                                                                                                        }}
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
                                                                           {/* <div className={` md:col-span-1 md:col-start-2 flex flex-col justify-start items-center gap-2 ${docsSup.length > 0 ? "border-krono-navy-700/95" : "border-krono-navy-700/55"} border-[1.3px] rounded-2xl p-1.5 `}>
                                                                                <div className='w-full' >
                                                                                     <div className={` w-full text-start ${docsSup.length > 0 ? "text-amber-400/90" : "text-amber-400/50"} text-[10px] font-medium uppercase `}>Documents sélectionnés</div>
                                                                                     
                                                                                </div>
                                                                           </div> */}
                                                                      </div>
                                                                 )}
                                                            </div>                                                                      
                                                       )
                                                  })}
                                             </div>                                                       
                                        </div>
                                   )}
                                   {pfSection === "style" && (
                                        <div className=' w-full hfull grid md:grid-cols-2 grid-cols-1 gap-8 justify-start items-start max-md:justify-center bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-2 '>
                                             <div className=' w[55%] max-md:w-full h-[8rem] flex flex-col gap-8 p-2 bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700/90 rounded-2xl ' >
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
                                                       <div>Structure du Portfolio</div>
                                                  </div>

                                                  <Select 
                                                       values={[...PortfolioStructureList]}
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
                                                       )})}
                                                  </div>
                                             </div>
                                        </div>
                                   )}
                                   {pfSection === "status" && (
                                        <div className='w-full h-full flex flex-col gap-4 justify-between items-start' >
                                             <div className=' w-full hfull flex flex-col gap-4 justify-start items-start bg-krono-navy-700/62 backdrop-blur-[1px] border-[1.3px] border-krono-navy-700/90 rounded-2xl p-2 '>
                                                  <div className=' shrink-0 w-full flex flex-col gap-3  ' >
                                                       <div className=' flex flex-row text-center justify-start items-center gap-2 text-krono-white text-[16px] '>
                                                            <Shield size={18} strokeWidth={1.3} className=' text-krono-violet-500' />
                                                            <div>Status du portfolio</div>
                                                       </div>

                                                       <div>Choisissez un status de publication pour votre portfolio</div>
                                                  </div>

                                                  <div className=' shrink-0 w-full flex flex-col justify-center items-center gap-4 p-px ' >
                                                       <Toggle
                                                            checked={infos.isPublic}
                                                            onChange={(checked) => {
                                                                 setInfos({...infos, ["isPublic"]:checked})
                                                            }}
                                                            disabled={loading}
                                                       />
                                                       {infos.isPublic
                                                            ? <span className=' flex gap-2 p-1.5 justify-start items-center text-[18px] text-center ' >Public <EyeIcon size={24} strokeWidth={1.5} className='rounded-xl backdrop-blur-sm border-[1.5px]border-cyan-400/75 text-cyan-400/75 ' /></span>
                                                            : <span className=' flex gap-2 p-1.5 justify-start items-center text-[18px] text-center ' >Privé <EyeOff size={24} strokeWidth={1.5} className='rounded-xl backdrop-blur-sm border-[1.5px]border-cyan-400/75 text-cyan-400/75 ' /></span>
                                                       } 
                                                  </div>
                                             </div>
                                             
                                             <div className=' shrink-0 w-full flex flex-row justify-end items-center gap-3 text-[14px]'>
                                                  <button type='button' className='bg-amber-500/20 hover:bg-amber-500/35 border-[1.3px] border-transparent hover:border-amber-500/75 text-amber-400/75 hover:text-amber-400/95 font-semibold p-1.5 rounded-lg cursor-pointer button '
                                                       onClick={()=>{
                                                            handlePfClose();
                                                            router.push(`/spaces/${spaceId}`)
                                                       }}
                                                       disabled={loading}
                                                  >
                                                       Annuler
                                                  </button>

                                                  <button type="submit" 
                                                       className=" flex justify-center items-center gap-1 w[65%] bg-green-500/25 hover:bg-green-500/35 border-[1.3px] border-transparent hover:border-green-500/75 text-white font-semibold p-1.5 rounded-lg cursor-pointer button "
                                                       disabled={loading}
                                                  >
                                                       <Save size={16} strokeWidth={1.3} />  Enregistrer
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

export default page
