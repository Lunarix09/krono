import React from 'react'
import Image from "next/image";
import { Check, ChevronDown } from 'lucide-react';
interface SelectProps {
     values: any[],
     value:string,
     onSelect: (v:any)=>void,
     dropdownClassName?:string
     triggerClassName?:string
     ulClassName?:string
     liClassName?:string
     liSelectedClassName?:string
     liSelectedMark?:any,
     scrolling?:boolean
}
const Select:React.FC<SelectProps> = ({values, value, onSelect, dropdownClassName, triggerClassName, ulClassName, liClassName, liSelectedClassName, liSelectedMark, scrolling=true}) => {
     const [open, setOpen] = React.useState<boolean>(false);
     const ddIdRef = React.useRef<string>(crypto.randomUUID().trim());
     const ulList = React.useRef<HTMLUListElement>(null);
     const dd_id = ddIdRef.current;

     React.useEffect(() => {
          const onDocClick = (e: MouseEvent) => {
               const target = (e.target as HTMLElement);

               if (!(target instanceof Element)) return;

               if (!target.closest(`.select-dropdown-${ddIdRef.current}`)) {
                    setOpen(false);
               }
          };

          document.addEventListener("click", onDocClick, true);
          return () => document.removeEventListener("click", onDocClick, true);
          //  Donc il ne s’exécute jamais lorsqu’un clic se produit dans le contenu du modal, car le modal l’arrête avant.

          // La bonne solution est d’écouter les clics en capture, avant le stopPropagation du modal 
          
          // Le troisième argument true est essentiel :
          // Le comportement devient :
          // clic sur le Select : il reste ouvert ;
          // clic ailleurs dans le contenu du modal : le Select se ferme ;
          // le modal reste ouvert ;
          // clic sur le backdrop : le modal se ferme.
          
          // Le problème n’était pas le stopPropagation lui-même, mais 
          // le fait que Select écoutait les clics dans la même phase 
          // de propagation, après le modal.
     }, []);

     // const toggleSelectDropdown = ():void => {
     //      document.addEventListener("click", (e) => {
     //           const isDropdownTrigger = (e.target as HTMLElement).closest(`.select-dropdown`);
     //           if (!isDropdownTrigger) {
     //                setOpen(false);
     //           }
     //      });
     // };
     // React.useEffect(() => {toggleSelectDropdown();}, []);

     React.useEffect(()=>{
          if (!open) return;
          
          if (!scrolling) return;
          
          const index = values.findIndex(v => v === value);
          if (index === -1 || !ulList.current) return;

          const liSelected = ulList.current.childNodes[index] as HTMLLIElement;
          liSelected.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
     }, [open, value, values])

     return (
          <div className={`select-dropdown-${dd_id} relative ${dropdownClassName}`}>
          {/* Trigger */}
               <button
                    type='button'
                    onClick={() => {
                         setOpen(!open);
                    }}
                    className={`${triggerClassName ? triggerClassName : ""}`}
               >
                   <div>{value}</div>
                   <ChevronDown size={18} strokeWidth={2} className={`transition duration-300 esae-in-out ${open ? "rotate-180" : "rotate-0"}`} />
               </button>
     
               {/* Options */}
               {open && (
                    <ul ref={ulList} className={`absolute sinp z-50 my-1 ${ulClassName}`}>
                    {values.map((v, i) => (
                         <li
                              key={`${v}_${i}`}
                              onClick={() => {
                                   onSelect(v);
                                   setOpen(false);
                              }}
                              className={` flex gap-1.5 cursor-pointer ${v === value ? liSelectedClassName : liClassName}`}
                         >
                              {v}
                              {v === value 
                                   ? liSelectedMark 
                                        ? liSelectedMark 
                                        : <Check size={16} strokeWidth={1.5} />
                                   : ""     
                              }
                         </li>
                    ))}
                    </ul>
               )}
          </div>
     )
}

export default Select
