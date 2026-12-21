"use client" 
import { Menu, X } from 'lucide-react';
import React from 'react'
import { createPortal } from 'react-dom';

interface ModalProps {
     children: React.ReactNode;
     buttonContent?: React.ReactNode;
     className?: string;
     buttonClassName?: string;
     closeBtnContent?: React.ReactNode ;
     closeBtnClassName?: string ;
     closeOnBackdrop?: boolean;
     modalBackgroundActions?: ()=>void;
     isOpen?: boolean;
     setIsOpen?: (isOpen: boolean) => void;
}

const Modal = ({children, buttonContent, className, buttonClassName, closeBtnContent, closeBtnClassName, closeOnBackdrop = true, modalBackgroundActions, isOpen: externalIsOpen, setIsOpen}: ModalProps) => { //  isOpen:externalIsOpen signifie que la prop isOpen est renommée en externalIsOpen à l'intérieur du composant pour éviter les conflits avec l'état interne
     const hasButtonContent = buttonContent != null;
     const [internalModalOpen, setInternalModalOpen] = React.useState<boolean>(!hasButtonContent);
     const [isClosing, setIsClosing] = React.useState<boolean>(false);
     const [mounted, setMounted] = React.useState(false);

     // Utiliser isOpen externe si fourni, sinon utiliser l'état interne
     const modalOpen = externalIsOpen !== undefined ? externalIsOpen : internalModalOpen;


     React.useEffect(() => {
          setMounted(true);
     }, []);
     
     const handleClose = () => {
          setIsClosing(true);
          
          modalBackgroundActions?.();
          setTimeout(() => {
               if (setIsOpen) {
                    setIsOpen(false); 
               } else {
                    setInternalModalOpen(false);
               }
               setIsClosing(false);
          }, 50);          
     };

     const modalContent = modalOpen && (
          <div className='fixed inset-0 transition-all duration-400 ease-in-out z-40' >
               <div 
                    className="fixed inset-0 backdrop-blur-[0.65px] bg-gray-900/72 -black/43 cursor-pointer "
                    onClick={(e)=>{ if (closeOnBackdrop) handleClose() }}
                    style={{opacity: isClosing ? 0.5 : 1}}
               ></div>

               <div className={`fixed top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 modal-item-container flex items-center justify-center ${className ? className : ""} z-50 `}
                    onClick={(event) => event.stopPropagation()}
               >
                    {children}
                    
                    {closeBtnContent && (
                         <div className={`${closeBtnClassName ?? "hidden"}`}
                              onClick={()=>handleClose()}
                         >
                              {closeBtnContent ?? <X size={18} strokeWidth={2} />}
                         </div>
                    )}
               </div>
          </div>
     );

     return (
          <>
               {/* Quand buttonContent n'est pas fourni, le bouton de fermeture n'est pas fourni le modal s'ouvre directement */}
               {hasButtonContent && (
                    <div className={`cursor-pointer ${buttonClassName}`} 
                         onClick={(e)=>{
                              if (setIsOpen) {
                                   setIsOpen(!modalOpen);
                              } else {
                                   setInternalModalOpen(!internalModalOpen);
                              }
                         }}
                    >
                         {buttonContent}
                    </div>
               )}
               
               {mounted && createPortal(modalContent, document.body)}
          </>
     )
}

export default Modal
