"use client";

import React from "react";
import { ChevronsUp, Eraser, Feather, Lightbulb, Pencil, Scissors, Send, WandSparkles, } from "lucide-react";
import { AssistTask, SuggestionField, TargetTypes } from "@/app/api/ai/assist/route";
import { Tooltip } from "../Tooltip";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type TextFieldElement = HTMLInputElement | HTMLTextAreaElement;

export interface AISelection {
     start: number;
     end: number;
     text: string;
}

/** État explicite du composant — un seul champ, 3 valeurs possibles, aucun état incohérent. */
type Phase = "closed" | "tools" | "input";

interface TaskButtonDef {
     id: AssistTask;
     tooltip: string;
     label: string;
     accent?:string;
     overlayAccent?:string;
     icon: React.ReactNode;
}

interface SelectionContext {
     text: string;
     selection: AISelection;
}
export interface WandSubmit {
     task: AssistTask,
     targetType: TargetTypes,
     field: SuggestionField,
     instruction: string,
     text: string,
     selection: AISelection,
}

export interface AIWandSparklesProps {
     type: TargetTypes,
     field: SuggestionField,
     /** Ref du champ texte ciblé par l'assistance IA */
     targetRef: React.RefObject<TextFieldElement | null>;
     enabled?: boolean;
     /** Génération IA en cours côté parent (désactive les interactions) */
     loading?: boolean;

     /** Appelé une fois, au clic sur la baguette (sélection capturée) */
     onRequest?: (context: SelectionContext) => void;
     /** Appelé une fois, au clic sur « Envoyer » (ou Ctrl+Entrée) */
     onSubmit?: (payload: {
          task: AssistTask;
          targetType: TargetTypes,
          field: SuggestionField,
          instruction: string;
          text: string;
          selection: AISelection;
     }) => void;

     size?: number;
     className?: string;
     wandClassName?: string;
     toolsClassName?: string;
     inputClassName?: string;
     tooltip?: string;

     /**
      * fonction appliquée au champ cible tant que le panneau est ouvert (retirée à la
      * fermeture). Gérée entièrement par le composant — aucune manipulation DOM
      * à la charge du consommateur.
      */
     onSelect?: () => void;
     onDeSelect?: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Constantes
// ─────────────────────────────────────────────────────────────────────────────

export const TASK_BUTTONS: TaskButtonDef[] = [
     { id: "improve", label: "Améliorer", tooltip: "Améliorer la clarté et l’impact du texte"  , accent:"text-violet-300 bg-violet-500/20 border-krono-violet-500/60 ", overlayAccent:"from-violet-400", icon: <ChevronsUp size={18} strokeWidth={1.5} /> },
     { id: "rewrite", label: "Reformuler", tooltip: "Réécrire le texte pour le rendre plus clair ou plus concis"  , accent:"text-cyan-400/70 bg-krono-blue-500/20 border-krono-blue-500/60 ", overlayAccent:"from-krono-blue-500/90 ", icon: <Pencil size={18} strokeWidth={1.5} /> },
     { id: "correct", label: "Corriger", tooltip: "Corriger les fautes et les erreurs"  , accent:"text-krono-emerald-500/80 bg-krono-emerald-500/25 border-krono-emerald-500/50 ", overlayAccent:"from-krono-emerald-500/80 ", icon: <Eraser size={18} strokeWidth={1.5} /> },
     { id: "shorten", label: "Résumer", tooltip: "Résumer le texte pour en conserver le contenu principal"  , accent:"text-fuchsia-400/70 bg-fuchsia-400/20 border-fuchsia-400/30 ", overlayAccent:"from-fuchsia-400/80 ", icon: <Scissors size={18} strokeWidth={1.5} /> },
     { id: "expand", label: "Développer", tooltip: "Développer le texte et enrichir son contenu"  , accent:"text-cyan-400/80 bg-cyan-400/15 border-cyan-400/40 ", overlayAccent:"from-cyan-400/90 ", icon: <Feather size={18} strokeWidth={1.5} /> },
     { id: "suggest", label: "Éclairer", tooltip: "Proposer des idées ou des suggestions d'amélioration"  , accent:"text-amber-40₀/75 bg-amber-4₀₀/2₀ border-amber-4₀₀/3₅ ", overlayAccent:"from-amber-4₀₀/6₅ ", icon: <Lightbulb size={18} strokeWidth={1.5} /> },
];

const DEFAULT_WAND_CLASS = " flex size-7 items-center justify-center rounded-md text-muted-foreground transition-all duration-200 hover:text-foreground bg-white/[0.06] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/20 disabled:pointer-events-none disabled:opacity-5 ";


// ─────────────────────────────────────────────────────────────────────────────
// Composant
// ─────────────────────────────────────────────────────────────────────────────

export function AIWandSparkles({
     type,
     field,
     targetRef,
     enabled = true,
     loading = false,
     onRequest,
     onSubmit,
     size = 16,
     className,
     wandClassName,
     toolsClassName,
     inputClassName,
     tooltip = "Améliorer avec l'IA",
     onSelect,
     onDeSelect,
}: AIWandSparklesProps) {
     const [phase, setPhase] = React.useState<Phase>("closed");
     const [task, setTask] = React.useState<AssistTask | null>(null);
     const [userInput, setUserInput] = React.useState("");
     const [context, setContext] = React.useState<SelectionContext | null>(null);

     const rootRef = React.useRef<HTMLDivElement>(null);
     const textareaRef = React.useRef<HTMLTextAreaElement>(null);

     const isDisabled = !enabled || loading;

     // ─── Style du champ cible : entièrement piloté par `phase`, un seul point de vérité ───
     React.useEffect(() => {
          const target = targetRef.current;
          if (!target || !onSelect || !onDeSelect) return;

          if (phase !== "closed") {
               onSelect();
          } else {
               onDeSelect();
          }
     }, [phase, targetRef, onSelect, onDeSelect]);

     // ─── Focus automatique de la zone de texte à l'ouverture de l'étape "input" ───
     React.useEffect(() => {
          if (phase === "input") textareaRef.current?.focus();
     }, [phase]);

     const close = React.useCallback(() => {
          setPhase("closed");
          setTask(null);
          setUserInput("");
          setContext(null);
     }, []);

     // ─── Unique déclencheur : le clic. Sélection lue/étendue directement ici, ───
     // jamais via un événement DOM écouté en parallèle (évite tout double-appel).
     const handleWandClick = () => {
          const element = targetRef.current;
          if (!element || isDisabled) return;

          const value = element.value ?? "";
          let start = element.selectionStart ?? 0;
          let end = element.selectionEnd ?? 0;

          // aucune sélection active : on sélectionne tout le contenu
          if (start === end) {
               start = 0;
               end = value.length;
          }

          const text = value.slice(start, end);
          if (!text.trim()) return;

          element.focus({ preventScroll: true });
          element.setSelectionRange(start, end, "forward");

          const selection: AISelection = { start:start, end:end, text:value };
          setContext({ text: value, selection:selection });
          setPhase("tools");
          onRequest?.({ text: value, selection:selection });
     };

     const handleTaskClick = (id: AssistTask) => {
          if (isDisabled) return;
          setTask(id);
          setPhase("input");
     };

     const handleSubmit = () => {
          if (isDisabled || !task || !context) return;
          onSubmit?.({
               task: task,
               targetType: type,
               field: field,
               instruction: userInput,
               text: context.text,
               selection: context.selection,
          });
          close();
     };

     // ─── Fermeture au clic extérieur (ignore le panneau et le champ cible) ───
     React.useEffect(() => {
          if (phase === "closed") return;

          const handler = (e: MouseEvent) => {
               const target = e.target as Node;
               if (rootRef.current?.contains(target)) return;
               if (targetRef.current?.contains(target)) return;
               close();
          };

          document.addEventListener("mousedown", handler);
          return () => document.removeEventListener("mousedown", handler);
     }, [phase, close, targetRef]);

     // ─── Fermeture à la touche Échap ───
     React.useEffect(() => {
          if (phase === "closed") return;
          const handler = (e: KeyboardEvent) => {
               if (e.key === "Escape") close();
          };
          document.addEventListener("keydown", handler);
          return () => document.removeEventListener("keydown", handler);
     }, [phase, close]);

     return (
          <div ref={rootRef} className={className ?? ""}>
               {/* ── Bouton baguette ── */}
               <Tooltip content={loading ? "Génération IA en cours" : tooltip} type="onHover" position="left" align="end" gap={10} 
                    className=" w-fit bg-krono-navy-800/65 backdrop-blur-[3px] text-nowrap text-krono-white/90 font-[450] rounded-lg p-1.5 text-sm z-10"
                    tailClassName="bg-krono-navy-800/60 backdrop-blur-[1px] w-2.5 h-2.5 "
               >     
                    <div className={`${loading ? " aura-1 aura-color-amber-400/80 aura-speed-1.5 aura-radius-[100%] aura-padding-[2.5px] aura-direction-[360deg] aura-blur-after-sm aura-blur-before-lg aura-opacity-after-71 aura-opavity-before-30 " : ""} `} >              
                         <button
                              type="button"
                              aria-label={loading ? "Génération IA en cours" : tooltip}
                              aria-expanded={phase !== "closed"}
                              title={tooltip}
                              disabled={isDisabled}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={handleWandClick}
                              className={`${wandClassName ?? DEFAULT_WAND_CLASS} `}
                         >
                         {/* {loading 
                              ? (
                                   <span
                                        className="block animate-spin rounded-full border border-current border-t-transparent"
                                        style={{ width: size, height: size }}
                                        aria-hidden="true"
                                   />
                              ) 
                              : ( */}
                                   <WandSparkles size={size} strokeWidth={1.8} aria-hidden="true" />
                              {/* )
                         } */}
                         </button> 
                    </div>
               </Tooltip>

               {/* ── Panneau ── */}
               {phase !== "closed" && (
                    <div className={toolsClassName ?? "isolate"} role="dialog" aria-label="Assistant IA">
                         <button
                              type="button"
                              className=" p-px pr-2 border-r-[1.3px] border-r-krono-gray-200/80 "
                              onClick={(e) => e.preventDefault()}
                              onMouseDown={(e) => e.preventDefault()}
                         >
                              <WandSparkles size={size} strokeWidth={1.8} aria-hidden="true" />
                         </button>
                         
                         {/* ── Boutons de tâche ── */}
                         <div className="flex flex-1 items-center justify-start gap-2.5 max-[985px]:overflow-x-auto">
                         {TASK_BUTTONS.map(({ id, label, tooltip, icon }) => (
                              <Tooltip 
                                   key={id}
                                   content={
                                        <div className=" shrink-0 flex flex-col items-center justify-center gap-1 text-[13px] text-center font-[480]">
                                             <span>{label}</span>
                                             <span className=" text-krono-navy-800 ">{tooltip}</span>
                                        </div>
                                   } 
                                   type="onHover" position="bottom" align="end" gap={2} 
                                   className=" isolate w-[120px] bg-gray-400 backdrop-blur-[2px] rounded-lg p-1 z-10 "
                                   tailClassName="bg-gray-400 backdrop-blur-[2px] w-2.5 h-2.5 -z-1 "
                              > 
                                   <button
                                        type="button"
                                        aria-label={label}
                                        aria-pressed={task === id}
                                        disabled={isDisabled}
                                        onMouseDown={(e) => e.preventDefault()}
                                        onClick={() => handleTaskClick(id)}
                                        className={` flex items-center justify-center gap-2 rounded-lg p-1.5 text-[13px] font-medium button cursor-pointer transition-all duration-200 ease-cubic-bezier disabled:pointer-events-none disabled:opacity-40 ${
                                             task === id ? "bg-slate-500/85" : "bg-krono-navy-700/50 hover:bg-krono-navy-700 "
                                        }`}
                                   >
                                        {icon}
                                        <span>{label}</span>
                                   </button>
                              </Tooltip>
                         ))}
                         </div>

                         {/* ── Zone de saisie utilisateur ── */}
                         {phase === "input" && task && (
                         <div className={inputClassName ?? "isolate"}>
                              <label htmlFor="ai-wand-instruction" className="w-full">
                                   <span className="sr-only">Instructions complémentaires</span>
                                   <textarea
                                        ref={textareaRef}
                                        id="ai-wand-instruction"
                                        placeholder="..."
                                        rows={4}
                                        className="w-full rounded-lg border-[1.3px] border-krono-gray-500/10 p-1.5 text-[15px] font-medium focus:border-krono-gray-500/20 focus:outline-0"
                                        value={userInput}
                                        onChange={(e) => setUserInput(e.target.value)}
                                        onKeyDown={(e) => {
                                             if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                                                  e.preventDefault();
                                                  if (!userInput.trim()) return;
                                                  
                                                  handleSubmit();
                                             }
                                        }}
                                        disabled={isDisabled}
                                        style={isDisabled ? { pointerEvents: "none", opacity: 0.5 } : undefined}
                                   />
                              </label>

                              <div className="flex w-full justify-end">
                                   <button
                                        type="button"
                                        title="ctrl+Entrée"
                                        disabled={isDisabled}
                                        onClick={(e)=>{
                                             e.preventDefault();
                                             if (!userInput.trim()) return;
                                             
                                             handleSubmit()
                                        }}
                                        className="flex items-center gap-2 rounded-lg bg-slate-400/45 p-1 text-sm hover:bg-slate-400/65 active:bg-cyan-400/65 disabled:pointer-events-none disabled:opacity-40 cursor-pointer button transition-all duration-200 ease-cubic-bezier "
                                   >
                                        <Send size={16} strokeWidth={1.5} />
                                        Envoyer
                                   </button>
                              </div>
                         </div>
                         )}
                    </div>
               )}
          </div>
     );
}