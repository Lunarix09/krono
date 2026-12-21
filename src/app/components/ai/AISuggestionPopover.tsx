import React from 'react'

import { AISuggestion } from "@/app/api/ai/assist/route";
import { Check, ChevronsUp, RotateCcw, X } from 'lucide-react';
import { AssistTask } from '@/app/api/ai/assist/route';
import { TASK_BUTTONS } from './AIWandSparkles';

export type AIAssistResponse = {
     task: AssistTask;
     generationId: string;
     suggestion: AISuggestion
};

export interface AISuggestionsPopoverProps {
     anchorRef: React.RefObject<HTMLElement | null>;
     suggestion: AIAssistResponse | null;
     open: boolean;
     setOpen: (open: boolean) => void;
   
     onKeep: (resp:AIAssistResponse | null) => void;
     onRetry: (resp: AIAssistResponse | null) => void;
     onIgnore: (resp:AIAssistResponse | null) => void;
   
     offset?: number;
     popPosition?:"top" | "bottom";
     maxWidth?: number;
     
     className?: string;
   
     disabled?: boolean;
     showTrail?: boolean;
}

interface ChevronProps {
     isBottom: boolean;
     height?: number;
     width?: number;
     top?: number;
     bottom?: number;
}

const Chevron: React.FC<ChevronProps> = ({
     isBottom,
     height = 7,
     width = 14,
     top,
     bottom,
}) => {
     const positionStyle: React.CSSProperties = {
          ...(top !== undefined && { top: `${top}%` }),
          ...(bottom !== undefined && { bottom: `${bottom}%` }),
     };

     return (
          <span
               aria-hidden="true"
               className={`absolute left-1/2 -translate-x-1/2 animate-[bounce_0.8s_infinite] ease-cubic-bezier border-x-transparent 
                    ${isBottom 
                         ? " border-b-krono-amber-400/80 "
                         : " border-t-krono-amber-400/80 "
                    }
               `}
               style={{
                    ...positionStyle,
                    width: 0,
                    height: 0,
                    borderLeftWidth: `${width / 2}px`,
                    borderRightWidth: `${width / 2}px`,
                    ...(isBottom
                         ? {
                              borderBottomWidth: `${height}px`,
                           }
                         : {
                              borderTopWidth: `${height}px`,
                         }
                    ),
               }}
          />
     );
};

const AISuggestionPopover:React.FC<AISuggestionsPopoverProps> = ({
     anchorRef, 
     suggestion, 
     open, 
     setOpen, 
     onKeep, 
     onIgnore, 
     onRetry, 
     offset = 1, 
     popPosition = "top",
     maxWidth, 
     className, 
     disabled = false,
     showTrail = true,
}) => {
     const [position, setPosition] = React.useState<'bottom'|'top'>(popPosition || 'bottom');
     const contentRef = React.useRef<HTMLDivElement | null>(null);
     const ddIdRef = React.useRef<string>(crypto.randomUUID().trim());
     const dd_id = ddIdRef.current;

     // React.useEffect(() => {
     //      const onDocClick = (e: MouseEvent) => {
     //           const isPopSuggestion = (e.target as HTMLElement).closest(`.pop-suggestion-${ddIdRef.current}`);
     //           if (!isPopSuggestion) {
     //                setOpen(false);
     //           }
     //      };
     //      document.addEventListener("click", onDocClick);
     //      return () => document.removeEventListener("click", onDocClick);
     // }, []);

     React.useEffect(() => {
          if (!open) return;

          const container = anchorRef.current;
          const content = contentRef.current;
          if (!container || !content) return;
      
          const rect = container.getBoundingClientRect();
          const contentHeight = content.offsetHeight || 0;
          const containerParent = container.parentElement;
          // const spaceBelow = window.innerHeight - rect.bottom;
          const spaceBelow = containerParent && popPosition ? containerParent.offsetHeight - rect.bottom : window.innerHeight - rect.bottom;
          const spaceAbove = rect.top;
      
          // Choisit bottom si suffisamment d'espace en bas, sinon top
          const preferBottom = spaceBelow >= contentHeight || spaceBelow >= spaceAbove;
          if (popPosition === undefined) setPosition(preferBottom ? 'bottom' : 'top');

          // contentRef.current?.scrollIntoView({ behavior:"smooth", block:"center"})
     }, [open]);
        
     if (open) {

          return (
               <div
                    ref={contentRef}
                    className={` pop-suggestion-${dd_id} ${className ? className : `${position === 'bottom' ? " top-full" : " bottom-full"}`}
                         ${position === 'bottom'
                              ? ' absolute mt-1 right-1/2 translate-x-1/2 z-10 slide-bottom '
                              : ' absolute mb-1 right-1/2 translate-x-1/2 z-10 slide-top '
                         }
                         flex flex-col justify-between items-center text-[16px] text-krono-gray-200/90 font-dm_sans rounded-xl border[1.3px] borderkrono-700/90 bg-krono-navy-800/80 backdrop-blur-[2px] shadow-lg shadow-krono-navy-800/40 
                    `}
                    // style={{minWidth: '220px'}}
               >
                    {showTrail && 
                         <Chevron
                              isBottom={position == "bottom"}
                              height={8}
                              width={16}
                              top={102}
                         />
                    }

                    <div className=' relative isolate w-full flex-1 flex flex-col justify-start items-center gap-2 p-2 overflow-hidden ' >
                         <div className=' w-full flex justify-between items-center gap-3 font-[450] z-10 ' >
                              {TASK_BUTTONS.map(({ id, accent, overlayAccent, label, icon }) => {
                                   
                                   if (id === suggestion?.task) return (
                                        <div key={`pop-suggestion-${dd_id}_${id}*${label}`} className={` w-[12rem] max-md:w-[9rem] flex justify-start items-center gap-2 p-1 backdrop-blur-[2.5px] ${accent} border-[1.3px] rounded-lg `} >
                                             <div className=' flex justify-center items-center ' >
                                                  {icon}
                                             </div>
                                             <span>{label}</span>
                                        </div>
                                   )
                              })}

                              <div className=' text-[15px] first-letter:uppercase '  >
                                   {suggestion?.suggestion.targetType}
                              </div>
                         </div>

                         <div className=' w-full textamber-300/75 text-[15px] text-krono-white/85 font-medium font-bricolage_grotesque uppercase z-10 ' >
                              {suggestion?.suggestion.field}
                         </div>

                         <div className=' max-h-[9rem] px-1.25 w-full select-text selection:bg-cyan-400/50 selection:text-krono-gray-200 z-10 overflow-auto scroll-auto snap-y snap-mandatory ' >
                              {suggestion?.suggestion.text}
                         </div>

                         <div className=' w-full flex justify-center items-center ' >
                              <div className=' h-1.5 w-20 bg-krono-navy-800/30 backdrop-blur-[2px] rounded-full ' />
                         </div>

                         <div className={` absolute -top-10 right-1/2 translate-x-1/2 w-30 h-30 rounded-full blur-[40px] opacity0 bg-radial ${TASK_BUTTONS.find((t)=> t.id === suggestion?.task)?.overlayAccent} to-transparent -z-1 `} />
                    </div>


                    <div className=' w-full flex justify-between items-center text-[15px] text-krono-gray-200/80 font-[450] font-bricolage_grotesque rounded-b-xl bg-krono-navy-800/65 backdrop-blur-[3px] overflow-hidden ' >
                         <button type="button"
                              className={` w-1/3 group/success flex justify-center items-center gap-2 p-1.5 max-[385px]:px-0.5 hover:text-krono-gray-200 bg-krono-emerald-500/20 hover:bg-krono-emerald-500/30 cursor-pointer `}
                              onClick={()=>{
                                   onKeep(suggestion)
                              }}
                         >
                              <div className={` flex justify-center items-center text-krono-emerald-500/80 bg-krono-emerald-500/20 backdrop-blur-[2.5px] p-1.5 rounded-lg group-hover/success:scale-115 group-active/success:scale-95 transition-all duration-200 ease-cubic-bezier `} >
                                   <Check size={18} strokeWidth={1.5} />
                              </div>
                              <div className=' group-active/success:scale-95 transition-all duration-200 ease-cubic-bezier max-[365px]:hidden ' >conserver</div> 
                         </button>

                         <button type="button"
                              className=' w-1/3 group/retry flex justify-center items-center gap-2 p-1.5 max-[385px]:px-0.5 hover:text-krono-gray-200 bg-krono-blue-500/30 hover:bg-krono-blue-500/40 cursor-pointer '
                              onClick={()=>{
                                   onRetry(suggestion)
                              }}
                         >
                              <div className=' flex justify-center items-center text-krono-blue-500 bg-krono-blue-500/25 backdrop-blur-[2.5px] p-1.5 rounded-lg group-hover/retry:scale-115 group-active/retry:scale-95 transition-all duration-200 ease-cubic-bezier ' >
                                   <RotateCcw size={18} strokeWidth={1.5} />
                              </div>
                              <div className=' group-active/retry:scale-95 transition-all duration-200 ease-cubic-bezier max-[365px]:hidden ' >réessayer</div> 
                         </button>

                         <button type="button"
                              className=' w-1/3 group/ignore flex justify-center items-center gap-2 p-1.5 max-[385px]:px-0.5 hover:text-krono-gray-200 bg-krono-amber-400/30 hover:bg-krono-amber-400/40 cursor-pointer '
                              onClick={()=>{
                                  onIgnore(suggestion) 
                              }}
                         >
                              <div className=' text-krono-amber-400/80 flex justify-center items-center bg-krono-amber-400/30 backdrop-blur-[2.5px] p-1.5 rounded-lg group-hover/ignore:scale-115 group-active/ignore:scale-95 transition-all duration-200 ease-cubic-bezier ' >
                                   <X size={18} strokeWidth={1.5} />
                              </div>
                              <div className=' group-active/ignore:scale-95 transition-all duration-200 ease-cubic-bezier max-[365px]:hidden ' >ignorer</div> 
                         </button>
                    </div>
               </div>
          )
     }
}

export default AISuggestionPopover
