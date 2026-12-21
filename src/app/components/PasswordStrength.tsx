"use client";

import React from "react";
import { Check, X } from "lucide-react";
import { evaluatePassword } from "@/utils/password";

const LEVEL_STYLES = [
     { bar: "bg-krono-red-500", text: "text-krono-red-500" },
     { bar: "bg-krono-red-500", text: "text-krono-red-500" },
     { bar: "bg-krono-orange-500", text: "text-krono-orange-500" },
     { bar: "bg-krono-amber-400", text: "text-amber-600" },
     { bar: "bg-krono-emerald-500", text: "text-krono-emerald-600" },
] as const;

export interface PasswordStrengthProps {
     password: string;
     className?: string;
}

/**
 * Barre de progression colorée + liste des critères d'un mot de passe solide.
 */
export function PasswordStrength({ password, className }: PasswordStrengthProps) {
     const result = evaluatePassword(password);
     const styles = LEVEL_STYLES[result.level];
     const hasPassword = password.length > 0;

     return (
          <div className={`flex w-full flex-col gap-3 rounded-2xl border border-krono-navy-700/15 bg-white p-3.5 ${className ?? ""}`}>
               <div className="flex items-center justify-between text-[13px]">
                    <span className="text-krono-indigo-900/65">Robustesse du mot de passe</span>
                    <span className={`font-medium ${hasPassword ? styles.text : "text-krono-indigo-900/50"}`}>
                         {hasPassword ? result.label : "En attente"}
                    </span>
               </div>

               <div
                    className="h-1.5 w-full overflow-hidden rounded-full bg-krono-navy-700/10"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={result.percent}
                    aria-label="Robustesse du mot de passe"
               >
                    <div
                         className={`h-full rounded-full transition-all duration-500 ease-out ${styles.bar}`}
                         style={{ width: `${result.percent}%` }}
                    />
               </div>

               <ul className="flex flex-col gap-1.5">
                    {result.rules.map((rule) => (
                         <li
                              key={rule.id}
                              className={`flex items-center gap-2 text-[13px] transition-colors duration-300 ${
                                   rule.ok ? "text-krono-emerald-600" : "text-krono-indigo-900/65"
                              }`}
                         >
                              <span
                                   className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                                        rule.ok
                                             ? "border-krono-emerald-600/60 bg-krono-emerald-500/15"
                                             : "border-krono-navy-700/25 bg-white"
                                   }`}
                              >
                                   {rule.ok
                                        ? <Check size={11} strokeWidth={2.5} aria-hidden="true" />
                                        : <X size={10} strokeWidth={2} aria-hidden="true" />}
                              </span>
                              {rule.label}
                         </li>
                    ))}
               </ul>
          </div>
     );
}

export default PasswordStrength;
