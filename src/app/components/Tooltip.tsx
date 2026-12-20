"use client";

import React from "react";

type TooltipPosition = "top" | "bottom" | "left" | "right" | "auto";
type TooltipAlign = "start" | "center" | "end";
type TooltipTrigger = "onHover" | "onClick" | "always";

export interface TooltipProps {
     /** L'élément déclencheur (bouton, texte, etc.) */
     children: React.ReactNode;
     /** Contenu affiché dans la bulle (équivalent data-tip) */
     content: React.ReactNode;
     /** Côté d'apparition ; "auto" choisit le côté avec le plus de place disponible */
     position?: TooltipPosition;
     /** Alignement le long du côté choisi */
     align?: TooltipAlign;
     /** Quand la bulle devient visible : au survol/focus, au clic, ou toujours affichée */
     type?: TooltipTrigger;
     /** Si fourni, prend le dessus sur `type` et contrôle l'affichage manuellement */
     open?: boolean;
     /** Espace entre l'ancre et la bulle, en px */
     gap?: number;
     /** Classes du conteneur englobant l'ancre (remplace entièrement le défaut si fourni) */
     wrapperClassName?: string;
     /** Classes de la bulle (remplace entièrement le défaut si fourni) */
     className?: string;
     /** Classes de la flèche (remplace entièrement le défaut si fourni) */
     tailClassName?: string;
}

type ResolvedSide = Exclude<TooltipPosition, "auto">;

function getBoxStyle(side: ResolvedSide, align: TooltipAlign, gap: number): React.CSSProperties {
     const style: React.CSSProperties = { position: "absolute" };

     if (side === "top") style.bottom = `calc(100% + ${gap}px)`;
     if (side === "bottom") style.top = `calc(100% + ${gap}px)`;
     if (side === "left") style.right = `calc(100% + ${gap}px)`;
     if (side === "right") style.left = `calc(100% + ${gap}px)`;

     if (side === "top" || side === "bottom") {
          if (align === "center") {
               style.left = "50%";
               style.transform = "translateX(-50%)";
          } else if (align === "start") {
               style.left = 0;
          } else {
               style.right = 0;
          }
     } else {
          if (align === "center") {
               style.top = "50%";
               style.transform = "translateY(-50%)";
          } else if (align === "start") {
               style.top = 0;
          } else {
               style.bottom = 0;
          }
     }

     return style;
}

function getTailStyle(side: ResolvedSide, align: TooltipAlign): React.CSSProperties {
     const style: React.CSSProperties = { position: "absolute" };
     const inset = 12; // px, décalage depuis le coin pour start/end

     if (side === "top") style.bottom = "-4px";
     if (side === "bottom") style.top = "-4px";
     if (side === "left") style.right = "-4px";
     if (side === "right") style.left = "-4px";

     if (side === "top" || side === "bottom") {
          if (align === "center") {
               style.left = "50%";
               style.transform = "translateX(-50%) rotate(45deg)";
          } else if (align === "start") {
               style.left = `${inset}px`;
               style.transform = "rotate(45deg)";
          } else {
               style.right = `${inset}px`;
               style.transform = "rotate(45deg)";
          }
     } else {
          if (align === "center") {
               style.top = "50%";
               style.transform = "translateY(-50%) rotate(45deg)";
          } else if (align === "start") {
               style.top = `${inset}px`;
               style.transform = "rotate(45deg)";
          } else {
               style.bottom = `${inset}px`;
               style.transform = "rotate(45deg)";
          }
     }

     return style;
}

export function Tooltip({
     children,
     content,
     position = "top",
     align = "center",
     type = "onHover",
     open,
     gap = 8,
     wrapperClassName,
     className,
     tailClassName,
}: TooltipProps) {
     const wrapperRef = React.useRef<HTMLDivElement>(null);
     const boxRef = React.useRef<HTMLDivElement>(null);

     const [hovered, setHovered] = React.useState(false);
     const [clicked, setClicked] = React.useState(false);
     const [resolvedSide, setResolvedSide] = React.useState<ResolvedSide>( position === "auto" ? "top" : position );

     const isControlled = open !== undefined;

     const visible = isControlled
     ? open
     : type === "always"
          ? true
          : type === "onClick"
               ? clicked
               : hovered;

     // ferme au clic extérieur, uniquement en mode "onClick" non contrôlé
     React.useEffect(() => {
     if (isControlled || type !== "onClick" || !clicked) return;
     const handler = (e: MouseEvent) => {
          if (!wrapperRef.current?.contains(e.target as Node)) setClicked(false);
     };
     document.addEventListener("mousedown", handler);
          return () => document.removeEventListener("mousedown", handler);
     }, [isControlled, type, clicked]);

     // résolution "auto" : choisit le côté avec le plus de place disponible
     // dans le viewport, mesurée au moment de l'ouverture
     const resolveAuto = React.useCallback(() => {
          const anchor = wrapperRef.current;
          const box = boxRef.current;
          if (!anchor || !box) return;

          const a = anchor.getBoundingClientRect();
          const bw = box.offsetWidth;
          const bh = box.offsetHeight;
          const vw = window.innerWidth;
          const vh = window.innerHeight;

          const space = {
               top: a.top - gap,
               bottom: vh - a.bottom - gap,
               left: a.left - gap,
               right: vw - a.right - gap,
          };

          if (space.top >= bh) return setResolvedSide("top");
          if (space.bottom >= bh) return setResolvedSide("bottom");
          if (space.right >= bw) return setResolvedSide("right");
          if (space.left >= bw) return setResolvedSide("left");
          setResolvedSide("top");
     }, [gap]);

     React.useLayoutEffect(() => {
          if (position !== "auto") {
               setResolvedSide(position);
               return;
          }
          if (visible) requestAnimationFrame(resolveAuto);
     }, [visible, position, resolveAuto]);

     const hoverHandlers = !isControlled && type === "onHover"
          ? {
               onMouseEnter: () => setHovered(true),
               onMouseLeave: () => setHovered(false),
               onFocus: () => setHovered(true),
               onBlur: () => setHovered(false),
          }
          : {};

     const clickHandler = !isControlled && type === "onClick"
          ? { onClick: () => setClicked((v) => !v) }
          : {};

     return (
          <div
               ref={wrapperRef}
               className={wrapperClassName ? wrapperClassName : "relative inlineblock"}
               {...hoverHandlers}
               {...clickHandler}
          >
               {children}

               {visible && (
               <div
                    ref={boxRef}
                    role="tooltip"
                    style={getBoxStyle(resolvedSide, align, gap)}
                    className={`${className ? className : "z-50 whitespace-nowrap rounded-md bg-black px-2 py-1 text-sm text-white" }`}
               >
                    {content}
                    <div
                         aria-hidden="true"
                         style={getTailStyle(resolvedSide, align)}
                         className={tailClassName ? tailClassName : "h-2 w-2 bg-black"}
                    />
               </div>
               )}
          </div>
     );
}
