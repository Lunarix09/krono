"use client";

import { useAuth } from '@/hooks/useAuth';
import { createProjectAssetById, deleteProjectAssetById, updateProjectAssetById } from '@/utils/projects_assets';
import React from 'react'
import { toast } from 'react-toastify';
import Modal from '../Modal';
import { ArrowRight, CalendarDays, ChevronDown, Files, FileUp, GalleryHorizontal, ImageIcon, ImageUp, PencilLine, Plus, Save, Trash, X } from 'lucide-react';
import DragAndDrop from '../DragAndDrop';
import { RangeMonths } from '../RangeMonths';
import { createProjectsById, deleteProjectById, projectData, updateProjectById } from '@/utils/projects';

interface ProjectsProps {
  isCreate:boolean,
  isUpdate:boolean,
  isDelete:boolean,
  projectAssets:Record<string, any>[],
  project?:Record<string, any>,
  getProjects:()=>void,
  getProjectAssets:()=>void,
  triggerContent?:React.ReactNode;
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

const Project:React.FC<ProjectsProps> = ({
     isCreate,
     isUpdate,
     isDelete,
     projectAssets,
     project,
     getProjects,         
     getProjectAssets, 
     triggerContent        
}) => {
     const [loading, setLoading] = React.useState<boolean>(false);
     const [isOpen, setIsOpen] = React.useState<Record<string, boolean>>({});
     const [openDeleteModal, setOpenDeleteModal] = React.useState<boolean>(false);
     const [openUpdateModal, setOpenUpdateModal] = React.useState<boolean>(false);
     const [openCreateModal, setOpenCreateModal] = React.useState<boolean>(false);
     const [isOpenRM, setIsOpenRM] = React.useState<Record<string, boolean>>({});

     const { user, isAuthenticated, isLoading, role } = useAuth();       
     const fmtMonth = (d: Date | null | undefined): string | undefined =>{
          const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
          
          if (!d) return undefined;

          const date = typeof d === "string" ? new Date(d) : d;
          if (Number.isNaN(date.getTime())) return undefined;

          return capitalize(date.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }));   
     }
     const maxUploadSizeMB = 3.5;
     const maxUploadFiles = 5;
     const [currentSkill, setCurrentSkill] = React.useState<string>("");
     const [currentParticipant, setCurrentParticipant] = React.useState<string>("");  
     const [newProjects, setNewProjects] = React.useState<Record<string, any>>({title:"", description:"", coverImage:[], gallery:[], link:"", skills:[], participants:[], start_date:null, end_date:null, is_current:false, docsSup:[], newDocsSup:[]});

     const createUpdateProjectAsset = async (url: string, type: string, role:string, order?: number, id?: string) => {
          try {
               if (!id){
                    const resp = await createProjectAssetById({ asset_url: url, type: type, role: role, order: order });
                    return resp;
               }
               const resp = updateProjectAssetById(id, { asset_url: url, type: type, role: role, order: order });
               return resp;
          } catch (error) {
               console.error("Error creating/updating project asset:", error);
               throw new Error("Failed to create/update project asset");
          }   
     };
     const deleteProjectAsset = async (userId:string, assetId: string) => {
          try {
               const resp = await deleteProjectAssetById(userId, assetId);

          } catch (error) {
               console.error("Error deleting project asset:", error);
               throw new Error("Failed to delete project asset");
          }
     }

     const handleClose = () =>{
          setNewProjects({});
          setCurrentParticipant("");
          setCurrentSkill("");
          setOpenCreateModal(false);
          setOpenDeleteModal(false);
          setOpenUpdateModal(false);
     }

     // Fonction helper pour convertir les fichiers en base64
     const convertFilesToBase64 = async (files: File[]) => {
          return Promise.all(files.map(async (file) => ({
               name: file.name,
               type: file.type,
               data: await new Promise<string>((resolve) => {
               const reader = new FileReader();
               reader.onload = () => resolve(reader.result as string);
               reader.readAsDataURL(file);
               })
          }))
     )};
     const urlToFile = async (url: string, fileName: string = 'image'): Promise<File> => {
          const response = await fetch(url);
          const blob = await response.blob();
          return new File([blob], fileName, { type: blob.type });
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
     }

     const createUpdateProject = async (projectId?: string) => {
          setLoading(true);
          const isCreateMode = !projectId;
          const loadingToast = toast.loading("Veuillez patienter...");

          const isFile = (v: any): v is File => v instanceof File;
          const getFileItems = (v: any) => (Array.isArray(v) ? v.filter(isFile) : []);

          try {
               // validation minimale en création
               if (isCreateMode && (!newProjects.title?.trim() || !newProjects.description?.trim())) {
                    toast.error("Veuillez remplir le titre et la description");
                    return;
               }

               // 1) Préparer listes de fichiers réels à uploader (ne pas toucher aux URLs/id existants)
               let coverFiles = getFileItems(newProjects.coverImage);
               let galleryFiles = getFileItems(newProjects.gallery);
               let docsFiles = getFileItems(newProjects.docsSup);

               // 2) Supprimer les anciens assets si les fichiers ont changé (comparaison par nom de fichier)
               const oldCoverImage = !isCreateMode 
                    ? projectAssets.find((asset) => asset.id === newProjects.coverImageId && asset.role === "coverImage") 
                    : undefined;
               if (!isCreateMode && coverFiles.length > 0 && oldCoverImage?.id) {
                    const oldCoverName = typeof oldCoverImage.asset_url === "string"
                         ? oldCoverImage.asset_url.split("/").pop()
                         : undefined;
                    if (oldCoverName && coverFiles[0].name !== oldCoverName) {
                         await deleteProjectAsset(user!.id, oldCoverImage?.id); 
                    }else{
                         coverFiles = []; // Si le fichier est le même, ne pas uploader 
                    }          
               }

               let galleryAssetIds: string[] | undefined = undefined;
               const oldGalleryImages = !isCreateMode 
                    ? projectAssets.filter((asset) => newProjects.galleryImagesId?.includes(asset.id) && asset.role === "galleryImage") 
                    : [];
               const remainingGalleryFiles = [...galleryFiles];
               const galleryImageIdToDelete: string[] = [];
               oldGalleryImages?.forEach((asset) => {
                    const oldImageName = typeof asset.asset_url === "string"
                         ? asset.asset_url.split("/").pop()
                         : undefined;
                    if (!isCreateMode && remainingGalleryFiles.length > 0 && oldImageName) {
                         const matchIndex = remainingGalleryFiles.findIndex((file) => file.name === oldImageName);
                         if (matchIndex !== -1) {
                              // s'il existe un fichier dont le nom correspond à l'ancien asset, on le garde et on ajoute son id à la liste des assets à conserver
                              galleryAssetIds = [...(galleryAssetIds || []), asset.id];
                              
                              // Ensuite si on a trouvé un match, on le retire de la liste des fichiers à uploader pour éviter de le ré-uploader
                              remainingGalleryFiles.splice(matchIndex, 1);
                         } else {
                              // les anciens supprimés: on ajoute l'id de l'ancien asset à la liste des assets à supprimer
                              galleryImageIdToDelete.push(asset.id);
                         }
                    }
               });

               galleryFiles = remainingGalleryFiles;
               if(!isCreateMode && oldGalleryImages.length > 0 && galleryImageIdToDelete.length > 0 ) {
                    await Promise.all(galleryImageIdToDelete.map((id) => deleteProjectAsset(user!.id, id)));
               } 
          
               let docsAssetIds: string[] | undefined = undefined;
               const oldDocsSupAssets = !isCreateMode
                    ? projectAssets.filter((asset) => newProjects.docsSupId?.includes(asset.id) && asset.role === "documentation")
                    : [];
               const remainingDocsFiles = [...docsFiles];
               const docsSupIdsToDelete: string[] = [];
               oldDocsSupAssets.forEach((asset) => {
                    const oldDocName = typeof asset.asset_url === "string"
                         ? asset.asset_url.split("/").pop()
                         : undefined;

                    if (!isCreateMode && remainingDocsFiles.length > 0 && oldDocName) {
                         const matchIndex = remainingDocsFiles.findIndex((file) => file.name === oldDocName);
                         if (matchIndex !== -1) {
                              docsAssetIds = [...(docsAssetIds || []), asset.id];
                              remainingDocsFiles.splice(matchIndex, 1);
                         } else {
                              docsSupIdsToDelete.push(asset.id);
                         }
                    }
               });

               docsFiles = remainingDocsFiles;
               if(!isCreateMode && oldDocsSupAssets.length > 0 && docsSupIdsToDelete.length > 0) {
                    await Promise.all(docsSupIdsToDelete.map((id) => deleteProjectAsset(user!.id, id)));
               } 

               // 3) Uploader uniquement les fichiers réels (parallèle possible)
               const [uploadedCoverUrls, uploadedGalleryUrls, uploadedDocsUrls] = await Promise.all([
                    coverFiles.length > 0 ? uploadFiles(coverFiles) : Promise.resolve<string[]>([]),
                    galleryFiles.length > 0 ? uploadFiles(galleryFiles) : Promise.resolve<string[]>([]),
                    docsFiles.length > 0 ? uploadFiles(docsFiles) : Promise.resolve<string[]>([]),
               ]);

               // 3) Créer assets DB pour chaque URL uploadée (ou réutiliser si déjà présent)
               // cover -> un seul asset attendu
               let coverAssetId: string | undefined = undefined;
               if (uploadedCoverUrls.length > 0) {
                    const created = await createUpdateProjectAsset(uploadedCoverUrls, "image", "coverImage", 0);
                    coverAssetId = created.data;
               } else if (!isCreateMode) {
                    // tenter de réutiliser l'id existant si présent dans l'état
                    coverAssetId = newProjects.coverImageId || undefined;
               } else {
                    coverAssetId = undefined;
               }  

               // gallery -> potentiellement plusieurs assets               
               if (uploadedGalleryUrls.length > 0) {
                    const galleryAssets = await Promise.all(uploadedGalleryUrls.map((url:string, idx:number) =>
                         createUpdateProjectAsset(url, "image", "galleryImage", idx)
                    ));
                    const ids = Array.isArray(galleryAssets) ? [...galleryAssets.map(a => a.data)] : []
                    galleryAssetIds = [...(galleryAssetIds || []), ...ids]; // filtrer boolean permet de ne garder que les id valides
               
               } else if (!isCreateMode) {
                    galleryAssetIds = newProjects.galleryImagesId || undefined;
               }

               // docs -> plusieurs assets de type document
               if (uploadedDocsUrls.length > 0) {
                    const docsAssets = await Promise.all(uploadedDocsUrls.map((url:string, idx:number) =>
                         createUpdateProjectAsset(url, "document", "documentation", idx)
                    ));
                    const ids = docsAssets ? [...docsAssets.map(a => a.data)] : []
                    docsAssetIds = [...(docsAssetIds || []), ...ids];
               } else if (!isCreateMode) {
                    docsAssetIds = newProjects.docsSupId || undefined;
               }

               // 4) Construire le payload pour l'API (fusionne valeurs existantes quand nécessaire)
               const payload: projectData = {
                    title: newProjects.title,
                    description: newProjects.description,
                    coverImageId: coverAssetId ?? newProjects.coverImageId ?? undefined,
                    link: newProjects.link ?? undefined,
                    skills: newProjects.skills ?? [],
                    period: `${newProjects.start_date ? fmtMonth(newProjects.start_date) : "----"} → ${newProjects.end_date !== null ? fmtMonth(newProjects.end_date) : newProjects.is_current ? "En cours" : "----"}`,
                    start_date: newProjects.start_date ?? undefined,
                    end_date: newProjects.end_date ?? undefined,
                    galleryImagesId: galleryAssetIds || newProjects.galleryImagesId || undefined,
                    participants: newProjects.participants ?? undefined,
                    docsSupId: docsAssetIds || newProjects.docsSupId || undefined
               };

               // 5) Appel API création / mise à jour
               let resp;
                    if (isCreateMode) {
                    resp = await createProjectsById(payload);
               } else {
                    resp = await updateProjectById(projectId, payload);
               }

               // 6) Résultat et rafraîchissement
               if (resp.data) {
                    toast.update(loadingToast, { 
                         render: isCreateMode ? "Projet créé avec succès !" : "Projet mis à jour avec succès !", 
                         type: "success", 
                         isLoading: false, 
                         autoClose: 3000 
                    });
               
               } else {
                    throw new Error("Erreur lors de l'opération sur le projet");
               }
          } catch (err: any) {
               console.error("createUpdateProject error:", err);
               toast.update(loadingToast, { 
                    render: err?.message || "Une erreur est survenue. Veuillez réessayer.", 
                    type: "error", 
                    isLoading: false, 
                    autoClose: 3000 
               });
               
          } finally {
               handleClose();
               getProjects();
               getProjectAssets();
               setLoading(false);
          }
     };
     
     const deleteProject = async (projectId: string) => {
          setLoading(true);
          const loadingToast = toast.loading("Suppression en cours...");

          try {      
               
               await deleteProjectById(projectId);
               
               toast.update(loadingToast, { 
                    render: "Projet supprimé avec succès", 
                    type: "success", 
                    isLoading: false, 
                    autoClose: 3000 
               });

               handleClose();
          } catch (error : any) {
                    console.error("Error deleting project \n",error);
                    toast.update(loadingToast, { 
                         render: error.message || "Erreur lors de la suppression du projet", 
                         type: "error", 
                         isLoading: false, 
                         autoClose: 3000 
                    });

          } finally {
               getProjectAssets();
               getProjects();
               setLoading(false);
          }
     };
          
     React.useEffect(() => {
          const handleShowRangeMonths = ():void => {
               document.addEventListener("click", (e) => {
                    const isRangeMonthsContainer = (e.target as HTMLElement).closest(".rangeMonthsContainer");
                    const isRangeMonthsContent = (e.target as HTMLElement).closest(".rangeMonths");
                    if (!isRangeMonthsContainer && !isRangeMonthsContent) {
                         setIsOpenRM(prev => 
                              Object.keys(prev).reduce<Record<string, boolean>>(
                                   (acc, key) => ({ ...acc, [key]: false }),{}
                              )
                         );
                    }
               });
          };

          handleShowRangeMonths();

          return () => {
               document.removeEventListener("click", handleShowRangeMonths);
          };
     },[]);

  
     if (isCreate) {

          return (
               <Modal
                    buttonClassName=''
                    buttonContent ={
                         triggerContent 
                         ? (
                              <div
                                   onClick={()=>{
                                        const newProjectId = crypto.randomUUID(); // Générer un ID unique pour le projet temporaire
                                        setNewProjects({"keyId": newProjectId, title:`Projet`, description:"", coverImage:[], gallery:[], link:"", skills:[], participants:[], start_date:null, end_date:null, is_current:false, docsSup:[]});
                                        setIsOpen(prev => ({...prev, [`${newProjectId}`]: false}));
                                   }}
                              >
                                   {triggerContent}
                              </div>
                         )
                         :(
                              <button 
                                   className=' flex justify-center items-center gap-1 text-[14px] text-center font-medium text-krono-emerald-500/70 hover:text-krono-emerald-500/80 bg-krono-emerald-500/20 hover:bg-krono-emerald-500/25 rounded-lg border-[1.3px] border-transparent hover:border-krono-emerald-500/85 px-3 py-1.5 cursor-pointer active:translate-y-0.5 transition-all '
                                   onClick={()=>{
                                        const newProjectId = crypto.randomUUID(); // Générer un ID unique pour le projet temporaire
                                        setNewProjects({"keyId": newProjectId, title:`Projet`, description:"", coverImage:[], gallery:[], link:"", skills:[], participants:[], start_date:null, end_date:null, is_current:false, docsSup:[]});
                                        setIsOpen(prev => ({...prev, [`${newProjectId}`]: false}));
                                   }}
                              >
                                   <Plus size={16} strokeWidth={2.5} /> Projet
                              </button>
                         )
                    }
                    modalBackgroundActions={handleClose}
                    isOpen={openCreateModal}
                    setIsOpen={setOpenCreateModal}
               >
               <div className=' w-[65vw] h-[75vh] max-md:w-[90vw] max-md:h-[70vh] flex flex-col justify-start items-center gap-3 p-4 bg-krono-navy-1000/10 backdrop-blur-sm text-krono-gray-200 border-[1.5px] border-krono-navy-700/90 rounded-2xl overflow-auto snap-y snap-mandatory'
                    // style={{scrollbarWidth: "none"}}
               >
                    <div className=' text-center text-[16px] text-amber-500/90 w-full font-medium '>Créer un nouveau projet 👋</div>

                    <form
                         onSubmit={(e)=>{
                              e.preventDefault();
                              createUpdateProject();
                         }}
                         className='relative w-full grid md:grid-cols-2 max-md:grid-cols-1 gap-6 text-[16px] '
                         style={{scrollbarWidth: "none"}}
                    >
                         <label htmlFor='projectName' 
                         className=' md:col-span-2 md:col-start-1 '
                         >
                              <div className=' pl-1 mb-0.5 text-[13px] '>Nom du projet</div>
                              <input 
                                   type='text' 
                                   id='projectName' 
                                   placeholder='Projet 402...'
                                   className=' w-full text-[15px] font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                   value={newProjects.title || ""}
                                   onChange={(e) => {
                                   const instNewPrj = {...newProjects};
                                   const newTitle = e.target.value;
                                   instNewPrj.title = newTitle;
                                   setNewProjects(instNewPrj);
                                   }}
                                   disabled={loading}
                                   style={
                                   loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                   }
                              />
                         </label>                    

                         <label htmlFor='projectDescription' 
                              className=' md:col-span-2 md:col-start-1 '>
                              <div className=' pl-1 mb-0.5 text-[13px] '>Description</div>
                              <textarea 
                                   id='projectDescription' 
                                   placeholder='Décrivez le projet...'
                                   className=' w-full text-[15px] font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                   // rows={5} 
                                   value={newProjects.description || ""}
                                   onChange={(e) => {
                                        const instNewPrj = {...newProjects};
                                        const newDesc = e.target.value;
                                        instNewPrj.description = newDesc;
                                        setNewProjects(instNewPrj);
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
                              maxSize={maxUploadSizeMB}
                              maxItems={1}
                              onFilesSelected={(coverImage:File[])=>{
                                   setNewProjects(prev=> ({...prev, ["coverImage"]: [...coverImage]}));
                              }} 
                              filesSelected={newProjects.coverImage || []}
                              content={
                                   <div className=" w-full flex flex-col justify-center items-center gap-4 p-2 " >
                                        {(newProjects.coverImage?.length > 0) 
                                             ?(                        
                                                  <div className=" flex flex-row justify-center items-center gap-4">
                                                       {newProjects.coverImage?.map((file: File, index: number) => (
                                                       <div key={`${file.name}_${index}`} className=" relative flex flex-col justify-center items-center gap-1">
                                                            <div className=' w-20 h-20 object-cover rounded-lg border-[1.4px] border-amber-400/75 overflow-hidden '>
                                                                 <img 
                                                                      src={URL.createObjectURL(file)}  
                                                                      alt={file.name} 
                                                                      width={500}
                                                                      height={500}
                                                                      loading="eager"
                                                                      className="w-full h-full " 
                                                                 />
                                                            </div>
                                                            
                                                            <button type='button' className=' absolute -top-1.5 -right-1.5 text-red-300/90 hover:text-red-400 bg-krono-navy-900/60 red-500/40 rounded-full cursor-pointer hover:scale-108 hover:rotate-90 transition-all duration-250 ease '
                                                                 onClick={(e)=>{
                                                                      setNewProjects(prev=> ({...prev, ["coverImage"]: Array.isArray(prev.coverImage) ? [...prev.coverImage.filter((c_file: File) => c_file !== file )] : []}));
                                                                      
                                                                 }} 
                                                                 disabled={loading}
                                                                 style={
                                                                      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                 }
                                                            >
                                                                 <X size={20} strokeWidth={2.5}  />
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
                              disabled={loading}                    
                         />

                         <DragAndDrop
                              className=' md:col-span-2 md:col-start-1 text-[13px] font-medium w[15vw] h-[10rem] flex flex-col items-center justify-center gap-4 border-[1.5px] border-dashed border-krono-gray-500/10 rounded-xl p-2 cursor-pointer hover:border-krono-gray-500/30 transition-all duration-300 ease '
                              id='setGallery'
                              multiple={true}
                              accept="image/*"
                              maxSize={3.5}
                              onFilesSelected={(gallery:File[])=>{
                                   setNewProjects(prev=> ( {...prev, ["gallery"]:[...(gallery || [])] }) );
                              }}
                              filesSelected={newProjects.gallery || []} 
                              content={
                                   <div className=" w-full flex flex-col justify-center items-center gap-4 p-2 " >
                                        {newProjects.gallery?.length > 0 
                                             ? (                          
                                                  <div className=" w-full flex flex-row justify-center items-center gap-4 p-2 overflow-auto scroll-auto snap-x snap-mandatory ">
                                                  {newProjects.gallery?.map((file: File, index: number) => (
                                                       <div key={`${file.name}_${index}`} 
                                                            className=" relative shrink-0 flex flex-col justify-center items-center gap-1"
                                                       >
                                                       <div className=' w-20 h-20 object-cover rounded-lg border-[1.4px] border-amber-400/75 overflow-hidden '>
                                                            <img 
                                                                 src={URL.createObjectURL(file)} 
                                                                 alt={file.name} 
                                                                 width={550}
                                                                 height={0}
                                                                 loading="eager"
                                                                 className=" w-full h-full " 
                                                            />
                                                       </div>
                                                            
                                                       <button type='button' className=' absolute -top-1.5 -right-1.5 text-red-300 hover:text-red-400 bg-krono-navy-900/60 red-500/60 rounded-full cursor-pointer hover:scale-108 hover:rotate-90 transition-all duration-250 ease '
                                                            onClick={(e)=>{
                                                                 setNewProjects(prev=> ({...prev, ["gallery"]: Array.isArray(prev.gallery) ? [...prev.gallery.filter((c_file: File) => c_file !== file )] : []}));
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
                              disabled={loading}                       
                         />

                         <label htmlFor='projectLink' className='text-[15px] '>
                              <div className=' pl-1 mb-0.5 text-[13px] '>Lien du projet</div>
                              <input 
                                   type="text" 
                                   id="projectLink"
                                   className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl font-medium placeholder:font-normal placeholder:text-[15px] '
                                   value={newProjects.link}
                                   onChange={(e) => {
                                        const newlink = e.target.value;
                                        const instNewPrj = {...newProjects};
                                        instNewPrj.link = newlink;
                                        setNewProjects(instNewPrj);
                                   }}
                                   disabled={loading}
                                   style={
                                        loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                   }
                              />
                         </label>

                         <div className='relative rangeMonthsContainer ' >
                         <div className=' flex pl-1 mb-0.5 text-[13px] uppercase '>Période</div>
                         
                         <RangeMonthsDropDown
                              triggerContent={
                                   <div className=' flex justify-between items-center gap-4 font-medium w-full text-[15px] focus:border-krono-gray-500/30 border-[1.5px] border-krono-gray-500/10 p-1.5 rounded-xl button cursor-pointer '
                                   >                                                       
                                        <div className=' shrink-0 w-3/4 flex justify-around items-center gap-1.5 ' >
                                             <div>
                                                  {newProjects.start_date ? fmtMonth(newProjects.start_date) : "-------- ----"}
                                             </div>
                                             <ArrowRight size={22} strokeWidth={2} />
                                             <div>
                                                  {newProjects.end_date !== null ? fmtMonth(newProjects.end_date) : newProjects.is_current ? "En cours" : "-------- ----"}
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
                                        {"from": newProjects.start_date, "to": newProjects.end_date}
                                   } 
                                   onChange={(newRange, isOngoing) => {
                                        setNewProjects(prev=> ( {...prev, ["start_date"]:newRange.from, ["end_date"]:newRange.to, ["is_current"]:isOngoing }) );
                                   }} 
                                   className='rangeMonths'
                              /> 
                              }
                         />
                         </div>   

                         <label htmlFor="projectSkills" 
                              className={` md:col-span-2 md:col-start-1 flex flex-col justify-start items-center gap-3 text-[16px] `}
                         >
                              <div className=' pl-1 mb-0.5 text-[13px] '>Compétences Utilisées/obtenues</div>

                              <div className={` w-full border-[1.8px] ${newProjects.skills?.length > 0? "border-krono-navy-700/80" : "border-krono-navy-700/55"} p-3 rounded-2xl `}>
                                   <div className={` w-full flex flex-row flex-wrap justify-start items-start gap-2.5 `}>
                                        {newProjects.skills?.length > 0 && newProjects.skills?.map((s:string, index:number) => (
                                        <div key={`${s}_${index}`} 
                                             className=" flex flex-row justify-center items-center gap-1.5 text-[12px] bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-full px-2 py-1 "
                                        >
                                             <div>{s}</div>
                                             <X size={16} strokeWidth={2}
                                                  className=' text-red-400/65 bg-none hover:text-red-400/95 hover:shadow hover:shadow-red-500/75 cursor-pointer button '
                                                  onClick={(e)=>{
                                                       if (loading) return;
                                                       setNewProjects(prev=> ({...prev, ["skills"]: Array.isArray(prev.skills) ? [...prev.skills.filter((sk:string) => sk !== s )] : []}));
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
                                             className=' w-62 max-md:w-42 text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                             value={currentSkill}
                                             onChange={(e) => setCurrentSkill(e.target.value)} 
                                             onKeyPress={(e) => {
                                                  if (e.key === "Enter") {
                                                       e.preventDefault();
                                                       setNewProjects(prev=> ({...prev, ["skills"]: Array.isArray(prev.skills) ? [...prev.skills, currentSkill] : []}));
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
                                                  setNewProjects(prev=> ({...prev, ["skills"]: Array.isArray(prev.skills) ? [...prev.skills, currentSkill] : []}));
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
                              
                              <div className={` w-full border-[1.8px] ${newProjects.participants?.length > 0 ? "border-krono-navy-700/80" : "border-krono-navy-700/50"} p-3 rounded-2xl `}>
                                   <div className={` w-full flex flex-row flex-wrap justify-start items-start gap-2.5 `}>
                                   {newProjects.participants?.length > 0 && newProjects.participants?.map((ptp:string, index:number) => (
                                        <div key={`${ptp}_${index}`} className=" flex flex-row justify-center items-center gap-1.5 text-[12px] bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-full px-2 py-1 ">
                                             <div>{ptp.trim()}</div>
                                             <X size={16} strokeWidth={2}
                                                  className=' text-red-400/65 bg-none hover:text-red-400/95 hover:shadow hover:shadow-red-500/75 cursor-pointer button '
                                                  onClick={(e)=>{
                                                       if (loading) return;
                                                       setNewProjects(prev=> ({...prev, ["participants"]: Array.isArray(prev.participants) ? [...prev.participants.filter((c_p:string) => c_p !== ptp )] : []}));
                                                       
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
                                             className=' w-62 max-md:w-42 text-[15px] focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                             value={currentParticipant}
                                             onChange={(e) => setCurrentParticipant(e.target.value)}  
                                             onKeyPress={(e) => {
                                             if (e.key === "Enter") {
                                                  e.preventDefault();
                                                  setNewProjects(prev=> ({...prev, ["participants"]: Array.isArray(prev.participants) ? [...prev.participants, currentParticipant] : []}));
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
                                                  setNewProjects(prev=> ({...prev, ["participants"]: Array.isArray(prev.participants) ? [...prev.participants, currentParticipant] : []}));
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
                              accept=".pdf, .doc, .docx, image/*"
                              maxSize={5}
                              onFilesSelected={(docs:File[])=>{
                                   setNewProjects(prev=> ( {...prev, ["docsSup"]:[...(docs || [])] }) );
                              }}
                              filesSelected={newProjects.docsSup || []} 
                              content={
                                   <div className=" w-full flex flex-col justify-center items-center gap-4 p-2 " >
                                        {newProjects.docsSup && newProjects.docsSup?.length > 0 
                                             ?(                          
                                                  <div className=" w-full flex flex-row flex-wrap justify-center items-center gap-2 ">
                                                       {newProjects.docsSup?.map((file: File, index: number) => (
                                                       <div key={`${file.name}_${index}`} className=" flex flex-row justify-center items-center gap-1.5 text-start text-[12px] bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-full px-2 py-1 ">
                                                            <div>{file.name.length > 18 ? `${file.name.slice(0, 12)}...` : file.name}</div>
                                                            
                                                            <button type='button' className=' text-red-300/90 hover:text-red-400 bg-krono-navy-900/60 red-500/40 rounded-full cursor-pointer hover:scale-108 hover:rotate-90 transition-all duration-250 ease '
                                                                 onClick={(e)=>{
                                                                      setNewProjects(prev=> ({...prev, ["docsSup"]: Array.isArray(prev.docsSup) ? [...prev.docsSup.filter((doc: File) => doc.name !== file.name )] : []}));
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
                              disabled={loading}                  
                         />

                         <div className=' md:col-span-2 md:col-start-1 flex flex-row justify-end items-center gap-4 text-[13px] '>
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
                              >Créer le projet</button>
                         </div>  
                    </form>
               </div>
               </Modal>
          )
     }

     if (isUpdate && project) {
          const prjCoverImage = (projectAssets.filter((asset) => (asset.id === project.coverImageId) && (asset.role === "coverImage") ))[0];
          const prjGalleryImages = projectAssets.filter((asset) => project.galleryImagesId?.includes(asset.id) && asset.role === "galleryImage");
          const prjDocsSup = projectAssets.filter((asset) => project.docsSupId?.includes(asset.id) && asset.role === "documentation");
          
          return (
               <Modal
                    buttonClassName=''
                    buttonContent ={
                         triggerContent 
                         ? (
                              <div
                                   onClick={async ()=>{
                                        const instNewPrj = {...project};
                                        const coverImageFile = prjCoverImage?.asset_url  
                                             ? [await urlToFile(prjCoverImage.asset_url, `${prjCoverImage.asset_url.split("/").pop()}`)] 
                                             : [];
                                        const galleryFiles = prjGalleryImages.length > 0
                                             ? await Promise.all(prjGalleryImages.map(async (asset) => {
                                                  const fileName = asset.asset_url.split("/").pop();
                                                  return await urlToFile(asset.asset_url, fileName);
                                             })) 
                                             : [];
                                        const docsSupFiles = prjDocsSup.length > 0
                                             ? await Promise.all(prjDocsSup.map(async (asset) => {
                                                  const fileName = asset.asset_url.split("/").pop();
                                                  return await urlToFile(asset.asset_url, fileName);
                                             })) 
                                             : [];

                                        setNewProjects({...instNewPrj, ["coverImage"]: [...coverImageFile], ["gallery"]: [...galleryFiles], ["docsSup"]:[...docsSupFiles]});

                                   }}
                              >
                                   {triggerContent}
                              </div>
                         )
                         :(
                              <button 
                                   type='button'
                                   className=' rounded-lg p-1.5 bg-krono-navy-700/35 cursor-pointer hover:border-amber-400/75 border-krono-navy-700/90 border-[1.3px] hover:text-amber-400/75 hover:scale-105 button ' 
                                   onClick={async ()=>{
                                        const instNewPrj = {...project};
                                        const coverImageFile = prjCoverImage?.asset_url  
                                        ? [await urlToFile(prjCoverImage.asset_url, `${prjCoverImage.asset_url.split("/").pop()}`)] 
                                        : [];
                                        const galleryFiles = prjGalleryImages.length > 0
                                        ? await Promise.all(prjGalleryImages.map(async (asset) => {
                                             const fileName = asset.asset_url.split("/").pop();
                                             return await urlToFile(asset.asset_url, fileName);
                                             })) 
                                        : [];
                                        const docsSupFiles = prjDocsSup.length > 0
                                        ? await Promise.all(prjDocsSup.map(async (asset) => {
                                             const fileName = asset.asset_url.split("/").pop();
                                             return await urlToFile(asset.asset_url, fileName);
                                             })) 
                                        : [];
                                        setNewProjects({...instNewPrj, ["coverImage"]: [...coverImageFile], ["gallery"]: [...galleryFiles], ["docsSup"]:[...docsSupFiles]});

                                   }}
                              >
                                   <PencilLine size={18} strokeWidth={1.5} />
                              </button>
                         )
                    }
                    modalBackgroundActions={handleClose}
                    isOpen={openUpdateModal}
                    setIsOpen={(isOpen) => {
                         setOpenUpdateModal(isOpen);
                    }}
               >
                    <div className=' w-[65vw] h-[75vh] max-md:w-[90vw] max-md:h-[70vh] flex flex-col justify-start items-center gap-3 p-4 bg-krono-navy-1000/10 backdrop-blur-sm text-krono-gray-200 border-[1.5px] border-krono-navy-700/90 rounded-2xl overflow-auto snap-y snap-mandatory'
                         // style={{scrollbarWidth: "none"}}
                    >
                         <div className=' text-center text-[16px] text-amber-500/90 w-full font-medium '>Modifier le projet ✏️</div>

                         <form
                              onSubmit={(e)=>{
                              e.preventDefault();
                              createUpdateProject(project.id);
                              // setOpenUpdateModals(prev => ({...prev, [proj.id]: false}));
                              }}
                              className='relative w-full grid md:grid-cols-2 max-md:grid-cols-1 gap-6 text-[16px] '
                              style={{scrollbarWidth: "none"}}
                         >
                              <label htmlFor='projectName' className=' md:col-span-2 md:col-start-1 '>
                              <div className=' pl-1 mb-0.5 text-[13px] '>Nom du projet</div>
                              <input 
                              type='text' 
                              id='projectName' 
                              placeholder='Projet 402...'
                              className=' w-full text-[15px] font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                              value={newProjects?.title || ""}
                              onChange={(e) => {
                                   const instNewPrj = {...newProjects};
                                   const newTitle = e.target.value;
                                   instNewPrj.title = newTitle;
                                   setNewProjects(instNewPrj);
                              }}
                              disabled={loading}
                              style={
                                   loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                              }
                              />
                              </label>                    

                              <label htmlFor='projectDescription' 
                              className=' md:col-span-2 md:col-start-1 '>
                              <div className=' pl-1 mb-0.5 text-[13px] '>Description</div>
                              <textarea 
                                   id='projectDescription' 
                                   placeholder='Décrivez le projet...'
                                   className=' w-full text-[15px] font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                   // rows={5} 
                                   value={newProjects?.description || ""}
                                   onChange={(e) => {
                                   const instNewPrj = {...newProjects};
                                   const newDesc = e.target.value;
                                   instNewPrj.description = newDesc;
                                   setNewProjects(instNewPrj);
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
                              onFilesSelected={(coverImage:File[])=>{
                                   const instNewPrj = {...newProjects};
                                   instNewPrj.coverImage = [...coverImage];
                                   setNewProjects(instNewPrj);
                              }} 
                              filesSelected={newProjects.coverImage || []}
                              content={
                                   <div className=" w-full flex flex-col justify-center items-center gap-4 p-2 " >
                                   {(newProjects?.coverImage?.length > 0) 
                                        ?(                        
                                        <div className=" flex flex-row justify-center items-center gap-4">
                                        {newProjects.coverImage?.map((file: File, index: number) => (
                                             <div key={`${file.name}_${index}`} className=" relative flex flex-col justify-center items-center gap-1">
                                             <div className=' w-20 h-20 object-cover rounded-lg border-[1.4px] border-amber-400/75 overflow-hidden '>
                                                  <img
                                                  src={file instanceof File ? URL.createObjectURL(file) : file}
                                                  alt={file.name} 
                                                  width={550}
                                                  height={550}
                                                  loading="eager"
                                                  className=" w-full h-full " 
                                                  />
                                             </div>
                                             
                                             <button type='button' className=' absolute -top-1.5 -right-1.5 text-red-300 hover:text-red-400 bg-krono-navy-900/60 red-500/60 rounded-full cursor-pointer hover:scale-108 hover:rotate-90 transition-all duration-250 ease '
                                                  onClick={(e)=>{
                                                  const newcoverImage = newProjects.coverImage?.filter((c_file: File) => c_file !== file );
                                                  const instNewPrj = {...newProjects};
                                                  instNewPrj.coverImage = [...newcoverImage];
                                                  setNewProjects(instNewPrj);
                                                  }}
                                                  disabled={loading}
                                             >
                                                  <X size={20} strokeWidth={2.5} />
                                             </button>                                                                                                  
                                             </div>
                                        ))}
                                        </div>
                                        )
                                        :(
                                        <div className=' w-full flex flex-row justify-center items-center text-krono-white/60 textamber-400/75 ' >
                                        <ImageIcon size={22} strokeWidth={1.3} />
                                        </div>
                                        )
                                   }
                                   
                                   <div className=" flex flex-row justify-center items-center gap-[0.3em] " >
                                        <ImageUp size={20} strokeWidth={1.3} />
                                        <div className=' underline underline-offset-3 ' >
                                        Importe une image de couverture
                                        </div>
                                   </div>
                                   </div>
                              }
                              disabled={loading}                    
                              />
                              {/* <div className={` md:col-span-1 md:col-start-2 flex flex-col justify-start items-center gap-2 ${newProjects.coverImage?.length > 0 ? "border-krono-navy-700/95" : "border-krono-navy-700/55"} border-[1.3px] rounded-2xl p-1.5 `}>
                              <div className=" w-full ">
                                   <div className={` w-full text-start ${newProjects.coverImage?.length > 0 ? "text-amber-400/90" : "text-amber-400/50"} text-[10px] font-medium uppercase `}>Image sélectionnée</div>
                                   
                              </div>
                              </div>                     */}

                              <DragAndDrop
                              className=' md:col-span-2 md:col-start-1 text-[13px] font-medium w[15vw] h-[10rem] flex flex-col items-center justify-center gap-4 border-[1.5px] border-dashed border-krono-gray-500/10 rounded-xl p-2 cursor-pointer hover:border-krono-gray-500/30 transition-all duration-300 ease '
                              id='setGallery'
                              multiple={true}
                              accept="image/*"
                              maxSize={3.5}
                              onFilesSelected={(gallery:File[])=>{
                                   const instNewPrj = {...newProjects};
                                   instNewPrj.gallery = [...gallery];
                                   setNewProjects(instNewPrj);
                              }}
                              filesSelected={newProjects.gallery || []} 
                              content={
                                   <div className=" w-full flex flex-col justify-center items-center gap-4 p-2 " >
                                   {newProjects.gallery?.length > 0 
                                        ? (                          
                                        <div className=" w-full flex flex-row justify-start items-center gap-4 p-1.25 overflow-auto snap-x snap-mandatory ">
                                        {newProjects.gallery?.map((file: File, index: number) => (
                                        <div key={`${file.name}_${index}`} 
                                             className=" relative shrink-0 flex flex-col justify-center items-center gap-1"
                                        >
                                             <div className=' w-20 h-20 object-cover rounded-lg border-[1.4px] border-amber-400/75 overflow-hidden '>
                                             <img 
                                                  src={file instanceof File ? URL.createObjectURL(file) : file} 
                                                  alt={file.name} 
                                                  width={550}
                                                  height={550}
                                                  loading="eager"
                                                  className=" w-full h-full " 
                                             />
                                             </div>
                                             
                                             <button className=' absolute -top-1.5 -right-1.5 text-red-300 hover:text-red-400 bg-krono-navy-900/60 red-500/60 rounded-full cursor-pointer hover:scale-108 hover:rotate-90 transition-all duration-250 ease '
                                             onClick={(e)=>{
                                                  const newGallery = newProjects.gallery?.filter((c_file: File) => c_file !== file );
                                                  const instNewPrj = {...newProjects};
                                                  instNewPrj.gallery = [...newGallery];
                                                  setNewProjects(instNewPrj);
                                             }} 
                                             disabled={loading}
                                             >
                                             <X size={18} strokeWidth={2.5} /> 
                                             </button>                                                                                                  
                                        </div>
                                        ))}
                                        </div>                          
                                        )
                                        :(
                                        <div className=' w-full flex flex-row justify-center items-center text-krono-white/60 textamber-400/75 ' >
                                        <GalleryHorizontal size={22} strokeWidth={1.3} />
                                        </div>
                                        )
                                   }
                                   
                                   <div className=" flex flex-row justify-center items-center gap-[0.3em] " >
                                        <ImageUp size={20} strokeWidth={1.3} />
                                        <div className=' underline underline-offset-3 ' >
                                        Importer/Glisser les images de la gallerie du projet
                                        </div>
                                   </div>
                                   </div>
                              }
                              disabled={loading}                        
                              />
                              {/* <div className={` md:col-span-1 md:col-start-2 flex flex-col justify-start items-center gap-2 ${newProjects.gallery?.length > 0 ? "border-krono-navy-700/95" : "border-krono-navy-700/55"} border-[1.3px] rounded-2xl p-1.5 `}>
                              <div className=" w-full flex flex-col justify-center gap-3">
                                   <div className={` w-full text-start ${newProjects.gallery?.length > 0 ? "text-amber-400/90" : "text-amber-400/50"} text-[10px] font-medium uppercase `}>Images sélectionnées</div>
                                   
                              </div>
                              </div>                     */}

                              <label htmlFor='projectLink' className='text-[15px] '>
                              <div className=' pl-1 mb-0.5 text-[13px] '>Lien du projet</div>
                              <input 
                                   type="text" 
                                   id="projectLink"
                                   className=' w-full focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl font-medium font-medium placeholder:font-normal placeholder:text-[15px] '
                                   value={newProjects?.link || ""}
                                   onChange={(e) => {
                                   const newlink = e.target.value;
                                   const instNewPrj = {...newProjects};
                                   instNewPrj.link = newlink;
                                   setNewProjects(instNewPrj);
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
                                   setIsOpenRM(prev => ({...prev, [newProjects.id]: prev[newProjects.id] !== undefined ? !prev[newProjects.id] : true}));
                                   }}                                                                                                         
                              >                                                       
                                   <div className=' shrink-0 w-3/4 flex justify-around items-center gap-1.5 ' >
                                   <div>{newProjects?.start_date ? fmtMonth(newProjects?.start_date) : "-------- ----"}</div>
                                   <ArrowRight size={22} strokeWidth={2} /> 
                                   <div>{newProjects?.end_date !== null ? fmtMonth(newProjects?.end_date) : (newProjects?.is_current && newProjects?.is_current === true) ? "En cours" : "-------- ----"}</div>
                                   </div>

                                   <div className=' flex justify-center items-center gap-0.5' >
                                   <ChevronDown size={20} strokeWidth={1.5} className={`transition-all duration-300 ${isOpenRM[newProjects.id] ? " rotate-180 " : " rotate-0 "}`} />
                                   <CalendarDays size={22} strokeWidth={1.5} className=' shrink-0' />
                                   </div>                                                                                        
                              </div> */}
                                   
                              {/* {isOpenRM[newProjects.id] && (
                                   <div className=' absolute mt-1 top-full right-1/2 translate-x-1/2 z-10 ' >
                                   <RangeMonths 
                                        value={
                                        {from: newProjects?.start_date, to: newProjects?.end_date}
                                        } 
                                        onChange={(newRange, isOngoing) => {
                                        const instNewPrj = {...newProjects};
                                        instNewPrj.start_date = newRange.from;
                                        instNewPrj.end_date = newRange.to;
                                        instNewPrj.is_current = isOngoing;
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
                                        {newProjects?.start_date ? fmtMonth(newProjects?.start_date) : "-------- ----"}
                                        </div> 
                                        <ArrowRight size={22} strokeWidth={2} />
                                        <div>
                                        {newProjects?.end_date !== null ? fmtMonth(newProjects?.end_date) : newProjects?.is_current && newProjects?.is_current === true ? "En cours" : "-------- ----"}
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
                                        {from: newProjects?.start_date, to: newProjects?.end_date}
                                        } 
                                        onChange={(newRange, isOngoing) => {
                                        const instNewPrj = {...newProjects};
                                        instNewPrj.start_date = newRange.from;
                                        instNewPrj.end_date = newRange.to;
                                        instNewPrj.is_current = isOngoing;
                                        setNewProjects(instNewPrj);
                                        }} 
                                        className='rangeMonths'
                                   /> 
                                   }
                              />

                              </div>   

                              <label htmlFor="projectSkills" 
                              className={` md:col-span-2 md:col-start-1 flex flex-col justify-start items-center gap-3 text-[16px] `}
                              >
                              <div className=' pl-1 mb-0.5 text-[13px] '>Compétences Utilisées/obtenues</div>

                              <div className={` w-full border-[1.8px] ${newProjects?.skills?.length > 0? "border-krono-navy-700/80" : "border-krono-navy-700/55"} p-3 rounded-2xl `}>
                                   <div className={` w-full flex flex-row flex-wrap justify-start items-start gap-2.5 `}>
                                   {newProjects?.skills?.length > 0 && newProjects?.skills?.map((s:string, index:number) => (
                                   <div key={`${s}_${index}`} className=" flex flex-row justify-center items-center gap-1.5 text-[12px] bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-full px-2 py-1 ">
                                        <div>{s}</div>
                                        <X size={16} strokeWidth={2}
                                        className=' text-red-400/65 bg-none hover:text-red-400/95 hover:shadow hover:shadow-red-500/75 cursor-pointer button '
                                        onClick={(e)=>{
                                        if (loading) return;
                                        const newSkills = (newProjects.skills || [])?.filter((sk:string) => sk !== s );
                                        const instNewPrj = {...newProjects};
                                        instNewPrj.skills = [...newSkills];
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
                                        className=' w-62 max-md:w-42 text-[15px] font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                        value={currentSkill}
                                        onChange={(e) => setCurrentSkill(e.target.value)} 
                                        onKeyPress={(e) => {
                                        if (e.key === "Enter") {
                                        e.preventDefault();
                                        const instNewPrj = {...newProjects};
                                        const newSkills = [...(newProjects.skills || []), currentSkill];
                                        instNewPrj.skills = newSkills;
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
                                        const instNewPrj = {...newProjects};
                                        const newSkills = [...(newProjects.skills || []), currentSkill];
                                        instNewPrj.skills = newSkills;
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
                              className=' md:col-span-2 md:col-start-1 flex flex-col justify-start items-center gap-3 text-[16px] '
                              >
                              <div className=' w-full pl-1 mb-0.5 text-center text-[13px] '>Personnes ayant participé au projet</div>
                                   
                              <div className={` w-full border-[1.8px] ${newProjects?.participants?.length > 0 ? "border-krono-navy-700/80" : "border-krono-navy-700/50"} p-3 rounded-2xl `}>
                                   <div className={` w-full flex flex-row flex-wrap justify-start items-start gap-2.5 `}>
                                   {newProjects?.participants?.length > 0 && newProjects?.participants?.map((ptp:string, index:number) => (
                                        <div key={`${ptp}_${index}`} className=" flex flex-row justify-center items-center gap-1.5 text-[12px] bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-full px-2 py-1 ">
                                        <div>{ptp.trim()}</div>
                                        <X size={16} strokeWidth={2}
                                        className=' text-red-400/65 bg-none hover:text-red-400/95 hover:shadow hover:shadow-red-500/75 cursor-pointer button '
                                        onClick={(e)=>{
                                             if (loading) return;
                                             const newParticants = (newProjects.participants || []).filter((c_p:string) => c_p !== ptp );
                                             const instNewPrj = {...newProjects};
                                             instNewPrj.participants = [...newParticants];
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
                                        className=' w-62 max-md:w-42 text-[15px] font-medium focus:border-krono-navy-700/95 focus:outline-0 border-[1.8px] border-krono-navy-700/80 p-1.5 rounded-xl placeholder:font-normal placeholder:text-[15px] '
                                        value={currentParticipant}
                                        onChange={(e) => setCurrentParticipant(e.target.value)}  
                                        onKeyPress={(e) => {
                                        if (e.key === "Enter") {
                                        e.preventDefault();
                                        const newParticipants = [...(newProjects.participants || []), currentParticipant];
                                        const instNewPrj = {...newProjects};
                                        instNewPrj.participants = [...newParticipants];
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
                                        const newParticipants = [...(newProjects.participants || []), currentParticipant];
                                        const instNewPrj = {...newProjects};
                                        instNewPrj.participants = [...newParticipants];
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
                              onFilesSelected={(docs:File[])=>{
                                   const instNewPrj = {...newProjects};
                                   instNewPrj.docsSup = [...docs];
                                   setNewProjects(instNewPrj);
                              }}
                              filesSelected={newProjects?.docsSup || []} 
                              content={
                                   <div className=" w-full flex flex-col justify-center items-center gap-4 p-2 " >
                                   {newProjects.docsSup && newProjects.docsSup.length > 0 
                                        ?(                          
                                        <div className=" w-full flex flex-row flex-wrap justify-start items-center gap-2 ">
                                        {newProjects?.docsSup?.map((file: File, index: number) => {
                                             const fileName = (file.name.includes("௹") ? file.name.split("௹").pop() : file.name) || file.name;
                                             return(
                                             <div key={`${file.name}_${index}`} className=" flex flex-row justify-center items-center gap-1.5 text-start text-[12px] bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-full px-2 py-1 ">
                                                  <div>{fileName.length > 18 ? `${fileName.slice(0, 12)}...` : fileName}</div>
                                                  
                                                  <button className=' text-red-300/90 hover:text-red-400 bg-red-500/40 rounded-full cursor-pointer hover:scale-108 hover:rotate-90 transition-all duration-250 ease '
                                                  onClick={(e)=>{
                                                  const newDocs = newProjects?.docsSup?.filter((doc: File) => doc.name !== file.name );
                                                  const instNewPrj = {...newProjects};
                                                  instNewPrj.docsSup = [...newDocs];
                                                  setNewProjects(instNewPrj);
                                                  }}
                                                  disabled={loading} 
                                                  >
                                                  <X size={16} strokeWidth={2} />
                                                  </button>
                                             </div>
                                             )
                                        })}
                                        </div>
                                        )
                                        :(
                                        <div className=' w-full flex flex-row justify-center items-center textkrono-0/60 textamber-400/75 ' >
                                        <Files size={22} strokeWidth={1.3} />
                                        </div>
                                        )
                                   }
                                   
                                   <div className=" flex flex-row justify-center items-center gap-[0.3em] " >
                                        <FileUp size={20} strokeWidth={1.3} />
                                        <div className=' underline underline-offset-3 ' >
                                        Documentation du projet
                                        </div>
                                   </div>
                                   </div>
                              }    
                              disabled={loading}                  
                              />
                              {/* <div className={` md:col-span-1 md:col-start-2 flex flex-col justify-start items-center gap-2 ${newProjects.docsSup?.length > 0 ? "border-krono-navy-700/95" : "border-krono-navy-700/55"} border-[1.3px] rounded-2xl p-1.5 `}>
                              <div className='w-full' >
                                   <div className={` w-full text-start ${newProjects.docsSup?.length > 0 ? "text-amber-400/90" : "text-amber-400/50"} text-[10px] font-medium uppercase `}>Documents sélectionnés</div>
                                   
                              </div>
                              </div>                     */}

                              <div className=' md:col-span-2 md:col-start-1 flex flex-row justify-end items-center gap-4 text-[14px] font-semibold mt-3 '>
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
          )
     }

     if (isDelete && project) {
     
          return(
               <Modal 
                    buttonClassName=""
                    buttonContent={
                         triggerContent 
                         ? (
                              <div>
                                   {triggerContent}
                              </div>
                         )
                         :(
                              <button className=' rounded-lg p-1.5 text-red-400/80 bg-red-400/30 hover:bg-red-400/45 border-[1.3px] border-transparent hover:border-red-400/45 button cursor-pointer '>
                                   <Trash size={18} strokeWidth={1.5} />
                              </button>
                         )
                    }
                    isOpen={openDeleteModal} // si openDeleteModals[proj.id] est undefined, on considère que le modal est fermé
                    setIsOpen={(isOpen) => {
                         setOpenDeleteModal(isOpen);
                    }}
               >
                    <div className=' w-[40vw] h[75vh] max-md:w-[70vw] max-md:h[60vh] flex flex-col justify-start items-center gap-4 p-4 bg-amber-400/8 bgkrono-950/6 backdrop-blur-sm text-gray-50/90 textkrono-10 border-[1.3px] borderkrono-700/90 border-amber-500/75 rounded-2xl overflow-auto snap-y snap-mandatory'
                         style={{scrollbarWidth: "none"}}
                    >
                         <div className=' text-[18px] text-center '>
                              Etes vous sûr de vouloir supprimer votre Projet<br />
                              <span className=' text-amber-400/75 ' > {project.title} </span>?<br />
                              Cette action est irréversible.
                         </div>

                         <div className=' w-full flex flex-row justify-center items-center gap-6 ' >
                              <button type='button' className='bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-gray-200/90 text-red-400/60 font-semibold p-2 rounded-xl cursor-pointer button '
                                   onClick={(e)=>{
                                        e.preventDefault();
                                        deleteProject(project.id);
                                   }}
                              >Oui, supprimer</button>

                              <button type='button' className='bg-amber-500/15 hover:bg-amber-500/25 border-[1.3px] border-transparent hover:border-amber-500/75 text-amber-400/75 hover:text-amber-400/95 font-semibold py-2 px-4 rounded-xl cursor-pointer button '
                                   onClick={(e)=>{
                                        e.preventDefault();
                                        handleClose()
                                   }}
                              >Non, annuler</button>
                         </div>
                    </div>                            
               </Modal>
          )
     }
  
}

export default Project
