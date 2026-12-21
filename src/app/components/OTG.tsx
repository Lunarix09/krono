"use client";

import React from "react";

export interface OTGProps {
     /** Nombre de caractères du code (le composant affiche autant de cases) */
     otgLength: number;
     /** Valeur contrôlée du code */
     value?: string;
     /** Appelé à chaque changement avec le code complet ou partiel */
     onChange?: (code: string) => void;
     /** Appelé quand toutes les cases sont remplies */
     onComplete?: (code: string) => void;
     /** Désactive toutes les cases */
     disabled?: boolean;
     /** État de chargement (même effet que disabled, avec curseur d'attente) */
     loading?: boolean;
     /** Affiche les cases en rouge */
     error?: boolean;
     /** Met le focus sur la première case au montage */
     autoFocus?: boolean;
     /** id de la première case (les suivantes ont un suffixe -1, -2, ...) */
     id?: string;
     /** Libellé accessible du groupe de cases */
     label?: string;
     /** Classes du conteneur */
     className?: string;
     /** Classes de chaque case */
     inputClassName?: string;
}

/**
 * Saisie de code de vérification, une case par caractère.
 * - avance automatiquement à la case suivante ;
 * - Retour arrière revient sur la case précédente ;
 * - les flèches gauche/droite déplacent le curseur ;
 * - le collage répartit le code collé sur les cases.
 */
export function OTG({
     otgLength,
     value = "",
     onChange,
     onComplete,
     disabled = false,
     loading = false,
     error = false,
     autoFocus = false,
     id,
     label = "Code de vérification",
     className,
     inputClassName,
}: OTGProps) {
     const length = Math.max(1, otgLength);
     const baseId = React.useId();
     const rootId = id ?? baseId;
     const inputsRef = React.useRef<Array<HTMLInputElement | null>>([]);
     const [focusedIndex, setFocusedIndex] = React.useState<number | null>(null);

     // On ne garde que les caractères alphanumériques, dans la limite de la taille du code.
     const cleanCode = value.replace(/[^a-zA-Z0-9]/g, "").slice(0, length);
     const chars = Array.from({ length }, (_, index) => cleanCode[index] ?? "");
     const isDisabled = disabled || loading;

     const focusBox = (index: number) => {
          const target = inputsRef.current[Math.min(Math.max(index, 0), length - 1)];
          if (!target) return;
          target.focus();
          target.select();
     };

     const commit = (next: string) => {
          const clean = next.replace(/[^a-zA-Z0-9]/g, "").slice(0, length);
          onChange?.(clean);
          if (clean.length === length) onComplete?.(clean);
     };

     const setCharAt = (index: number, char: string) => {
          const next = [...chars];
          next[index] = char;
          commit(next.join(""));
     };

     const handleChange = (index: number, raw: string) => {
          const clean = raw.replace(/[^a-zA-Z0-9]/g, "");
          if (!clean) {
               setCharAt(index, "");
               return;
          }

          // Collage ou remplissage automatique de plusieurs caractères.
          if (clean.length > 1) {
               const next = [...chars];
               const start = clean.length >= length ? 0 : index;
               for (let i = 0; i < clean.length && start + i < length; i++) {
                    next[start + i] = clean[i];
               }
               commit(next.join(""));
               focusBox(Math.min(start + clean.length, length - 1));
               return;
          }

          setCharAt(index, clean[clean.length - 1]);
          if (index < length - 1) focusBox(index + 1);
          else inputsRef.current[index]?.blur();
     };

     const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
          if (event.key === "Backspace") {
               if (!chars[index] && index > 0) {
                    event.preventDefault();
                    setCharAt(index - 1, "");
                    focusBox(index - 1);
               }
               return;
          }
          if (event.key === "Delete") {
               event.preventDefault();
               setCharAt(index, "");
               return;
          }
          if (event.key === "ArrowLeft") {
               event.preventDefault();
               focusBox(index - 1);
               return;
          }
          if (event.key === "ArrowRight") {
               event.preventDefault();
               focusBox(index + 1);
               return;
          }
          if (event.key === "Home") {
               event.preventDefault();
               focusBox(0);
               return;
          }
          if (event.key === "End") {
               event.preventDefault();
               focusBox(length - 1);
               return;
          }
          // Une lettre ou un chiffre tapé sur une case déjà remplie remplace le caractère.
          if (event.key.length === 1 && /[a-zA-Z0-9]/.test(event.key) && chars[index]) {
               event.preventDefault();
               setCharAt(index, event.key);
               if (index < length - 1) focusBox(index + 1);
          }
     };

     const handlePaste = (index: number, event: React.ClipboardEvent<HTMLInputElement>) => {
          const pasted = event.clipboardData.getData("text").replace(/[^a-zA-Z0-9]/g, "");
          if (!pasted) return;
          event.preventDefault();
          const next = [...chars];
          const start = pasted.length >= length ? 0 : index;
          for (let i = 0; i < pasted.length && start + i < length; i++) {
               next[start + i] = pasted[i];
          }
          commit(next.join(""));
          focusBox(Math.min(start + pasted.length, length - 1));
     };

     // Adaptation à la taille : plus il y a de cases, plus elles sont compactes.
     const boxWidth = length > 6 ? "w-9 sm:w-10" : "w-10 sm:w-12";

     return (
          <div
               className={`w-full ${className ?? ""}`}
               role="group"
               aria-label={label}
          >
               <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
                    {chars.map((char, index) => {
                         const isActive = focusedIndex === index;
                         const isFilled = Boolean(char);
                         return (
                              <input
                                   key={index}
                                   ref={(el) => {
                                        inputsRef.current[index] = el;
                                   }}
                                   id={index === 0 ? rootId : `${rootId}-${index + 1}`}
                                   type="text"
                                   inputMode="text"
                                   autoComplete="one-time-code"
                                   autoCapitalize="characters"
                                   spellCheck={false}
                                   maxLength={length}
                                   aria-label={`${label}, caractère ${index + 1} sur ${length}`}
                                   value={char}
                                   disabled={isDisabled}
                                   autoFocus={autoFocus && index === 0}
                                   onChange={(event) => handleChange(index, event.target.value)}
                                   onKeyDown={(event) => handleKeyDown(index, event)}
                                   onPaste={(event) => handlePaste(index, event)}
                                   onFocus={(event) => {
                                        setFocusedIndex(index);
                                        event.target.select();
                                   }}
                                   onBlur={() => {
                                        setFocusedIndex((current) => (current === index ? null : current));
                                   }}
                                   className={[
                                        boxWidth,
                                        "h-12 sm:h-13 rounded-xl border-[1.8px] bg-white text-center text-[20px] font-medium uppercase tracking-normal text-krono-indigo-900 caret-krono-navy-700 outline-none transition-all duration-200",
                                        "disabled:cursor-not-allowed disabled:opacity-50",
                                        error
                                             ? "border-red-400 ring-2 ring-red-400/15"
                                             : isActive
                                                  ? "border-krono-navy-700 ring-2 ring-krono-navy-700/15"
                                                  : isFilled
                                                       ? "border-krono-navy-700/85"
                                                       : "border-krono-navy-700/45 hover:border-krono-navy-700/75",
                                        inputClassName ?? "",
                                   ].join(" ")}
                              />
                         );
                    })}
               </div>
          </div>
     );
}

export default OTG;
