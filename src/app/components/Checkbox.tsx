"use client";

import * as React from "react";

export interface CheckboxProps {
     /** État contrôlé de la case */
     check: boolean;
     /** Appelé avec la nouvelle valeur au clic */
     onCheck: (check: boolean) => void;
     /** Durée de l'animation de la coche, en millisecondes (défaut: 250) */
     duration?: number;
     /** Classes appliquées au bouton (la case elle-même) */
     className?: string;
     checkedClassName?: string;
     unCheckClassName?: string;
}

export function Checkbox({
     check,
     onCheck,
     duration = 250,
     className,
     checkedClassName,
     unCheckClassName,
}: CheckboxProps) {
     const pathRef = React.useRef<SVGPathElement>(null);
     const [pathLength, setPathLength] = React.useState(0);

     // mesure la longueur réelle du tracé une fois monté, pour que l'animation
     // "dessine" la coche quelle que soit la forme exacte du path utilisé
     React.useLayoutEffect(() => {
          if (pathRef.current) {
               setPathLength(pathRef.current.getTotalLength());
          }
     }, []);

     return (
          <button
               type="button"
               role="checkbox"
               aria-checked={check}
               onClick={() => onCheck(!check)}
               className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-[1.5px] cursor-pointer active:scale-110 transition-all 
                    ${check
                         ? checkedClassName ?? "bg-krono-navy-700 border-krono-navy-700"
                         : unCheckClassName ?? "bg-transparent border-krono-gray-500/50"
                    } 
                    ${className ?? ""}
               `}
               style={{ transitionDuration: `${duration}ms` }}
          >
               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                         ref={pathRef}
                         d="M4 12.5l5 5L20 6"
                         stroke="white"
                         strokeWidth="3"
                         strokeLinecap="round"
                         strokeLinejoin="round"
                         style={{
                              strokeDasharray: pathLength,
                              strokeDashoffset: check ? 0 : pathLength,
                              transition: `stroke-dashoffset ${duration}ms ease`,
                         }}
                    />
               </svg>
          </button>
     );
}
