import React from 'react'
import Modal from './Modal';
import { Plus, Replace, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface VaultProps {
     children:Record<string, any>[];
     selected:Record<string, any>[];
     setSelected:React.Dispatch<React.SetStateAction<Record<string, any>[]>>
     loading?:boolean
}
const Vault:React.FC<VaultProps> = ({
     children,
     selected, 
     setSelected,
     loading
}) => {
     const router = useRouter();
     const [isOpen, setIsOpen] = React.useState<boolean>(false);
     const [childSelected, setChildSelected] = React.useState<Record<string, any>[]>([]);

     const handleClose = () =>{
          setChildSelected([]);
          setIsOpen(false);          
     }
     const safeChildren = Array.isArray(children)
          ? children.filter((child): child is Record<string, any> => !!child && typeof child === "object")
          : [];

     return (
          <Modal 
               buttonClassName=""
               buttonContent={
                    <button type="button" className=' show-skills flex flex-row gap-1 justify-center items-center text-center text-[14px] font-medium text-amber-400/70 hover:text-amber-400/80 bg-amber-400/15 hover:bg-amber-300/25 p-2 rounded-lg cursor-pointer button  ' 
                         onClick={(e)=>{
                              // (e.currentTarget.lastChild as HTMLElement).classList.toggle("rotate-180")
                         }}
                    >
                         <Plus size={16} strokeWidth={2} /> Ressources
                         {/* <div className=' transition-all duration-300 ease text-center ' ><ChevronDown size={16} strokeWidth={2} className='' /></div> */}
                    </button>
               }
               isOpen={isOpen} 
               setIsOpen={() => {
                    setIsOpen(!isOpen);
               }}
               modalBackgroundActions={handleClose}
          >
               <div className=' w-[60vw] h-[65vh] max-md:w-[88vw] max-mdh-[88vh] flex flex-col justify-start items-center gap-3 max-[485px]:gap-2 max[485px]:px-2 max[485px]:pb-2 max[485px]:pt-8 p-2.5 bg-krono-navy-1000/10 backdrop-blur-sm text-krono-gray-200 border-[1.5px] border-krono-navy-700/90 rounded-2xl overflow-auto snap-y snap-mandatory ' >
                    <div className=' text-[16px] font-medium text-center ' >Réutiliser vos ressources</div>

                    <div className=' w-full h-full flex flex-col justify-start items-center gap-2.5 overflow-auto snap-y snap-mandatory '  >
                         {safeChildren.length > 0 
                              ? safeChildren.map((child, i)=>{
                                   const childId = child?.id;
                                   const isSelected = selected.some((s) => s?.id && s.id === childId) 
                                        || childSelected.some((s) => s?.id && s.id === childId);

                                   return (
                                        <button type="button" key={`${child?.created_at}_${i}`} className=' group w-full flex flex-row justify-between items-center gap-3 p-2 bg-krono-navy-700/50 border-[1.3px] border-krono-navy-700 rounded-lg cursor-pointer ' 
                                             onClick={()=>{
                                                  setChildSelected(prev=> !prev.includes(child) ? [...prev, child] : [...prev.filter(p=>p.id !== child.id)])
                                             }}
                                        >
                                             <div className=' text-[13px] font-medium ' >
                                                  {child?.name || child?.title || child?.degree}
                                             </div>
                                             
                                             <div className={` isolate relative w-6 h-6`}>
                                                  <span className={` absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full transition-all duration-300 ease z-0 ${isSelected ? "bg-krono-emerald-500/80" : "bg-krono-gray-500/80" }`} />
                                                  <span className={` absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-4.5 h-4.5 rounded-full transition-all duration-300 ease group-active:animate-ping z-10 ${isSelected ? "bg-krono-emerald-500/80" : "bg-krono-gray-500/85" }`} />
                                             </div>
                                        </button> 
                                   )
                              })   
                         
                              : <div className=' w-full flex flex-col justify-center items-center gap-4 text-[16px] ' >
                                   <div>¯\_(ツ)_/¯</div>
                                   <div>Aucune ressources liées</div>
                                   
                              </div>
                         }
                    </div> 
                    
                    <Link
                         target='_blank'
                         href={"/identity-vault"}
                    >
                         <button type="button" className=' flex justify-center items-center gap-1.5 text-[14px] bg-cyan-400/25 hover:bg-cyan-400/35 text-amber-400/75 hover:text-amber-400/85 rounded-lg p-2 cursor-pointer button '
                              onClick={()=>{
                                   // router.push("/identity-vault")
                                   // window.open('/identity-vault', '_blank')
                              }}
                         >
                              <Upload size={16} strokeWidth={2} /> Importer vos ressources
                         </button>
                    </Link>
                    

                    <div className=' w-full flex flex-row justify-end max-[485px]:justify-center items-center gap-4 text-[14px] font-semibold mt-3 '>
                         <button type='button' className=' bg-krono-amber-400/15 hover:bg-krono-amber-400/30 border-[1.3px]border-tranchildathover:border-red-500/75 hover:text-white text-krono-amber-400/80 py-2 px-4 rounded-xl cursor-pointer button ' 
                              onClick={()=>{
                                   handleClose();
                              }}
                              // disabled={loading}
                              // style={
                              //      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                              // }
                         >Annuler</button>
          
                         <button type="button" className=" w[65%] flex justify-center items-center gap-2 bg-green-300/25 hover:bg-green-300/35 text-green-500 hover:text-white py-2 px-4 rounded-xl cursor-pointer button "
                              onClick={()=>{
                                   setSelected([...childSelected, ...selected]);
                                   handleClose();
                              }}
                              // disabled={loading}
                              // style={
                              //      loading ? {pointerEvents: 'none', opacity: 0.5} : {}
                              // }
                         >
                              <Replace size={18} strokeWidth={2} className=" text-krono-amber-400/90" /> Réutiliser
                              {/*  Impoter*/}
                         </button>
                    </div>                       
               </div>                       
          </Modal>
     )
}

export default Vault
