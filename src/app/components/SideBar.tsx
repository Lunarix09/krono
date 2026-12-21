'use client'
import { useAuth } from '@/hooks/useAuth'
import {ArrowRightFromLine, Briefcase, BriefcaseBusiness, ChartColumn, Check, CheckCheck, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Ellipsis, Eye, FileText, FolderOpen, Glasses, Goal, HatGlasses, HomeIcon, ImageIcon, ImageUp, Info, Layers3, LayoutPanelTop, Loader2, Lock, LogOut, Mail, PackageOpen, Palette, PanelLeft, PanelLeftClose, PanelLeftOpen, PencilLine, Plus, Rocket, RotateCcw, Save, ScrollText, Settings, Share2, Shield, Tag, Text, Trash2, User, User2, UserPen, WalletCards, WandSparkles, Wrench, X,} from 'lucide-react';
import { signOut } from 'next-auth/react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import React from 'react';
import MenuIcon from './MenuIcon';
import { createSpaceByUserId, getSpacesById, updateSpaceById } from '@/utils/spaces';
import Modal from './Modal';
import { toast } from 'react-toastify';
import { createProfilById, ProfilData } from '@/utils/profil';
import NetworkGrow from './NetworkGrow';
import Select from './Select';
import { AgreementStatus, getOfficialAgreementById, getOfficialsAgreements } from '@/utils/agreements';
import { PassWord } from './PassWord';
import { deleteUserById, getUserById, updateUserById } from '@/utils/user';
import { getUserAgreements, updateUserAgreementById } from '@/utils/userAgreements';
import LegalModal, { LEGAL_CLOSE_CLASSNAME } from './LegalModal';
import ContactModal from './ContactModal';
import ConsentHistory from './ConsentHistory';
import { PRIVACY_DOCUMENT, TERMS_DOCUMENT } from '@/content/legal';
import DragAndDrop from './DragAndDrop';
import { uploadFileToSupabase } from '@/utils/supaBase';
import { createAvatarById, getAvatarsByUserId, updateAvatarById } from '@/utils/avatar';
import { ScrollReveal } from './ScrollReveal';
import Toggle from './Toggle';
import { UserSession } from '../api/account/sessions/route';
import { usersRelations } from '@/db/schema';
import Table from './Table';
import { formatDate } from '@/hooks/formatDate';
import { Tooltip } from './Tooltip';

type SideBarProps = {
     currentSection: string,
     currentSpace?: string,
     ContainerClassName?: string;
     SBclassName?: string;
}

type SideBarElem = {
     name: string;
     icon: React.ReactNode;
     section: string;
}

const SIDE_BAR_ELEMS: SideBarElem[] = [
     { name: 'Tableau de bord', icon: <HomeIcon size={20} strokeWidth={1.75} />, section: 'dashboard' },
     { name: 'Mes Espaces', icon: <Layers3 size={20} strokeWidth={1.75} />, section: 'spaces' },
     { name: 'Ressources', icon: <PackageOpen size={20} strokeWidth={1.75} />, section: 'identity-vault' },
     { name: 'Styles', icon: <Palette size={20} strokeWidth={1.75} />, section: 'marketplace' },
];

/**
 * La section courante est dérivée directement du paramètre `section` de l'URL
 * plutôt que reçue en prop. Ça évite de la faire descendre manuellement de
 * page en page, et garantit que le surlignage reste toujours synchronisé
 * avec l'URL réelle (y compris navigation arrière/avant du navigateur).
 */
function useCurrentSection() {
     const searchParams = useSearchParams();
     return searchParams.get('s') ?? '';
}

function useCurrentSpace() {
     const searchParams = useSearchParams();
     return searchParams.get('i') ?? '';
}

export function NetworkIcon() {
     return (
          <svg
               xmlns="http://w3.org"
               width="24"
               height="24"
               viewBox="0 0 24 24"
               fill="none"
               stroke="currentColor"
               strokeWidth="2"
               strokeLinecap="round"
               strokeLinejoin="round"
               // {...props}
          >
               <circle cx="12" cy="12" r="3" />
               <circle cx="19" cy="5" r="2" />
               <circle cx="5" cy="5" r="2" />
               <circle cx="12" cy="19" r="2" />
               <path d="M10.2 10.2L6.8 6.8" />
               <path d="M13.8 10.2l3.4-3.4" />
               <path d="M12 15v2" />
          </svg>
     );
}

export function CompteBackground({className, svgClassName}:{className?:string, svgClassName?:string}) {
     return (
          <div className={` ${className ? className : ""} `}>
               <div className={` settings-spin-slow ${svgClassName ? svgClassName : ""} `}>
                    <svg width="380" height="380" viewBox="0 0 380 380" fill="none" className="text-current">
                         <circle cx="190" cy="190" r="178" stroke="currentColor" strokeWidth="1.5" />
                         <circle cx="190" cy="190" r="128" stroke="currentColor" strokeWidth="1" />
                         <circle cx="190" cy="190" r="78" stroke="currentColor" strokeWidth="1" />
                         <circle cx="190" cy="138" r="38" stroke="currentColor" strokeWidth="1.5" />
                         <path d="M112 305 Q190 262 268 305" stroke="currentColor" strokeWidth="1.5" />
                         <circle cx="38" cy="98" r="9" fill="currentColor" />
                         <circle cx="342" cy="98" r="9" fill="currentColor" />
                         <circle cx="190" cy="18" r="9" fill="currentColor" />
                         <circle cx="190" cy="362" r="6" fill="currentColor" />
                         <line x1="190" y1="18" x2="38" y2="98" stroke="currentColor" strokeWidth="1" strokeDasharray="6 5" />
                         <line x1="190" y1="18" x2="342" y2="98" stroke="currentColor" strokeWidth="1" strokeDasharray="6 5" />
                         <line x1="38" y1="98" x2="112" y2="305" stroke="currentColor" strokeWidth="1" strokeDasharray="6 5" />
                         <line x1="342" y1="98" x2="268" y2="305" stroke="currentColor" strokeWidth="1" strokeDasharray="6 5" />
                    </svg>
               </div>
          </div>
     );
}   

export function SecurityBackground({className, svgClassName, }:{className?:string, svgClassName?:string, }) {
     return (
          <div className={` ${className ? className : "absolute inset-0 overflow-hidden bg-gradient-to-br from-slate-50 via-emerald-50/70 to-teal-100/90"} `}>
               {/* Pulsing shield rings */}
               <div
                    className={`pointer-events-none ${
                         svgClassName
                         ? svgClassName
                         : "absolute top-1/2 -translate-y-1/2 right-[7%] w-[380px] h-[380px] text-emerald-400/30"
                    }`}
               >
                    <svg viewBox="220 60 300 380"
                         fill="none"
                         xmlns="http://www.w3.org/2000/svg"
                         className="w-full h-full"
                    >
                         <line x1="300" y1="140" x2="372" y2="76" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />
                         <line x1="340" y1="420" x2="412" y2="356" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />

                         <path
                              d="M340,140 L430,175 L430,260 C430,335 390,390 340,420 C290,390 250,335 250,260 L250,175 Z"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              opacity="0.55"
                              transform="translate(70,-60) rotate(12 340 280)"
                         />
                         <path
                              d="M340,140 L430,175 L430,260 C430,335 390,390 340,420 C290,390 250,335 250,260 L250,175 Z"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              opacity="0.75"
                              transform="translate(35,-30) rotate(6 340 280)"
                         />
                         <path
                              d="M340,140 L430,175 L430,260 C430,335 390,390 340,420 C290,390 250,335 250,260 L250,175 Z"
                              fill="currentColor"
                              fillOpacity="0.04"
                              stroke="currentColor"
                              strokeWidth="2.25"
                         />

                         <rect x="300" y="185" width="80" height="13" rx="6.5" fill="currentColor" />
                         <rect x="300" y="208" width="80" height="6" rx="3" fill="currentColor" opacity="0.55" />
                         <rect x="300" y="222" width="56" height="6" rx="3" fill="currentColor" opacity="0.4" />
                         <rect x="300" y="236" width="68" height="6" rx="3" fill="currentColor" opacity="0.4" />

                         <circle cx="250" cy="260" r="3.5" fill="currentColor" />
                         <circle cx="430" cy="260" r="3.5" fill="currentColor" />
                         <circle cx="340" cy="140" r="3.5" fill="currentColor" />
                    </svg>
               </div>
          </div>
     );
}  
      
export function AccordsBackground({className, svgClassName}:{className?:string, svgClassName?:string}) {
     return (
          <div className={`${className ? className : "absolute inset-0 "} overflow-hidden `}>
               
               {/* Document illustration */}
               <div className={`${svgClassName ? svgClassName : "absolute"} pointer-events-none `} 
                    style={{ right: "2%", top: "50%", transform: "translateY(-50%)" }}
               >
                    <svg width="230" height="290" viewBox="0 0 230 290" fill="none" className=" text-current" >
                         {/* Back pages */}
                         <rect x="35" y="28" width="180" height="240" rx="10" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
                         <rect x="18" y="14" width="180" height="240" rx="10" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
                         {/* Front page */}
                         <rect x="2" y="2" width="180" height="240" rx="10" stroke="currentColor" strokeWidth="2" />
                         <rect x="22" y="25" width="95" height="10" rx="5" fill="currentColor" />
                         <rect x="22" y="48" width="142" height="4" rx="2" fill="currentColor" opacity="0.5" />
                         <rect x="22" y="60" width="122" height="4" rx="2" fill="currentColor" opacity="0.5" />
                         <rect x="22" y="72" width="132" height="4" rx="2" fill="currentColor" opacity="0.5" />
                         <rect x="22" y="92" width="80" height="8" rx="4" fill="currentColor" opacity="0.7" />
                         <rect x="22" y="112" width="142" height="4" rx="2" fill="currentColor" opacity="0.4" />
                         <rect x="22" y="124" width="110" height="4" rx="2" fill="currentColor" opacity="0.4" />
                         <rect x="22" y="148" width="75" height="4" rx="2" fill="currentColor" opacity="0.5" />
                         <rect x="22" y="195" width="48" height="2" rx="1" fill="currentColor" />
                         <rect x="22" y="205" width="65" height="5" rx="2" fill="currentColor" opacity="0.4" />
                         <rect x="22" y="220" width="55" height="2" rx="1" fill="currentColor" opacity="0.3" />
                    </svg>
               </div>
          </div>
     );
}

   
interface UserSettingsProps {
     userGet:Record<string, any> | null,
     userImage:Record<string, any> | null,
     onSignOut: () => void,     
     onEdit: () => void,     
     button?: React.ReactNode
}

const UserSettings:React.FC<UserSettingsProps> = ({
     userGet,
     userImage,
     onSignOut,
     onEdit,
     button, 
}) => {
     const [user, setUser] = React.useState<{name:string, password:string, password2:string,}>({name:"", password:"", password2:""});
     const [section, setSection] = React.useState<"account" | "preferences" | "privacy_data" | "about" >("account");
     const [openSettingModal, setOpenSettingModal] = React.useState<boolean>(false);
     const [openModals, setOpenModals] = React.useState<{[key: string]: boolean}>({});
     const [edit, setEdit] = React.useState<boolean>(false);
     const [loading, setLoading] = React.useState<boolean>(false);
     const [avatar, setavatar] = React.useState<File[] | null>(null);
     const nameRef = React.useRef<HTMLInputElement>(null);
     const btnsRef = React.useRef<HTMLDivElement>(null);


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
          
     const handleClose =  () => { 
          setEdit(false);
          setUser({name: "", password:"", password2:""});         
          setSection("account");
          setavatar(null);
          setavatar(null);
          setLoading(false);
          setOpenModals(prev=>Object.keys(prev).reduce((acc, key) => ({ ...acc, [`${key}`]: false }), {}));
     };

     const [userSessions, setUserSessions] = React.useState<UserSession[]>([]);
     const getUserSessions = async () =>{
          try {
               const resp = await fetch("/api/account/sessions", {
                    method: "GET",
               });
     
               const body: {
                    sessions?: UserSession[];
                    error?: string;
               } = await resp.json();
     
               if (!resp.ok) {
                    throw new Error(body.error ?? "Impossible de récupérer les sessions");
               }
     
               setUserSessions(
                    Array.isArray(body.sessions) ? body.sessions : []
               );
          } catch (error) {
               console.error("Erreur lors de la récupération des sessions :\n", error);
               setUserSessions([]);
          }
     };
     const onRevokeOthersSessions = async () =>{
          setLoading(true);
          const toastLoad = toast.loading("Traitement en cours...");
          try {
               const resp = await fetch("/api/account/sessions/revoke-others", {
                    method: "POST",
               });
     
               const body = await resp.json();
     
               if (!resp.ok) {
                    throw new Error(body.error ?? "Impossible de déconnecter les sessions");
               }
     
               setUserSessions(prev => Array.isArray(prev) ? [...prev.filter((p, i)=> p.isCurrent)] : [] );
               
               toast.update(toastLoad,{
                    render:"Toute vos autres sessions ont été déconnectées",
                    type:"success",
                    autoClose:5000,
                    isLoading:false,
                    closeButton:true,
               });
          } catch (error) {
               toast.update(toastLoad,{
                    render:"Erreur interne du serveur, lors de la déconnexion des sessions",
                    type:"error",
                    autoClose:5000,
                    isLoading:false,
                    closeButton:true,
               });
               console.error("Erreur interne du serveur, lors de la déconnexion des sessions :\n", error);
               
          } finally {
               setLoading(false);
          }
     };
     const onRevokeSession = async (id:string) =>{
          const currentsession = userSessions.find((s)=> s.isCurrent);

          if (id === userGet?.sessionId || id === currentsession?.id) return;

          setLoading(true);
          const toastLoad = toast.loading("Traitement en cours...");
          try {
               const resp = await fetch(`/api/account/sessions/${id}`, {
                    method: "DELETE",
               });
     
               const body: { error?: string } = await resp.json();
     
               if (!resp.ok) {
                    throw new Error(body.error ?? "Impossible de déconnecter la session");
               }
     
               setUserSessions(prev => Array.isArray(prev) ? [...prev.filter(p=> p.id !== id)] : []);
               
               toast.update(toastLoad,{
                    render:"Session déconnectée",
                    type:"success",
                    autoClose:5000,
                    isLoading:false,
                    closeButton:true,
               });
          } catch (error) {
               toast.update(toastLoad,{
                    render:"Erreur interne du serveur, lors de la déconnexion de la session",
                    type:"error",
                    autoClose:5000,
                    isLoading:false,
                    closeButton:true,
               });
               console.error("Erreur interne du serveur, lors de la déconnexion de la session :\n", error);
              
          } finally {
               setLoading(false);
          }
     };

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
     const uploadFiles = async (files: File[]) => {
          if (!files.length) return [];
          const filesToUpload = await convertFilesToBase64(files);
          const respUpload = await fetch('/api/upload', {
               method: 'POST',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify({ files: filesToUpload, userId: userGet?.id }),
          });
          if (!respUpload.ok) {
               const data = await respUpload.json();
               toast.error(data.error || "Erreur lors de l'upload");
               throw new Error(data.error || "Erreur lors de l'upload");
          }
          const data = await respUpload.json();
          return data.fileUrls || [];
     }

     const onAVatarEdit = async (avatar:File | null) => {
          setLoading(true);
          const loading= toast.loading("Mise à jour en cours...");
          try {
               let avatarFile  = null;
               let avatarId  = null;

               if (!avatar) return;

               const [uploadedCoverUrls] = await uploadFiles([avatar]);

               // avatarFile  = await uploadFileToSupabase(avatar, userId);
               // avatarId = await createAvatarById({["image_url"]:avatarFile?.publicUrl, ["role"]:"user_avatar", order:0}, undefined);
               
               if (!userImage?.id) avatarId = await createAvatarById({["image_url"]:uploadedCoverUrls, ["role"]:"user_avatar", order:0}, undefined);
               if (userImage && userImage?.id !== "") avatarId = await updateAvatarById(userImage?.id, {["image_url"]:uploadedCoverUrls, ["role"]:"user_avatar", order:0});               
               
               await updateUserById({name:undefined, avatarId:avatarId?.data || undefined, password:undefined});
               toast.update(loading,{
                    render:"Modifucation effectuée(s)",
                    type:"success",
                    autoClose:3000,
                    isLoading:false,
                    closeButton:true
               });
          } catch (error) {
               toast.update(loading,{
                    render: error instanceof Error ? error.message : "Erreur lors de la modification",
                    type:"error",
                    autoClose:3000,
                    isLoading:false,
                    closeButton:true
               })
          } finally {
               setLoading(false);
               handleClose();
               onEdit()
          }
          
     };
     const onUserEdit = async (name:string, password?:string) => {
          setLoading(true);
          const loading= toast.loading("Mise à jour en cours...");
          try {
               await updateUserById({name:name, avatarId:undefined, password:user.password || undefined});
               toast.update(loading,{
                    render:"Modifucation effectuée(s)",
                    type:"success",
                    autoClose:3000,
                    isLoading:false,
                    closeButton:true
               });
          } catch (error) {
               toast.update(loading,{
                    render: error instanceof Error ? error.message : "Erreur lors de la modification",
                    type:"error",
                    autoClose:3000,
                    isLoading:false,
                    closeButton:true
               })
          } finally {
               setLoading(false);
               handleClose();
               onEdit()
          }
          
     };

     const onAgreementSubmit = async (id:string, status: AgreementStatus) => {
          setLoading(true);
          const toastLoad = toast.loading("Traitement en cours...");

          try {
               await updateUserAgreementById(id, status);
               toast.update(toastLoad, {
                    render:"Soumission réussi",
                    type:"success",
                    autoClose:5000,
                    isLoading:false,
                    closeButton:true
               });
               
          } catch (error) {
               toast.update(toastLoad, {
                    render:"Erreur pendant la soumission",
                    type:"error",
                    autoClose:5000,
                    isLoading:false,
                    closeButton:true
               });
          } finally {
               setLoading(false);
               handleClose()
          }
     };
     
     const onAccountDelete = async () => {
          setLoading(true);
          const loading= toast.loading("Suppression en cours...");
          try {
               await deleteUserById();
               onSignOut();
               toast.update(loading,{
                    render:"Votre compte a été supprimer\nNous expérons vous retrouver vite.",
                    type:"success",
                    autoClose:3000,
                    isLoading:false,
                    closeButton:true
               });               
          } catch (error) {
               toast.update(loading,{
                    render:error instanceof Error
                         ? error.message
                         :"Erreur lors de la suppression!",
                    type:"error",
                    autoClose:3000,
                    isLoading:false,
                    closeButton:true
               });               
          } finally {
               handleClose()
          }
     };
     
     React.useEffect(()=>{
          const load_data = async () => {
               setLoading(true);
               const [agreementsData, userAgreementsData, userSessions] = await Promise.all([
                    getAgreements(),
                    getCurrentAgreements(),
                    getUserSessions(),
               ]);
               setLoading(false)
          };

          if (!userGet?.id) return;

          load_data()
     },[])

     const termsAgreement = userAgreements.find((item) => item?.agreement?.type === "terms_of_service");
     const termsAcceptedAt = termsAgreement?.acceptedAt ? new Date(termsAgreement.acceptedAt) : null;

     return (
          <Modal
               buttonClassName=''
               buttonContent ={
                    button 
                    ? button
                    
                    :    <button 
                              className=' '
                              onClick={()=>{
                              }}
                         >
                              Paramètres
                         </button>                    
               }
               modalBackgroundActions={handleClose}
               isOpen={openSettingModal}
               setIsOpen={(isOpen) => {
                    setOpenSettingModal(isOpen);
               }}
               closeBtnClassName=' absolute max-[485px]:top-1 top-3 max-[485px]:right-1 right-3 p-1.5 bg-amber-400/50 hover:bg-amber-400/60 active:bg-amber-400/60 text-krono-navy-800/90 hover:text-krono-navy-800 active:text-krono-navy-800 border-[1.3px] border-transparent hover:border-amber-400/75 active:border-amber-400/75 font-semibold rounded-lg cursor-pointer button'
               closeBtnContent={
                    <X size={20} strokeWidth={2} className=' ' />
               }
          >
               <div className=' w-[65vw] h-[85vh] max-md:w-[95vw] max-[1080px]:md:w-[75VW] flex flex-col justify-start items-start backdrop-blur-sm text-krono-navy-800/75 font-dm_sans rounded-2xl bg-krono-gray-200/50 border[1.5px] borderkrono-10/30 overflow-hidden '
                    style={{scrollbarWidth: "none"}}
               >
                    {/* <div className='slideintoright w-full text-[18px] p-2 ' >
                         <div className=' text-[20px] font-bricolage_grotesque font-[430] ' >Paramètres</div>
                         <div className=' ' >Gérez votre compte utilisateur.</div>
                    </div>

                    <div className=' w-full h-[1.35px] mb-2 bg-current/40 rounded-full ' /> */}

                    <div className=' w-full h-full flex max-md:flex-col justify-between max-md:justify-start items-start gap-2.5 rounded2xl overflow-hidden '>
                         <div className=' w-[14rem] max-md:w-full h-full max-md:h-fit flex flex-col justify-start items-start gap-3 p-2 bg-krono-white/80 backdrop-blur-[2px] font-bricolage_grotesque md:rounded-r-xl'>
                              <div className=' text-[20px] font-[450] ' >
                                   Paramètres
                              </div>

                              <ScrollReveal origin="left" duration={0.8} ease="easeOut" className="w-full ">
                                   <div className=' slideinto-right flex md:flex-col gap-3 max-md:p-2 text-[16px] font-medium  max-md:overflow-x-auto max-md:snap-x max-md:snap-mandatory ' 
                                        // style= {{ scrollbarWidth:"none"}}                              
                                   >
                                        <button type='button' className={` shrink-0 w-full max-md:w-auto flex justify-start items-start gap-2 p-2 rounded-lg ${section === "account" ? " text-krono-navy-800/90 bg-slate-400/50" : " italic"} cursor-pointer button transition-all duration-300 ease `} 
                                             onClick={()=>{
                                                  setSection("account");
                                             }}
                                        >
                                             <div className=' flex justify-center items-center p-0.5 rounded-full border-[1.5px] border-current ' >
                                                  <User size={18} strokeWidth={1.5} />
                                             </div> 
                                             <div>Compte</div> 
                                        </button>
                                        <button type='button' className={` shrink-0 w-full max-md:w-auto flex justify-start items-start gap-2 p-2 rounded-lg ${section === "privacy_data" ? " text-krono-navy-800/90 bg-slate-400/50" : " italic"} cursor-pointer button transition-all duration-300 ease `} 
                                             onClick={()=>{
                                                  setSection("privacy_data");
                                             }}
                                        >
                                             <div className=' w-fit flex justify-center items-center p-0.75 rounded-full border-[1.5px] border-current ' >
                                                  <Shield size={18} strokeWidth={1.5} />
                                             </div>
                                             <div>Données et Confidentialité</div>
                                        </button>
                                        <button type='button' className={` shrink-0 w-full max-md:w-auto flex justify-start items-center gap-2 p-2 text-start rounded-lg ${section === "about" ? " text-krono-navy-800/90 bg-slate-400/50" : " italic"} cursor-pointer button transition-all duration-300 ease `} 
                                             onClick={()=>{
                                                  setSection("about");
                                             }}
                                        >
                                             <div className=' w-fit flex justify-center items-center p-px roundedfull border[1.5px] bordercurrent ' >
                                                  <Info size={20} strokeWidth={1.5} />
                                             </div>
                                             <div>À propos</div>
                                        </button>
                                   </div>
                              </ScrollReveal>
                         </div>

                         <div className=' w-full h-full min-h-0 flex flex-col justify-start items-start gap-4 text-[18px] py-2 px-1 overflow-auto scroll-auto snap-y snap-mandatory '>
                              {section === "account" && (
                                   <div className=' slide-top w-full flex flex-col justify-start items-start gap-6 pb-4 ' >
                                        
                                        <div className=' w-full flex justify-start items-center gap-2 text-[17px] font-medium ' >
                                             <div className=' flex justify-center items-center p-1 border-[1.3px] border-cyan-500/80 rounded-full ' >
                                                  <span className=' w-2.5 h-2.5 rounded-full bg-cyan-500/80 ' />
                                             </div>
                                             <div className=' w-full flex justify-start items-center gap-2 text-krono-white/80 ' >
                                                  Informations du compte.
                                                  <div className='  min-w-0 flex-1 h-[1.35px] bg-cyan-500/80 rounded-full ' />
                                             </div> 
                                        </div>
                                        
                                        <ScrollReveal duration={0.8} ease="easeOut" className="w-full ">
                                             <div className=' isolate relative w-full flex max-[485px]:flex-col justify-start items-center gap-3 p-3 bg-krono-white/80 rounded-xl ' >
                                                  <CompteBackground
                                                       className=' absolute -top-12 right-0 w-full h-fit flex justify-end items-center text-krono-navy-800/12 overflow-hidden -z-50'
                                                       svgClassName=' relative -right-8 animate-[rotate_60s_linear_infinite] '
                                                  />
                                                  
                                                  <div className={` shrink-0 relative isolate w-45 h-50 border-3 ${edit ? "border-amber-400/75" : "border-krono-gray-500/90"} border-dashed rounded-squircle object-cover overflowhidden z-10 `} >
                                                       <Tooltip content={"Avatar Kröno"} type="onHover" position="top" align="start" gap={10} 
                                                            wrapperClassName=' w-full h-full '
                                                            className=" w-fit bg-cover bg-krono-navy-800/75 backdrop-blur-[3px] text-nowrap text-krono-white/90 font-[450] rounded-lg p-1.5 text-sm z-10"
                                                            tailClassName="bg-linear-to-tl from-krono-navy-800/75 from-48% to-30% to-transparent backdropblur-[1px] w-2.5 h-2.5 "
                                                       >{!loading
                                                            ?    <Image 
                                                                      src={userImage && userImage?.image_url !== "" ? userImage.image_url : "/assets/default_avatar.png"} 
                                                                      alt="User avatar picture" 
                                                                      width={500} 
                                                                      height={500}
                                                                      loading='eager' 
                                                                      className=' w-full h-full bg-cover bg-center rounded-squircle z-0' 
                                                                 />                                                            

                                                            :    <div className=' w-full h-full flex justify-center items-center p-2 ' >
                                                                      <Loader2 size={42} strokeWidth={2} className=' text-krono-amber-400/90 animate-spin transition-all duration-300 ease ' />
                                                                 </div>
                                                       }
                                                       </Tooltip>
                                                       
                                                       <div className={` group/pen absolute ${edit ? "top-[97%]" : "top-9/10"} left-4 text-[14px] z-20 `}
                                                            onClick={()=>{
                                                                 setEdit((prev) => !prev);
                                                            }}
                                                       >
                                                            {!edit 
                                                                 ?    <button type='button' className=' flex justify-start items-center gap-2 p-1 bg-krono-white/80 hover:bg-krono-white/90 active:bg-krono-white/90 rounded-b-lg rounded-tl-lg cursor-pointer transition-all duration-250 ease button ' >
                                                                           <UserPen size={20} strokeWidth={2} className=' group-hover/pen:fill-current transition-all duration-300 ease-in-out' />
                                                                           {/* Editer */}
                                                                      </button>

                                                                 :    <div className=' flex justify-start items-center gap-3 ' >
                                                                           <button type='button' className=' flex justify-start items-center gap-2 p-1 bg-amber-300/60 hover:bg-amber-300/70 backdrop-blur-[3px] rounded-lg cursor-pointer transition-all duration-250 ease button ' >
                                                                                <RotateCcw size={18} strokeWidth={2} className=' rotate-160 group-hover/pen:rotate-0 transition-all duration-300 ease-in-out' />
                                                                                Annuler
                                                                           </button>

                                                                           <button type='button' className=' slide-into-right flex justify-start items-center gap-2 p-1 hover:font-medium bg-green-300/50 hover:bg-green-300/60 backdrop-blur-[3px] rounded-lg cursor-pointer transition-all duration-250 ease button ' 
                                                                                onClick={()=>{
                                                                                     if (avatar?.length) {
                                                                                          onAVatarEdit(avatar[0]);
                                                                                     }
                                                                                }}
                                                                           >
                                                                                <Check size={18} strokeWidth={2} className=' group-hover/pen:scale-105 transition-all duration-300 ease-in-out' />
                                                                                Conserver
                                                                           </button>
                                                                      </div>
                                                            }
                                                       </div>

                                                       <DragAndDrop
                                                            className={` absolute top-1/2 right-1/2 -translate-y-1/2 translate-x-1/2 w-full h-full text-[15px] font-medium ${edit ? " flex " : " hidden " } flex-col items-center justify-center gap4 border[1.5px] borderdashed borderkrono-600/10 roundedxl p2 cursor-pointer hoverborder-krono-gray-500/30 rounded-[30%_30%_30%_30%_/30%_30%_30%_30%] overflow-hidden transition-all duration-300 ease-in-out z-10 `}
                                                            id='avatarImage'
                                                            multiple={true}
                                                            accept="image/*"
                                                            maxSize={3.5}
                                                            maxItems={1}
                                                            onFilesSelected={(coverImage:File[])=>{
                                                                 setavatar([...coverImage]);
                                                            }} 
                                                            filesSelected={avatar ?? []}
                                                            content={
                                                                 <div className=" slide-top relative isolate w-full h-full flex flex-col justify-end items-center gap-4 p2 bg-krono-gray-500/45 " >
                                                                      {avatar && (avatar?.length > 0) 
                                                                           ?(   avatar?.map((file: File, index: number) => (
                                                                                     <div key={`${file.name}_${index}`} className=" relatie absolute top-1/2 right-1/2 -translate-y-1/2 translate-x-1/2 w-full h-full flex flex-col justify-center items-center gap1 z-0">
                                                                                          <div className=' w-full h-full w20 h20 object-cover rounded-lg border[1.4px] borderamber-400/75 overflow-hidden '>
                                                                                               <img 
                                                                                                    src={URL.createObjectURL(file)} 
                                                                                                    // src={typeof file === 'string' 
                                                                                                    // ? file  // Si c'est déjà une URL
                                                                                                    // : file instanceof File 
                                                                                                    //      ? URL.createObjectURL(file)  // Si c'est un File
                                                                                                    //      : ''  // Fallback
                                                                                                    // } 
                                                                                                    alt={file.name} 
                                                                                                    width={500}
                                                                                                    height={500}
                                                                                                    loading="eager"
                                                                                                    className="w-full h-full " 
                                                                                               />
                                                                                          </div>
                                                                                          
                                                                                          <button type='button' className=' absolute top-4 right-4 text-red-400/80 hover:text-red-400 bg-krono-navy-900/60 p-1.5 rounded-full cursor-pointer hover:scale-108 hover:rotate-90 transition-all duration-250 ease '
                                                                                               onClick={(e)=>{
                                                                                                    setavatar(null);
                                                                                               }} 
                                                                                               disabled={loading}
                                                                                               style={
                                                                                                    loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                                                               }
                                                                                          >
                                                                                               <X size={20} strokeWidth={3}  />
                                                                                          </button>                              
                                                                                     </div>
                                                                                ))
                                                                           )
                                                                           :(
                                                                                <div className=' absolute top-1/2 right-1/2 -translate-y-1/2 translate-x-1/2 wfull flex flex-row justify-center items-center p-px text-krono-white/90 textamber-400/75 z-0 button ' >
                                                                                     <ImageIcon size={40} strokeWidth={1.5} />
                                                                                </div>
                                                                           )
                                                                      }
                                                                      
                                                                      <div className=" w-full flex flex-row justify-center items-center gap-[0.3em] pb-3.5 p-1 text-[14px] text-krono-white/90 bg-krono-navy-800/60 backdrop-blur-[1px] roundedlg z-0 " >
                                                                           <div>
                                                                                <ImageUp size={24} strokeWidth={1.5} />
                                                                           </div>
                                                                           
                                                                           <div className=' underline underline-offset-3 ' >
                                                                                Importe une image
                                                                           </div>
                                                                      </div>
                                                                 </div>
                                                            }
                                                            disabled={loading}                    
                                                       />
                                                  </div>

                                                  <div className='  min-w-0 min-[485px]:h-full max-md:w-full min-[485px]:flex-1 flex flex-col max-[485px]:justify-start items-start justify-center gap-3 text-start font-bricolage_grotesque z-10 ' >
                                                       <div className=' shrink-0 ' >
                                                            <div className=' text-4xl font-medium  ' >
                                                                 {userGet?.user_name}
                                                            </div>
                                                            <div className=' shrink-0 flex justify-start items-center gap-1 text-[16px] max-md:text-[18px] textnowrap ' >
                                                                 <Mail size={17} strokeWidth={1.5} />: {userGet?.email || ""}
                                                            </div>
                                                       </div>

                                                       <div className=' shrink-0 w-full flex flex-col justify-center items-center mt-4 text-[15px] ' >                                             
                                                            <button
                                                                 className=" self-end shrink-0 flex flex-row justify-start items-center gap-2 p-2 uppercase font-medium rounded-lg bgred-300/45 hoverbg-red-300/55 bg-linear-to-br from-10% from-krono-navy-800/45 to-amber-400/80 hover:scale-105 active:scale-105 backdrop-blur-[1px] hover:backdrop-blur-xs cursor-pointer shadow-md shadow-black/25 button active:shadow-none z-10 transition-all duration-250 ease-in-out button "
                                                                 onClick={onSignOut}
                                                            >
                                                                 <LogOut size={20} strokeWidth={2} className=' textred-400/70 ' />
                                                                 <div>Se déconnecter</div>
                                                            </button>
                                                       </div>
                                                  </div>

                                                  <div className="absolute inset-0 h-full w-full bg-[linear-gradient(to_right,#55627034_0.5px,transparent_0.5px),linear-gradient(to_bottom,#55627034_0.5px,transparent_0.5px)] bg-size-[45px_45px] mask[radial-gradient(ellipse_50%_90%_at_50%_50%,#000_88%,transparent_100%)] -z-50"/>
                                                  
                                                  <div  className={` flex slide-bottom absolute top-[105%] left-1/2 -translate-x-1/2 flex-col justify-center items-center gap-1 text-amber-400/80 z-20`}>
                                                       {/* <div>Défiler</div> */}
                                                       <ChevronDown size={35} strokeWidth={2} className=" animate-bounce text-amber-400/80 " />
                                                  </div>
                                             </div>
                                        </ScrollReveal>
                                        
                                        <ScrollReveal duration={0.8} ease="easeOut" className="w-full z-10 ">
                                             <form className={` w-full grid grid-cols-2 max-md:grid-cols-1 gap-3 p-2 bg-krono-gray-200/55 rounded-xl mt-4 `}
                                                  onSubmit={(e)=>{
                                                       e.preventDefault();
                                                       if (!user.name) {
                                                            toast.error("Veuillez remplire le champs nom d'utilisateur");
                                                            return;
                                                       }
                                                       if (user.password) { 
                                                            if (user.password.length < 8) {
                                                                 toast.error("Le mots de pass est bien cours!\nEntrez au moins 8 caractères chiffres, nombres, caractères spéciaux compris pour plus de sécurité!");
                                                                 return;
                                                            }
                                                            if (user.password !== user.password2) {
                                                                 toast.error("Les mots de pass de correspondent pas!");
                                                                 return;
                                                            }
                                                       }
                                                       onUserEdit(user.name, user.password || undefined);
                                                  }}
                                             >
                                                  <label htmlFor='userName' 
                                                       className=' md:col-span-2 w-full bg-krono-white/80 p-2 rounded-xl '
                                                  >
                                                       <div className=' flex justify-start items-center gap-2 pl-1 mb-0.5 text-[15px] '>
                                                            <User size={18} strokeWidth={1.5} />
                                                            <span>Nom d'utilisateur</span>
                                                       </div>
                                                       
                                                       <input 
                                                            type='text' 
                                                            id='userName' 
                                                            placeholder="Tim oooo..."
                                                            // required 
                                                            ref={nameRef}
                                                            className=' w-full font-medium focus:border-krono-gray-500/90 focus:outline-0 border-[1.5px] border-krono-gray-500/60 p-1.5 rounded-xl placeholder:font-normal '
                                                            value={user.name}
                                                            onChange={(e) => {
                                                                 setUser(prev=>({...prev, ["name"]: e.target.value}));
                                                            }}
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       />
                                                  </label>

                                                  <PassWord
                                                       label="Mot de passe"
                                                       placeholder="••••••••"
                                                       required={false}
                                                       value={user.password}
                                                       onChange={(e) => setUser(prev => ({ ...prev, password: e.target.value }))}
                                                       loading={loading}
                                                       labelClassName={`w-full bg-krono-white/80 p-2 rounded-xl `}
                                                       legendClassName={` justify-start items-center gap-2 pl-1 mb-0.5 text-[15px] `}
                                                       className={`w-full font-medium focus:border-krono-gray-500/90 focus:outline-0 border-[1.5px] border-krono-gray-500/60 p-1.5 pr-9 rounded-xl placeholder:font-normal `}
                                                       hideBntClassName={`absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center text-current/60 hover:text-current transition-colors disabled:pointer-events-none disabled:opacity-40 cursor-pointer`}
                                                  />

                                                  <PassWord
                                                       label="Confirmer ce mot de passe"
                                                       placeholder="••••••••"
                                                       required={false}
                                                       value={user.password2}
                                                       onChange={(e) => setUser(prev => ({ ...prev, password2: e.target.value }))}
                                                       loading={loading}
                                                       labelClassName={`w-full bg-krono-white/80 p-2 rounded-xl `}
                                                       legendClassName={` justify-start items-center gap-2 pl-1 mb-0.5 text-[15px] `}
                                                       className={`w-full font-medium focus:border-krono-gray-500/90 focus:outline-0 border-[1.5px] border-krono-gray-500/60 p-1.5 pr-9 rounded-xl placeholder:font-normal `}
                                                       hideBntClassName={`absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center text-current/60 hover:text-current transition-colors disabled:pointer-events-none disabled:opacity-40 cursor-pointer`}
                                                  />

                                                  <div ref={btnsRef} className={` slide-top w-full md:col-span-2 ${edit ? "" : ""} flex justify-end items-center gap-3 mt-2 font-medium `} >
                                                       <button type="button"
                                                            className=' bg-amber-400/50 hover:bg-amber-400/60 text-center text-[16px] text-krono-white/80 hover:text-krono-white/90 p-2 rounded-lg hover:-translate-y-1 cursor-pointer button transition-all duration-250 ease button  '
                                                            onClick={()=>{
                                                                 handleClose()
                                                            }}
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       >
                                                            Annuler
                                                       </button>

                                                       <button type="submit"
                                                            className=' flex justify-center items-center gap-2.5 bg-krono-emerald-500/50 hover:bg-krono-emerald-500/65 text-center text-[16px] text-krono-white/80 hover:text-krono-white/90 p-2 rounded-lg hover:-translate-y-1 cursor-pointer button transition-all duration-250 ease button '
                                                            onClick={()=>{
                                                            }}
                                                            disabled={loading}
                                                            style={
                                                                 loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                                                            }
                                                       >
                                                            <Save size={20} strokeWidth={1.5} />  Enregistrer
                                                       </button>
                                                  </div>
                                             </form>
                                        </ScrollReveal>

                                        <div className=' relative w-full flex flex-col justify-start items-center gap-3 p-2 pb-4  bg-krono-white/58 rounded-xl backdrop-blur-[1px] overflow-hidden ' >   
                                             <div className=' w-full flex justify-start items-center gap-2 text-[17px] font-medium ' >
                                                  <div className=' flex justify-center items-center p-1 border-[1.3px] border-krono-emerald-500/80 rounded-full ' >
                                                       <span className=' w-2.5 h-2.5 rounded-full bg-krono-emerald-500/80 ' />
                                                  </div>
                                                  <div className=' w-full flex justify-start items-center gap-2 ' >
                                                       Sessions actives (<span className=' font-bricolage_grotesque text-xl font-semibold'>{userSessions.length ?? 0}</span>)
                                                       <div className='  min-w-0 flex-1 h-[1.35px] bg-krono-emerald-500/80 rounded-full ' />
                                                  </div> 
                                             </div>

                                             <div className=' w-full flex flexcol flex-row justify-start items-start gap-3 ' >
                                                  <div className=' text-center ' >Révoquer toutes mes <span className=' font-bold ' >autres sessions</span></div>

                                                  <Modal 
                                                       buttonClassName=" selfend"
                                                       buttonContent={
                                                            <Tooltip content={"Révoquer toutes les autres sessions"} type="onHover" position="top" align="end" gap={5} 
                                                                 className=" w-fit bg-krono-navy-800/75 backdrop-blur-[3px] text-nowrap text-krono-white/90 font-[450] rounded-lg p-1.5 text-sm z-10"
                                                                 tailClassName=" bg-linear-to-br from-transparent from-59% to-70% to-krono-navy-800/75 backdropblur-[1px] w-2.5 h-2.5 "
                                                            >
                                                                 <button type="button"
                                                                      className=' flex justify-center items-center gap-2 text[17px] py-1.5 px-2 bg-krono-red-500/45 backdrop-blur-[2px] rounded-xs cursor-pointer button transition-all duration-230 ease-in-out '
                                                                      disabled={loading}
                                                                      style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
                                                                 > 
                                                                      <LogOut size={18} strokeWidth={2} />  
                                                                      {/* <span>Tout déconnecter</span>                                                      */}
                                                                 </button>
                                                            </Tooltip>
                                                       }
                                                       isOpen={openModals["revokeAllSessions"]} 
                                                       setIsOpen={(isOpen) => {
                                                            setOpenModals(prev => ({...prev, ["revokeAllSessions"]: isOpen}));
                                                       }}
                                                  >
                                                       <div className=' slide-bottom isolate relative w-[40vw] h-[60vh] min-[485px]:max-md:w-[70vw] max-[485px]:w-[90vw] flex flex-col justify-center items-center gap-4 p-4 bg-amber-400/10 bgkrono-950/6 backdrop-blur-sm text-gray-50/90 textkrono-10 border-[1.3px]border-amber-500/75 rounded-2xl overflow-auto snap-y snap-mandatory transition-all duration-250 ease-cubic-bezier '
                                                            style={{scrollbarWidth: "none"}}
                                                       >
                                                            <div className=' text-[18px] text-center z-10 '>
                                                                 <span className=' text-amber-400/75 ' > Déconnexion de toutes vos autres sessions </span><br /><br />
                                                                 <span className=' font-medium' >À l'exception de l'actuelle session sur cet appareil </span>
                                                                 <span className=' bg-amber-400/25 px-px ' >toutes vos sessions sur vos différents appareils vont êtres déconnectées!</span>                                                             
                                                                 <br />Êtes-vous sûr de vouloir continuer ?
                                                            </div>
                                   
                                                            <div className=' w-full flex flex-row justify-center items-center gap-6 z-10 ' >
                                                                 <button type='button' className='bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-gray-200/90 text-red-400/60 font-semibold p-2 rounded-xl cursor-pointer button '
                                                                      onClick={()=>{
                                                                           onRevokeOthersSessions()
                                                                      }}
                                                                      disabled={loading}
                                                                      style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
                                                                 >
                                                                      Oui, déconnect
                                                                 </button>
                                   
                                                                 <button className='bg-amber-500/15 hover:bg-amber-500/25 border-[1.3px] border-transparent hover:border-amber-500/75 text-amber-400/75 hover:text-amber-400/95 font-semibold py-2 px-4 rounded-xl cursor-pointer button '
                                                                      onClick={()=>{
                                                                           setOpenModals(prev => ({...prev, ["revokeAllSessions"]: false}))
                                                                      }}
                                                                      disabled={loading}
                                                                      style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
                                                                 >
                                                                      Non, annuler
                                                                 </button>
                                                            </div>

                                                            <div className={` absolute top-38 left-15 w-20 h-20 rounded-full blur-[15px] opacity0 bg-radial from-gray-200/25 to-transparent z-0 `} />
                                                            <div className={` absolute -bottom-8 -right-8 w-45 h-35 rounded-full blur-[20px] opacity0 bg-radial from-krono-red-500/25 to-transparent z-0 `} />
                                                       </div>                            
                                                  </Modal>
                                             </div>

                                             <Table
                                                  className=' w-full text-[15px] font-normal border-collapse bg-krono-white/25 backdrop-blur-[1px] rounded-lg shadow-md shadow-black/30 overflow-hidden '
                                                  headRowChildren={[
                                                       <div className=' font-medium p-1.5 max-[485px]:p-1 text-center borderborder-krono-gray-500/90' >
                                                            Appareil
                                                       </div>,
                                                       <div className=' font-medium p-1.5 max-[485px]:p-1 text-center borderborder-krono-gray-500/90' >
                                                            Créée
                                                       </div>,
                                                       <div className=' font-medium p-1.5 max-[485px]:p-1 text-center borderborder-krono-gray-500/90' >
                                                            Mise à jour
                                                       </div>
                                                  ]}
                                                  indiceColumnHeadContent={
                                                       <div className=' w5 ' >
                                                            #
                                                       </div>
                                                  }
                                                  tHeadClassName='  '
                                                  tBodyClassName=' '
                                                  headRowClassName=' text-[16px] border-b border-b-krono-gray-500/90 '
                                                  headChildrenClassName=' font-medium text-center borderborder-krono-gray-500/90 bg-krono-white/20 backdrop-blur-[1px] '
                                                  headIndiceColumnClassName=' w-8 max-[485px]:w-6 font-medium text-center borderborder-krono-gray-500/90 bg-krono-white/20 backdrop-blur-[1px] '
                                                  wrapperClassName=' max-h-[45vh] overflow-y-auto scrollbar-gutter:stable overflow-auto scroll-auto snap-y snap-mandatory '
                                                  childrenClassName='  hover:bg-krono-gray-500/20 focus-within:bg-krono-gray-500/20 active:bg-krono-gray-500/20 transition-transform duration-250 ease-in-out '
                                                  childrenRowClassName=' '
                                                  indiceColumnClassName=' w-8 max-[485px]:w-6 font-[550] py-1.5 pl-1.5 pr-0.5 max-[485px]:py-1 max-[485px]:pl-1 text-center borderborder-krono-gray-500/90 '
                                                  withIndiceColumn
                                                  decreasingIndice
                                             >
                                                  {!loading
                                                       ? userSessions.length > 0 
                                                            ? [...userSessions.map((s, i)=>{
                                                                 return (
                                                                      [
                                                                           <div key={`${s.id}µ${s.createdAt}µAppareilµ${i}`} className=' relative text-center p-1.5 max-[485px]:p-1 overflowhidden ' >
                                                                                {s.isCurrent &&(
                                                                                     <div className={` absolute top-1/2 -translate-y-1/2 left-1 flex flex-col justify-center items-center gap-2 `}>
                                                                                          <div className={` w-3 h-3 flex justify-center items-center rounded-full bg-krono-emerald-500/80 }`}>
                                                                                               <span className={` w-3 h-3 rounded-full transition-all duration-600 ease animate-ping z-10 bg-krono-emerald-500/80`} />
                                                                                          </div>
                                                                                     </div>
                                                                                )}
                                                                                {s.browser} ({s.os})                                                                                
                                                                           </div>,                                                            
                                                                           <div key={`${s.id}µ${s.createdAt}µCrééµ${i}`} className=' text-center p-1.5 max-[485px]:p-1 ' >
                                                                                {`${formatDate(s.expiresAt, s.createdAt, undefined, "", "", true)}`}
                                                                           </div>,
                                                                           <div key={`${s.id}µ${s.createdAt}µMis-à-jourµ${i}`} className=' flex justify-start items-center gap-1 p-1.5 max-[485px]:p-1 text-center ' >
                                                                                <div>{`${formatDate(s.createdAt, s.lastActiveAt, undefined, "", "", true)}`}</div>
                                                                                
                                                                                {!s.isCurrent &&
                                                                                     (                                                                                     
                                                                                          <Tooltip 
                                                                                               content={                                                                                                                                                                                               
                                                                                                    <button type="button"
                                                                                                         className=' flex justify-start items-center gap-2 text[17px] font-medium p-1.5 bg-krono-red-500/60 rounded-lg cursor-pointer button transition-all duration-230 ease-in-out '
                                                                                                         onClick={()=>{
                                                                                                              onRevokeSession(s.id);
                                                                                                         }}
                                                                                                         disabled={loading}
                                                                                                         style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
                                                                                                    > 
                                                                                                         <LogOut size={18} strokeWidth={2} />  
                                                                                                         <span>Déconnecter</span>                                                     
                                                                                                    </button>
                                                                                               } 
                                                                                               type="onClick" position="left" align="center" gap={1} 
                                                                                               className=" isolate w-fit bg-gray-400/50 backdrop-blur-[2px] font-[450] rounded-lg z-10 "
                                                                                               tailClassName="bg-linear-to-tr from-transparent from-59% to-70% to-gray-400/80 backdropblur-[2px] w-2.5 h-2.5 -z-1 "
                                                                                          >    
                                                                                               <button type='button' 
                                                                                                    className=' p0.5 cursor-pointer text-current hover:text-krono-navy-800 hover:scale-130 active:scale-95 transition-all duration-250 ease-cubic-bezier ' 
                                                                                                    onClick={()=>{

                                                                                                    }}
                                                                                               >
                                                                                                    <Ellipsis size={22} strokeWidth={1.5} className=' rotate-90' />
                                                                                               </button>
                                                                                          </Tooltip>
                                                                                     )
                                                                                }
                                                                           </div>,
                                                                      ]
                                                                 )
                                                                 })
                                                            ]
                                                            :[    
                                                                 [
                                                                      <div className=' text-center p-1.5 ' >
                                                                           ––
                                                                      </div>,                                                            
                                                                      <div className=' text-center p-1.5 ' >
                                                                           Aucune session active trouvée.
                                                                      </div>,
                                                                      <div className=' flex justify-center items-center gap-1 p-1.5 text-center ' >
                                                                           ––
                                                                      </div>,
                                                                 ]
                                                            ]
                                                       :[    
                                                            [
                                                                 <div className=' text-center p-2 ' >
                                                                      
                                                                 </div>,                                                            
                                                                 <div className=' w-full flex justify-center items-center p-2 ' >
                                                                      <Loader2 size={36} strokeWidth={2} className=' text-krono-amber-400/90 animate-spin transition-all duration-300 ease ' />
                                                                 </div>,
                                                                 <div className=' flex justify-center items-center gap-1 p-2 text-center ' >
                                                                      
                                                                 </div>,
                                                            ]
                                                       ]
                                                  }
                                             </Table>
                                        </div>

                                        <div className=' w-full overflow-hidden mt-8 mb-5 z-10 ' >
                                             <ScrollReveal origin='right' duration={0.8} ease="easeOut" className="w-full ">
                                                  <div className=' w-full flex justify-start items-center gap-2 text-[17px] font-[450] text-red-400' >
                                                       <div className=' flex justify-center items-center p-1 border-[1.3px] border-current/80 rounded-full ' >
                                                            <span className=' w-2.5 h-2.5 rounded-full bg-current' />
                                                       </div>
                                                       <div className=' w-full flex justify-start items-center gap-2 ' >
                                                            Zone dangereuse
                                                            <div className=' w-full h-[1.35px] min-w-0 flex-1 bg-current/40 rounded-full ' />
                                                       </div> 
                                                  </div>
                                             </ScrollReveal>
                                             
                                             <ScrollReveal duration={0.8} ease="easeOut" className="w-full ">
                                                  <div className=' w-full flex justify-between items-center gap-4 p-2 bg-red-300/30 backdrop-blur-[1Px] rounded-xl ' >
                                                       <div className=' font-medium ' >
                                                            Supprimer mon compte
                                                       </div>

                                                       <Modal 
                                                            buttonClassName=""
                                                            buttonContent={
                                                                <button
                                                                      className="flex flex-row justify-start items-center gap-2 p-2 font-[450] bg-red-400/35 hover:bg-red-400/50 hover:scale-105 active:scale-105 rounded-2xl cursor-pointer shadow-md shadow-black/25 button active:shadow-none  "
                                                                      onClick={()=>{}}
                                                                      disabled={loading}
                                                                      style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
                                                                 >
                                                                      <Trash2 size={20} strokeWidth={1.5} />
                                                                      <div>Supprimer</div>
                                                                 </button>
                                                            }
                                                            isOpen={openModals["deleteUser"]} 
                                                            setIsOpen={(isOpen) => {
                                                                 setOpenModals(prev => ({...prev, ["deleteUser"]: isOpen}));
                                                            }}
                                                       >
                                                            <div className=' slide-bottom isolate relative w-[40vw] h[75vh] min-[485px]:max-md:w-[70vw] max-[485px]:w-[90vw] flex flex-col justify-start items-center gap-4 p-4 bg-amber-400/7 bgkrono-950/6 backdrop-blur-sm text-gray-50/90 textkrono-10 border-[1.3px]border-amber-500/75 rounded-2xl overflow-auto snap-y snap-mandatory transition-all duration-250 ease-cubic-bezier '
                                                                 style={{scrollbarWidth: "none"}}
                                                            >
                                                                 <div className=' text-[18px] text-center z-10 '>
                                                                      <span className=' text-amber-400/75 ' >Suppression définitive de votre compte Kröno</span><br /><br />
                                                                      <span className=' text-justify ' >
                                                                           Vos informations, contenus et documents seront supprimés de manière définitive et ne pourront pas être récupérés. <br />
                                                                           Cela inclut vos identités professionnelles, vos documents et toutes les informations associées à votre compte.
                                                                      </span>
                                                                      Cette action est irréversible et entraînera la perte de toutes vos données.                                                         
                                                                      <br />Êtes-vous sûr de vouloir continuer ?
                                                                 </div>
                                        
                                                                 <div className=' w-full flex flex-row justify-center items-center gap-6 z-10 ' >
                                                                      <button type='button' className='bg-red-500/15 hover:bg-red-500/20 border-[1.3px] border-transparent hover:border-red-500/75 hover:text-krono-gray-200/90 text-red-400/60 font-semibold p-2 rounded-xl cursor-pointer button '
                                                                           onClick={()=>{
                                                                                onAccountDelete()
                                                                           }}
                                                                           disabled={loading}
                                                                           style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
                                                                      >
                                                                           Oui, Certain
                                                                      </button>
                                        
                                                                      <button className='bg-amber-500/15 hover:bg-amber-500/25 border-[1.3px] border-transparent hover:border-amber-500/75 text-amber-400/75 hover:text-amber-400/95 font-semibold py-2 px-4 rounded-xl cursor-pointer button '
                                                                           onClick={()=>{
                                                                                setOpenModals(prev => ({...prev, ["deleteUser"]: false}));
                                                                           }}
                                                                           disabled={loading}
                                                                           style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
                                                                      >
                                                                           Non, annuler
                                                                      </button>
                                                                 </div>

                                                                 <div className={` absolute top-38 left-15 w-20 h-20 rounded-full blur-[15px] opacity0 bg-radial from-gray-200/25 to-transparent z-0 `} />
                                                                 <div className={` absolute -bottom-8 -right-8 w-45 h-35 rounded-full blur-[20px] opacity0 bg-radial from-krono-red-500/25 to-transparent z-0 `} />
                                                            </div>                            
                                                       </Modal>
                                                  </div>
                                             </ScrollReveal>
                                        </div>
                                   </div>
                              )}
                              {section === "privacy_data" && (
                                   <div className=' slidetop w-full flex flex-col justify-start items-start gap-6 pb-4 ' >
                                        <div className=' relative w-full flex flex-col justify-start items-center gap-3 p-3 bg-krono-gray-200/55 rounded-xl backdrop-blur-[1px] overflow-hidden ' >                                        
                                             {/* <Shield size={32} strokeWidth={0.25} className=' absolute top-1/2 -translate-y-1/2 -right-6 w-1/2 h-1/2 fill-amber-400/35 blur-xs ' /> */}
                                             <SecurityBackground
                                                  className="absolute inset-0 h-full w-full textamber-300/50 isolate -z-10"
                                                  svgClassName="absolute top-1/2 -translate-y-1/2 -right-4 w-1/2 h-1/2 text-current"
                                             />
                                             
                                             <ScrollReveal origin='right' duration={0.8} ease="easeOut" className="w-full ">
                                                  <div className=' w-full flex justify-start items-center gap-2 text-[17px] font-medium font-bricolage_grotesque ' >
                                                       <div className=' flex justify-center items-center p-1 border-[1.3px] border-amber-300/80 rounded-full ' >
                                                            <span className=' w-2.5 h-2.5 rounded-full bg-amber-300/80 ' />
                                                       </div>
                                                       <div className=' w-full flex justify-start items-center gap-2 ' >
                                                            Confidentialité
                                                            <div className='  min-w-0 flex-1 h-[1.35px] bg-amber-300/80 rounded-full ' />
                                                       </div> 
                                                  </div>
                                             </ScrollReveal>

                                             <ScrollReveal duration={0.8} ease="easeOut" className="w-full ">
                                                  <div className=' w-full flex flex-col justify-start items-start gap-2 p-2 text-[17px] rounded-xl bg-krono-white/80 backdrop-blur-[2px] ' >
                                                       <div className=' flex justify-start items-center gap-2 text-[17px] font-medium font-bricolage_grotesque ' >
                                                            <div className=' p-1.5 bg-amber-300/30 backdrop-blur-[1px] rounded-lg '>
                                                                 <User size={20} strokeWidth={2} className='' />
                                                            </div>
                                                            Vos données
                                                       </div>

                                                       <div className=' text-justify' >
                                                            Vos informations, contenus et documents sont utilisés pour vous permettre de créer, gérer et publier vos identités professionnelles. 
                                                            Nous ne commercialisons en aucun cas vos données personnelles.
                                                       </div>
                                                  </div>
                                             </ScrollReveal>

                                             <ScrollReveal duration={0.8} ease="easeOut" className="w-full ">
                                                  <div className=' w-full flex flex-col justify-start items-start gap-2 p-2 text-[17px] rounded-xl bg-krono-white/80 backdrop-blur-[2px] ' >
                                                       <div className=' flex justify-start items-center gap-2 text-[17px] font-medium font-bricolage_grotesque ' >
                                                            <div className=' p-1.5 bg-cyan-400/30 backdrop-blur-[1px] rounded-lg '>
                                                                 <WandSparkles size={20} strokeWidth={2} className='' />
                                                            </div>
                                                            Fonctionnalités IA
                                                       </div>

                                                       <div className=' text-justify' >
                                                            Lorsque vous utilisez les fonctionnalités IA de Kröno, les informations nécessaires à la génération de votre demande peuvent être transmises au fournisseur de notre moteur d'IA. 
                                                            Nous limitons les données envoyées à ce qui est nécessaire au traitement demandé.
                                                       </div>
                                                  </div>
                                             </ScrollReveal>

                                             <ScrollReveal duration={0.8} ease="easeOut" className="w-full ">
                                                  <div className=' w-full flex flex-col justify-start items-start gap-2 p-2 text-[17px] rounded-xl bg-krono-white/80 backdrop-blur-[2px] ' >
                                                       <div className=' flex justify-start items-center gap-2 text-[17px] font-medium font-bricolage_grotesque ' >
                                                            <div className=' p-1.5 bg-krono-emerald-500/30 backdrop-blur-[1px] rounded-lg '>
                                                                 <BriefcaseBusiness size={20} strokeWidth={2} className='' />
                                                            </div>
                                                            Contenus professionnels
                                                       </div>

                                                       <div className=' text-justify' >
                                                            Vos CV, portfolios, projets et autres contenus restent associés à votre compte et à vos espaces. 
                                                            <br />Vous contrôlez ce que vous choisissez de publier.
                                                       </div>
                                                  </div>
                                             </ScrollReveal>

                                             <ScrollReveal duration={0.8} ease="easeOut" className="w-full ">
                                                  <div className=' w-full flex flex-col justify-start items-start gap-2 p-2 text-[17px] rounded-xl bg-krono-white/80 backdrop-blur-[2px] ' >
                                                       <div className=' flex justify-start items-center gap-2 text-[17px] font-medium font-bricolage_grotesque ' >
                                                            <div className=' p-1.5 bg-krono-violet-500/30 backdrop-blur-[1px] rounded-lg '>
                                                                 <ChartColumn size={20} strokeWidth={2} className='' />
                                                            </div>
                                                            Analytique
                                                       </div>

                                                       <div className=' text-justify' >
                                                            Kröno collecte certaines données d'utilisation de ses pages publiques afin de fournir des statistiques et d'améliorer le service. 
                                                            <br />Ces données sont utilisées à des fins d'analyse et ne sont pas destinées à identifier personnellement les visiteurs.
                                                       </div>
                                                  </div>
                                             </ScrollReveal>

                                             <ScrollReveal duration={0.8} ease="easeOut" className="w-full ">
                                                  <div className=' w-full flex flex-col justify-start items-start gap-2 p-2 text-[17px] rounded-xl bg-krono-white/80 backdrop-blur-[2px] ' >
                                                       <div className=' flex justify-start items-center gap-2 text-[17px] font-medium font-bricolage_grotesque ' >
                                                            <div className=' p-1.5 bg-krono-blue-500/20 backdrop-blur-[1px] rounded-lg '>
                                                                 <Info size={20} strokeWidth={2} className=' textkrono-250/90 ' />
                                                            </div>
                                                            En savoir plus
                                                       </div>

                                                       <div className=' text-justify' >
                                                            Consultez notre Politique de confidentialité pour connaître en détail les données collectées, leur utilisation et vos droits. <br />

                                                                                                                        <LegalModal
                                                                 document={PRIVACY_DOCUMENT}
                                                                 closeBtnClassName={LEGAL_CLOSE_CLASSNAME}
                                                                 buttonContent={
                                                                      <span className=' text-krono-blue-500/90 underline underline-offset-2 cursor-pointer'>
                                                                           Voir la politique de confidentialité
                                                                      </span>
                                                                 }
                                                            /> 
                                                       </div>
                                                  </div>
                                             </ScrollReveal>
                                        </div>
                                        
                                        <div className=' relative isolate w-full flex flex-col justify-start items-center gap-3 p-3 text-[16px] bg-krono-gray-200/55 rounded-xl backdrop-blur-[1px] overflow-hidden ' >
                                             <AccordsBackground
                                                  className=' absolute inset-0 w-full h-full overflow-hidden text-krono-blue-500/50 isolate -z-10 '
                                                  svgClassName=' absolute top-1/2 -right-4 -translate-y-1/2 w-1/2 h-1/2 -rotate-12 text-current '
                                             />

                                             <ScrollReveal origin='right' duration={0.8} ease="easeOut" className="w-full z-10">
                                                  <div className=' w-full flex justify-start items-center gap-2 text-[17px] font-medium font-bricolage_grotesque ' >
                                                       <div className=' flex justify-center items-center p-1 border-[1.3px] border-krono-white/90 rounded-full ' >
                                                            <span className=' w-2.5 h-2.5 rounded-full bg-krono-white/90 ' />
                                                       </div>
                                                       <div className=' w-full flex justify-start items-center gap-2 ' >
                                                            Accords
                                                            <div className='  min-w-0 flex-1 h-[1.35px] bg-krono-white/90 rounded-full ' />
                                                       </div> 
                                                  </div>
                                             </ScrollReveal>

                                             <ScrollReveal duration={0.5} ease="easeOut" className="w-full z-10 ">
                                                  <div className=' w-full flex flex-col justify-start items-center gap-2 p-2 bg-krono-white/80 rounded-lg ' >
                                                       <div className=' w-full flex justify-between items-center gap-2 ' >
                                                            <div className=' flex-1 flex justify-start items-center gap-2 ' >
                                                                <div className=' p-1.5 bg-krono-blue-500/15 backdrop-blur-[1px] rounded-lg '>
                                                                      <ScrollText size={20} strokeWidth={1.5} className=' ' />
                                                                 </div>

                                                                 Conditions d'utilisation 
                                                            </div>
                                                            
                                                            <LegalModal
                                                                 document={TERMS_DOCUMENT}
                                                                 closeBtnClassName={LEGAL_CLOSE_CLASSNAME}
                                                                 buttonContent={
                                                                      <span className=' flex justify-start items-center gap-2 p-1 text-[14px] text-krono-navy-800 underline underline-offset-2 font-bricolage_grotesque bg-krono-blue-500/20 hover:bg-krono-blue-500/30 active:bg-krono-blue-500/30 hover:scale-103 active:scale-103 transition-all duration-200 ease-cubic-bezier rounded-[5px] button cursor-pointer '>
                                                                           Lire
                                                                           <Glasses size={16} strokeWidth={1.5} className=' ' />
                                                                      </span>
                                                                 }
                                                            />
                                                       </div>

                                                       <div className=' w-full flex justify-between items-center gap-3' >
                                                            <div className=' text-[15px] ' >
                                                                 <div className=' flex justify-start items-center gap-1 ' >
                                                                      <span>version :</span>
                                                                      <span className=' font-medium font-bricolage_grotesque' >
                                                                           {TERMS_DOCUMENT.version}
                                                                      </span>  
                                                                 </div>

                                                                 <div className=' flex justify-start items-center gap-1' >
                                                                      Accepté le: 
                                                                      <span className=' font-medium font-bricolage_grotesque' >
                                                                           {termsAcceptedAt && !Number.isNaN(termsAcceptedAt.getTime())
                                                                                ? formatDate(termsAcceptedAt, termsAcceptedAt, 60, "", "")
                                                                                : "—"}
                                                                      </span>
                                                                 </div>                                                                                                                                
                                                            </div>

                                                       </div>
                                                  </div>
                                             </ScrollReveal>
                                        </div>

                                        <ConsentHistory />

                                   </div>
                              )}
                              {section === "about" && (
                                   <div className=' slidetop w-full flex flex-col justify-start items-start gap-6 pb-4 ' >
                                        <div className=' w-full overflow-x-hidden ' >
                                             <ScrollReveal origin='right' duration={0.8} ease="easeOut" className="w-full ">
                                                  <div className=' w-full ' >
                                                       <div className=' w-full flex justify-start items-center gap-2 text-[20px] font-medium font-bricolage_grotesque ' >
                                                            <div className=' flex justify-center items-center p-1 border-[1.3px] border-slate-400 rounded-full ' >
                                                                 <span className=' w-2.5 h-2.5 rounded-full bg-slate-400 ' />
                                                            </div>
                                                            <div className=' w-full flex justify-start items-center gap-2 ' >
                                                                 À propos de Krōno
                                                                 <div className='  min-w-0 flex-1 h-[1.35px] bg-slate-400 rounded-full ' />
                                                            </div> 
                                                       </div>

                                                       <div>Votre identité professionnelle, pensée pour évoluer.</div>
                                                  </div>
                                             </ScrollReveal>
                                        </div>

                                        <ScrollReveal duration={0.8} ease="easeOut" className="w-full ">
                                             <div className=' relative w-full flex flex-col justify-start items-center gap-3 p-2 bg-krono-gray-200/55 rounded-xl backdrop-blur-[1px] overflow-hidden ' >
                                                  <div className=' w-full p-2 text-[17px] rounded-xl bg-krono-white/80 backdrop-blur-[2px] ' >
                                                       Krōno est un espace dédié à la création et à la gestion de votre identité professionnelle.
                                                       <br />CV, portfolios, projets et candidatures sont réunis dans une expérience conçue pour vous aider à mieux présenter votre travail, selon chaque objectif professionnel.                                                  
                                                  </div>

                                                  <div className=' w-full flex flex-col justify-start items-start gap-3 p-2 rounded-xl bg-krono-white/80 backdrop-blur-[2px] ' >
                                                       <div className=' w-full flex justify-start items-center gap-2 p-2 border-b-[1.3px] border-current ' >
                                                            <div>Version: </div>                                            
                                                            <div className=' text-[18px] font-medium font-bricolage_grotesque' >0.1.0</div>                                            
                                                       </div>

                                                       <div className=' w-full flex flex-col justify-start items-start gap-2.5 pl-4 pb-3 '>
                                                            <div className=' font-medium' >Ressources</div>
                                                            <ContactModal
                                                                 buttonClassName=''
                                                                 buttonContent={
                                                                      <span className=' relative flex justify-start items-center gap-2 text-krono-blue-500/90 underline underline-offset-2 cursor-pointer '>
                                                                           <span className=' absolute top-1/2 -left-4 -translate-y-1/2 bg-krono-navy-800 w-2 h-2 rounded-[3px] ' />
                                                                           Centre d'aide
                                                                      </span>
                                                                 }
                                                            />

                                                            <LegalModal
                                                                 document={PRIVACY_DOCUMENT}
                                                                 closeBtnClassName={LEGAL_CLOSE_CLASSNAME}
                                                                 buttonContent={
                                                                      <span className=' relative flex justify-start items-center gap-2 text-krono-blue-500/90 underline underline-offset-2 cursor-pointer '>
                                                                           <span className=' absolute top-1/2 -left-4 -translate-y-1/2 bg-krono-navy-800 w-2 h-2 rounded-[3px] ' />
                                                                           Politique de Confidentialité
                                                                      </span>
                                                                 }
                                                            />

                                                            <LegalModal
                                                                 document={TERMS_DOCUMENT}
                                                                 closeBtnClassName={LEGAL_CLOSE_CLASSNAME}
                                                                 buttonContent={
                                                                      <span className=' relative flex justify-start items-center gap-2 text-krono-blue-500/90 underline underline-offset-2 cursor-pointer '>
                                                                           <span className=' absolute top-1/2 -left-4 -translate-y-1/2 bg-krono-navy-800 w-2 h-2 rounded-[3px] ' />
                                                                           Conditions d'utilisation
                                                                      </span>
                                                                 }
                                                            />
                                                       </div>
                                                  </div>

                                                  <ScrollReveal origin='right' duration={0.8} ease="easeOut" className="w-full ">
                                                       <div className=' w-full bg-linear-to-b from-transparent to-slate-400 backdrop-blur-[2px] p-2 rounded-xl shadow-2xs shadow-black/30 ' >
                                                            <div className=' text-[22px] font-bricolage_grotesque' >Kröno</div> 
                                                            <div>Votre travail mérite mieux qu'un profil générique.</div>
                                                       </div>
                                                  </ScrollReveal>
                                             </div>
                                        </ScrollReveal>
                                   </div>
                              )}
                         </div>
                    </div>
               </div>
          </Modal>
     )
};

function UserMenu({
     isOpen,
     onToggle,
     onSignOut,
     showLabels,
     user,
     userImage,
     onEdit,
     compact,
}: {
     isOpen: boolean;
     onToggle: () => void;
     onSignOut: () => void;
     onEdit: () => void;
     showLabels:boolean,
     user: Record<string, any> | null;
     userImage: Record<string, any> | null;
     compact: boolean;
}) {
     return (
          <div className="user-pop-up w-full relative flex flex-col items-center justify-center gap-5 text-white/80 ">
               {isOpen && (
                    <div className={`slide-top absolute bottom-[125%] left-[10%] ${compact ? 'w-[12rem]' : 'w-[12rem]'} grid grid-cols-1 gap-4 items-center justify-center bg-krono-navy-700/40 backdrop-blur-sm border-[1.5px]border-krono-navy-700/90 rounded-xl p-3 z-20 transition-all ease isolate overflow-hidden `}>
                         <div className="flex flex-col items-center justify-center gap-2 text-[14px] z-10 ">
                              <div className="flex flex-col gap-3 justify-start items-center font-bricolage_grotesque">
                                   {userImage?.image_url ? (
                                        <div className=' w-26 h-28 rounded-squircle border-[1.3px] border-krono-gray-500/90 object-cover overflow-hidden ' >
                                             <Image 
                                                  src={userImage?.image_url} 
                                                  alt="User profile picture" 
                                                  width={500} 
                                                  height={500} 
                                                  className=' w-full h-full' 
                                             />
                                        </div>                                        
                                   ) : (
                                        // <User size={26} className="border-2 rounded-full" />
                                        <div className=' w-9 h-9 bg-krono-emerald-500/35 text-[18px] text-center flex items-center justify-center font-semibold rounded-full border[1.3px] ' >
                                             {user?.user_name?.charAt(0)}
                                        </div> 
                                   )}
                                   <div>{user?.user_name || 'User'}</div>
                              </div>
                              <div className=' ' >{user?.email || ''}</div>
                              <div className="h-[1.5px] w-full bg-krono-white/60 mb-2" />
                         </div>

                         <UserSettings
                              userGet={user}
                              userImage={userImage}
                              onSignOut={onSignOut}
                              onEdit={onEdit}
                              button={
                                   <button type='button' className=" group/settings w-full flex flex-row justify-start gap-2 items-center p-1.5 text-[15px] bg-krono-navy-700/45 rounded-xl cursor-pointer shadow-md shadow-black/25 active:translate-y-1 active:shadow-none border-[1.3px] border-transparent hover:border-amber-400/85 z-10">
                                        <Settings size={20} strokeWidth={2} className="group-active/settings:rotate-45 group-hover/settings:rotate-45 transition-all duration-300 ease" />
                                        <div>Paramètres</div>
                                   </button>
                              }
                         />

                         {/* <button type='button' className=" text-[15px] bg-krono-navy-700/45 rounded-xl cursor-pointer shadow-md shadow-black/25 active:translate-y-1 active:shadow-none border-[1.3px] border-transparent hover:border-amber-400/85 z-10">
                              <Link href="/settings" className="w-full h-full group flex flex-row justify-start gap-2 items-center p-1.5">
                                   <Settings size={20} strokeWidth={2} className="group-active:rotate-45 transition-all duration-300 ease" />
                                   <div>Settings</div>
                              </Link>
                         </button> */}

                         <button
                              className="flex flex-row justify-start items-center gap-2 p-1.5 text-[15px] bg-linear-to-br from-10% from-krono-navy-700 to-amber-400/80 hover:scale-105 active:scale-105 backdrop-blur-[1px] hover:backdrop-blur-xs rounded-lg cursor-pointer shadow-md shadow-black/25 button active:shadow-none transition-all duration-250 ease-in-out button z-10 "
                              onClick={onSignOut}
                         >
                              <LogOut size={20} strokeWidth={2.25} />
                              <div>Déconnexion</div>
                         </button>

                         <div className="absolute inset-0 h-full w-full bg-[linear-gradient(to_right,#55627034_0.8px,transparent_0.8px),linear-gradient(to_bottom,#55627034_0.8px,transparent_0.8px)] bg-size-[45px_45px] mask-[radial-gradient(ellipse_50%_75%_at_50%_8%,#000_88%,transparent_100%)] -z-50"/>

                         <div className={` absolute -top-1 -right-2 w-20 h-20 rounded-full blur-[15px] opacity0 bg-radial from-krono-emerald-500/25 to-transparent -z-10 `} />
                         <div className={` absolute -bottom-3 -left-5 w-25 h-25 rounded-full blur-[18px] opacity0 bg-radial from-krono-violet-500/25 to-transparent -z-10 `} />
                    </div>
               )}

               <button type='button'
                    className=" group w-full min-w-11 relative button flex flex-row justify-between items-center gap-4 text-[16px] text-white/85 bg-krono-navy-700/80 p-1 rounded-xl cursor-pointer font-bricolage_grotesque"
                    onClick={onToggle}
               >
                    <div className="flex flex-row justify-center items-center gap-2">
                         {userImage?.image_url ? (
                              <div className=' w-9 h-9 rounded-full border-[1.5px] border-krono-gray-500/90 object-cover overflow-hidden ' >
                                   <Image 
                                        src={userImage?.image_url} 
                                        alt="User profile picture" 
                                        width={500} 
                                        height={500} 
                                        className=' w-full h-full' 
                                   />
                              </div>
                         ) : (
                              // <User size={30} className="border-2 rounded-full" />
                              <div className=' w-9 h-9 bg-krono-emerald-500/35 text-[16px] text-center flex items-center justify-center font-semibold rounded-full border[1.3px] ' >
                                   { user?.user_name?.charAt(0)}
                              </div> 
                         )}
                         {showLabels && compact && <div>{user?.user_name || 'User'}</div>}
                    </div>
                    {compact && (
                         <ChevronUp size={20} strokeWidth={2} className={`transition-transform duration-300 ease ${isOpen ? 'rotate-180' : ''}`} />
                    )}
               </button>
          </div>
     );
}

function NavList({ activeSection, thin, setThin, showLabels, spaces, currentSpace, createSpace }: { activeSection: string; thin: boolean, setThin:(thin:boolean)=>void, showLabels:boolean, spaces:Record<string,any>[], currentSpace?:string, createSpace:({name, goal, title, level, occupation, domains}:{name:string, goal:string, title:string, level:"junior" | "intermediate" | "senior" | "expert" | null, occupation:string, domains:string[]})=>void}) {
     const [isDrop, setIsDrop] = React.useState<boolean>(false);
     const [openCreateModal, setOpenCreateModal] = React.useState<boolean>(false);
     const goalRef = React.useRef<HTMLDivElement>(null);

     const [newSpace, setNewSpace]= React.useState<{name:string, goal:string, title:string, level:"junior" | "intermediate" | "senior" | "expert" | null, occupation:string, domains:string[]}>({name:"", goal:"", title:"", occupation:"", domains:[], level:null});
     const [currentDomain, setCurrentDomain]= React.useState<string>("");
     
     const [section, setSection] = React.useState<"goal" | "identity" | "positionnement" | "sum">("goal");
     const [other, setOther] = React.useState<boolean>(false);
     const handleClose = () =>{
          setCurrentDomain("");
          setOther(false);
          setNewSpace({name:"", goal:"", title:"", occupation:"", domains:[], level:null});
          setSection("goal"); 
          setOpenCreateModal(false);
     };
     const [loading, setLoading] = React.useState<boolean>(false);

     React.useEffect(()=>{
          if (goalRef.current && other) {
               const lastChild = goalRef.current.lastElementChild;
               lastChild?.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          
     }, [other]);

     return (
          <div className="grid grid-cols-1 gap-3 items-center justify-start text-[14px] w-full">
               {SIDE_BAR_ELEMS.map((sbe) => {
                    const isActive = sbe.section === activeSection;
                    if (sbe.section !== "spaces") {
                         return (
                              <Link
                                   key={sbe.section}
                                   href={{
                                        pathname:`/${String(sbe.section)}`,
                                        // query:{s:`${String(sbe.section)}`}
                                   }}
                                   className={`group relative button flex flex-row justify-start items-center rounded-xl cursor-pointer border-[1.3px] transition-all p-1.5 gap-2 
                                        ${isActive
                                             ? 'bg-krono-navy-700/65 text-white/80 border-l-3 border-l-amber-400 border-amber-400/0'
                                             : 'bg-krono-navy-700/40 border-transparent hover:border-amber-400/85'
                                        }
                                   `}
                                   onMouseEnter={(e)=>{
                                        (e.currentTarget.lastChild as HTMLDivElement).classList.remove("hidden");
                                        (e.currentTarget.lastChild as HTMLDivElement).classList.add("slide-into-right")
                                   }}
                                   onMouseLeave={(e)=>{
                                        (e.currentTarget.lastChild as HTMLDivElement).classList.add("hidden");
                                        (e.currentTarget.lastChild as HTMLDivElement).classList.remove("slide-into-right")
                                   }}
                              >
                                   <span className={isActive ? 'text-amber-400' : ''}>{sbe.icon}</span>
                                   {!thin && showLabels && <div>{sbe.name}</div>}

                                   {/* Tooltip */}
                                   <div className=" hidden absolute left-[105%] text-amber-400/80 -white/80 font-medium text-nowrap text-[12px] p-1.25 rounded-[10px] bg-[#4e4e61]/80 krono-navy-700/75 -amber-400/70 backdrop-blur-xs transition-all duration-200 z-10">
                                        {sbe.name}
                                   </div>
                              </Link>
                         );
                    } else {
                         return(
                              <div key={`µ_${sbe.name}_${sbe.section}`}>
                                   <div
                                        key={sbe.section}
                                        className={`group relative button flex flex-row justify-start items-center rounded-xl cursor-pointer border-[1.3px] transition-all p-1.5 gap-2 
                                             ${isActive
                                                  ? 'bg-krono-navy-700/65 text-white/80 border-l-3 border-l-amber-400 border-amber-400/0'
                                                  : 'bg-krono-navy-700/40 border-transparent hover:border-amber-400/85'
                                             }
                                        `}
                                        onClick={(e)=>{
                                             e.preventDefault();
                                             if (thin) setThin?.(false);
                                             setIsDrop(!isDrop);
                                        }}
                                        onMouseEnter={(e)=>{
                                             (e.currentTarget.lastChild as HTMLDivElement).classList.remove("hidden");
                                             (e.currentTarget.lastChild as HTMLDivElement).classList.add("slide-into-right")
                                        }}
                                        onMouseLeave={(e)=>{
                                             (e.currentTarget.lastChild as HTMLDivElement).classList.add("hidden");
                                             (e.currentTarget.lastChild as HTMLDivElement).classList.remove("slide-into-right")
                                        }}
                                   >
                                        <span className={isActive ? 'text-amber-400' : ''}>{sbe.icon}</span>
                                        {!thin && showLabels && <div className=' flex flex-row justify-between items-center gap-2' >
                                             {sbe.name}
                                             <ChevronDown size={16} strokeWidth={2} className={`transition-transform duration-300 ease ${isDrop ? 'rotate-180' : ''}`} />
                                        </div>}

                                        {/* Tooltip */}
                                        <div className=" hidden absolute left-[105%] text-amber-400/80 -white/80 font-medium text-nowrap text-[12px] p-1.25 rounded-[10px] bg-[#4e4e61]/80 krono-navy-700/75 -amber-400/70 backdrop-blur-xs transition-all duration-200 z-10">
                                             {sbe.name}
                                        </div>                                        
                                   </div>
                                   {!thin && isDrop && (
                                        <div className=' slide-bottom relative w-full flex flex-col justify-start items-start gap-2.5 mt-1 bg-krono-navy-800/50 rounded-2xl ' >
                                             <div className={`absolute left-2.5 top-0 w-0.5 bg-krono-navy-700/50 ${!thin && isDrop ? " h-[73%] " : " h-1 " } transition-all duration-300 ease `} />
                                             
                                             <div className="relative max-h-20 w-full flex flex-col justify-start items-start gap-1.5 pl-6 overflow-auto"
                                                  style={{scrollbarWidth: "none"}}
                                             >
                                                  {spaces && spaces.length > 0 && spaces?.map((sp, i)=>(
                                                       <Link 
                                                            key={`µ_${sp.id}`}
                                                            href={{
                                                                 pathname:`/${String(sbe.section)}/${String(sp.id)}`,
                                                                 // query:{s:`${String(sbe.section)}`, i:`${String(sp.id)}`}
                                                            }}
                                                            className={` flex flex-row text-center justify-start items-center gap-2 group `} 
                                                            aria-current={sp.id === currentSpace ? "true" : undefined}
                                                       >
                                                            {/* point */}
                                                            {/* <span className=" flex items-center justify-center w-6 h-6 -ml-4"> */}
                                                                 <span className={`w-1.5 h-1.5 rounded-xs full -ml-4 transition-transform duration-300 transform 
                                                                      ${String(sp.id) === String(currentSpace) && showLabels
                                                                           ? "bg-amber-400 scale-110"
                                                                           : "bg-krono-navy-700 group-hover:bg-amber-400 group-hover:scale-110"
                                                                      }
                                                                 `} />
                                                            {/* </span> */}
                                                            {/* libellé avec petite animation */}
                                                            <span
                                                                 className={`transition-all duration-300 transform 
                                                                      ${String(sp.id) === String(currentSpace) && showLabels
                                                                           ? "text-amber-400 font-semibold translatex-0"
                                                                           : " group-hover:text-amber-300 group-hover:translate-x-1.25"
                                                                      }
                                                                 `}
                                                            >
                                                                 {sp.name}
                                                            </span>
                                                       </Link>
                                                  ))}
                                             </div>

                                             <Modal
                                                  buttonClassName=''
                                                  buttonContent ={
                                                       <button 
                                                            className=' ml-6 wfull flex justify-center items-center gap-1 text-center text-[13px] font-medium text-krono-emerald-500/70 hover:text-krono-emerald-500/80 bg-krono-emerald-500/20 hover:bg-krono-emerald-500/25 rounded-lg border-[1.3px] border-transparent hover:border-krono-emerald-500/85 px-1.5 py-0.5 cursor-pointer active:translate-y-0.5 transition-all '
                                                            onClick={()=>{
                                                            }}
                                                       >
                                                            <span className='text-[15px]'>+</span> <span>Ajouter</span>
                                                       </button>
                                                  }
                                                  modalBackgroundActions={handleClose}
                                                  isOpen={openCreateModal}
                                                  setIsOpen={setOpenCreateModal}
                                             >
                                                  <div className=' w-[60vw] h-[80vh] max-md:w-[90vw] maxmdh-[88vh] flex flex-col justify-start items-center gap-3 p-3 bg-krono-navy-1000/10 backdrop-blur-sm text-krono-gray-200 border-[1.5px] border-krono-navy-700/90 rounded-2xl overflowauto snapy snapmandatory'
                                                       style={{scrollbarWidth: "none"}}
                                                  >
                                                       <div className=' w-full text-center text-[16px] font-medium' >
                                                            Créer une nouvel espace
                                                       </div>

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
                                                                 if (!newSpace.name || !newSpace.goal || !newSpace.title || !newSpace.occupation || !newSpace.domains.length) {
                                                                      setSection("goal");
                                                                      toast.error("Veuillez remplir tous les champs obligatoires.")
                                                                      return;
                                                                 }
                                                                 if (!newSpace.domains.length) {
                                                                      setSection("positionnement")
                                                                      toast.error("Veuillez ajouter un domaine !");
                                                                 }
                                                                 setLoading(true);
                                                                 createSpace(newSpace);
                                                                 setLoading(false);
                                                                 handleClose();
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
                                                                                className=' w-3/4 max-md:w-full slide-bottom md:col-span-2 md:col-start-1 font-medium -mt-3.5'>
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
                                                                           {/* <div className=' w-full text-[15px] text-center ' >
                                                                                Votre identité professionnelle
                                                                           </div> */}

                                                                           <div className=' flex items-center gap-2 text-[18px] font-medium text-start ' >
                                                                                <User2 size={20} strokeWidth={2} className=' text-cyan-500' /> Comment souhaitez-vous vous présenter ?        
                                                                           </div>
                                                                           
                                                                           <div className=' text-[14px] text-start text-krono-gray-500 ' >
                                                                                Ce nom sera utilisé pour identifier votre espace.
                                                                           </div>                                                                  
                                                                      </div>
                                                                      
                                                                      <label htmlFor='spaceName' 
                                                                           className=' w-full bg-krono-navy-700/40 p-2 rounded-xl font-medium'>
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
                                                                           className='w-full flex flex-col gap-4 bg-krono-navy-700/40 border-[1.3px] border-krono-navy-700/95 rounded-xl p-2 '>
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
                                                                           className='w-full flex flex-col gap-4 bg-krono-navy-700/40 border-[1.3px] border-krono-navy-700/95 rounded-xl p-2 '>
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
                                                                           >
                                                                                Créer cet espace
                                                                           </button>
                                                                      </div>  
                                                                 </div>
                                                            )}

                                                       </form>
                                                  </div>
                                             </Modal>
                                        </div>
                                   )
                              }
                         </div>                              
                    )}                    
               })}
          </div>
     );
}

function SideBar({ currentSection, currentSpace, ContainerClassName, SBclassName }: SideBarProps) {
     const { user } = useAuth();
     const router = useRouter();
     const [userGet, setUserGet] = React.useState<Record<string,any> | null>(null);
     const [userImage, setUserImage] = React.useState<Record<string,any> | null>(null);
     const [spaces, setSpaces] = React.useState<Record<string,any>[]>([]);
     
     const getUserImage = async (id:string) =>{
          const resp = await getAvatarsByUserId(id);
          setUserImage(resp.data);
     };
     const getUser = async () =>{
          const resp = await getUserById();
          setUserGet(resp.data);
          return resp?.data
     };
     const onEdit = async () => {
          const userData = await getUser();
          await getUserImage(userData.avatarId ?? "");
     };
     const getSpaces = async () =>{
          const resp = await getSpacesById();
          setSpaces(Array.isArray(resp.data) ? resp.data : [resp.data]);
     };
     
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
          try {                    
               const resp = await createSpaceByUserId({name, goal, occupation, domains});
               const respP = await createProfil(resp.data, title, level);
               await updateSpaceById(resp.data, {name:name, goal:goal, occupation:occupation, domains:domains, profil_id:respP.data})
               
               toast.update(spaceLoading,{
                    render:"Nouvel espace crée avec succès!",
                    type:"success",
                    autoClose: 3000,
                    isLoading: false
               });

               router.push(`/spaces/${resp.data}`);
          } catch (error) {
               toast.update(spaceLoading,{
                    render:"Une erreur lors de la création de votre espace",
                    type:"error",
                    autoClose: 5000,
                    isLoading: false
               });
          } finally {
               getSpaces();
               
          }
     };

     const [sideBarOpen, setSideBarOpen] = React.useState(false);
     const [isThinSideBar, setIsThinSideBar] = React.useState(true);
     const [userPopUp, setUserPopUp] = React.useState(false);

     const handleSignOut = () => {
          const loading= toast.loading("Déconnexion...");
          signOut({ callbackUrl: '/' });
          toast.dismiss(loading);
     };

     const [showLabels, setShowLabels] = React.useState(false);

     React.useEffect(() => {
          if (!user) return;

          const load = async () => {
               const [userData, spacesData] = await Promise.all([
                    getUser(),
                    getSpaces(),                   
               ]);
               await getUserImage(userData.avatarId ?? "");
          };
          load();
          
     }, [user]);

     React.useEffect(() => {

          const handleClick = (e: Event) => {
               if (!((e.target as HTMLElement).closest('.user-pop-up'))) {
                    setUserPopUp(false);
               }
          };
          document.addEventListener('click', handleClick);
          return () => document.removeEventListener('click', handleClick);
     }, []);

     React.useEffect(() => {
          let timer: any;
          // let timer: ReturnType<typeof setTimeout>;

          if (!isThinSideBar) {
               timer = window.setTimeout(() => {
                    setShowLabels(true);
               }, 200); // délai en ms
          } else {
               setShowLabels(false);
          }

          return () => clearTimeout(timer);
     }, [isThinSideBar]);

     return (
          <div className={ContainerClassName ?? ''}>
               {/* --- Mobile --- */}
               <div className="md:hidden z-30">
                    <button
                         className={`absolute top-[2vh] right-[3vw] p-1.5 font-medium button rounded-lg transition-all duration-300 ease cursor-pointer z-40
                              ${sideBarOpen ? 'text-white bg-red-500/70' : 'text-krono-gray-200/35'}`}
                         onClick={() => setSideBarOpen(!sideBarOpen)}
                    >
                         <MenuIcon isOpen={sideBarOpen} setIsOpen={setSideBarOpen} size={28} strokeWidth={2.25} />
                    </button>

                    {sideBarOpen && (
                         <div className="fixed top-0 left-0 z-30 w-full h-full">
                              <div
                                   className="fixed top-0 right-0 w-full h-full bg-krono-navy-1000/15 backdrop-blur-[3px] -z-20"
                                   onClick={() => setSideBarOpen(false)}
                              />

                              <div className={`h-full slide-into-right opacity-0 flex flex-col items-center justify-between bg-krono-navy-800 krono-navy-900 border-r-2 border-krono-indigo-900/60 rounded-r-2xl text-krono-gray-200/90 font-roboto p-4 z-20 max-[485px]:w-[16rem] min-[485px]:max-md:w-[16rem] ${SBclassName}`}>
                                   <div className="grid grid-cols-1 gap-5 items-center justify-start text-[18px] w-full">
                                        {showLabels && (
                                             <button
                                                  onClick={() => window.location.reload()}
                                                  className="flex flex-row justify-center items-center gap-2 mb2 text-[18px] font-bricolage_grotesque font-semibold cursor-pointer"
                                             >
                                                  <div>Kröno</div>
                                             </button>
                                        )}
                                        <div className="h-[1.5px] w-full bg-krono-white/60 my-2" />
                                        <NavList 
                                             activeSection={currentSection} 
                                             thin={false} 
                                             setThin={(thin)=>{
                                                  setIsThinSideBar(thin);
                                             }} 
                                             showLabels={true}
                                             spaces={spaces}
                                             currentSpace={currentSpace}
                                             createSpace={createSpace}
                                        />
                                   </div>

                                   <UserMenu
                                        isOpen={userPopUp}
                                        onToggle={() => setUserPopUp((v) => !v)}
                                        onEdit={() => onEdit()}
                                        onSignOut={handleSignOut}
                                        showLabels={true}
                                        user={userGet}
                                        userImage={userImage}
                                        compact
                                   />
                              </div>
                         </div>
                    )}
               </div>

               {/* --- Desktop --- */}
               <div
                    className={`max-md:hidden h-screen flex flex-col items-center justify-between bg-krono-navy-800 krono-navy-900 border-r-2 border-krono-indigo-900/60 rounded-r-2xl text-krono-gray-200/90 font-roboto p-4 z-30 transition-all duration-200 transform  ${!isThinSideBar ? 'max-w-[12rem]' : 'max-w-[4.3rem]'} ${SBclassName} `}
               >
                    <div className="grid grid-cols-1 gap-4 items-center justify-start text-[18px] w-full">
                         <div className="flex flex-row items-center justify-around gap-4 font-medium">
                              {!isThinSideBar && showLabels && (
                                   <button
                                        onClick={() => window.location.reload()}
                                        className="flex flex-row justify-center items-center gap-2 mb2 text-[18px] font-bricolage_grotesque font-semibold cursor-pointer"
                                   >
                                        Kröno
                                   </button>
                              )}
                              <button
                                   className="font-medium bg-krono-navy-700/85 p-px rounded-lg cursor-pointer"
                                   onClick={() => setIsThinSideBar((v) => !v)}
                                   title="Ouvrir"
                              >{isThinSideBar
                                   ? <PanelLeftOpen size={28} strokeWidth={1.5} />
                                   : <PanelLeftClose size={28} strokeWidth={1.5} />
                              }</button>
                         </div>
                         <div className="h-[1.5px] w-full bg-krono-white/60 my-2" />
                         <NavList 
                              activeSection={currentSection} 
                              thin={isThinSideBar} 
                              setThin={(thin)=>{
                                   setIsThinSideBar(thin);
                              }} 
                              showLabels={showLabels}
                              spaces={spaces}
                              currentSpace={currentSpace}
                              createSpace={createSpace}
                         />
                    </div>

                    <UserMenu
                         isOpen={userPopUp}
                         onToggle={() => {
                              setIsThinSideBar(false);
                              setUserPopUp((v) => !v);
                         }}
                         onEdit={() => {
                              onEdit()
                         }}
                         onSignOut={handleSignOut}
                         showLabels={showLabels}
                         user={userGet}
                         userImage={userImage}
                         compact={!isThinSideBar}
                    />
               </div>
          </div>
     );
}

export default SideBar;
