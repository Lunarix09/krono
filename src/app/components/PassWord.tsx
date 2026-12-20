"use client";

import React from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

export interface PassWordProps {
  /** Texte affiché au-dessus du champ (ex: "Mot de passe") */
  label: string;
  /** Valeur contrôlée de l'input */
  value: string;
  /** Handler appelé au changement — branché directement sur l'input */
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  placeholder?: string;
  required?: boolean;
  externalRef?: React.RefObject<HTMLElement| HTMLInputElement | null>
  /** Désactive le champ et applique un état visuel de chargement */
  loading?: boolean;
  /** id de l'input ; généré automatiquement si non fourni (lie le label via htmlFor) */
  id?: string;
  /** Classes appliquées à l'input */
  className?: string;
  /** Classes appliquées au libellé (legend) au-dessus de l'input */
  legendClassName?: string;
  labelClassName?: string;
  hideBntClassName?: string;
}

export function PassWord({
  label,
  value,
  onChange,
  onFocus,
  placeholder,
  required,
  externalRef,
  loading = false,
  id,
  className,
  legendClassName,
  labelClassName,
  hideBntClassName,
}: PassWordProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;

  const [visible, setVisible] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const pendingSelection = React.useRef<{ start: number | null; end: number | null } | null>(null);

  // ici:
  //    inputRef reste la référence interne de PassWord.
  //    externalRef permet au parent d’accéder au même <input>.
  if (externalRef && externalRef !== undefined) {
    React.useImperativeHandle(
      externalRef,
      () => inputRef.current as HTMLInputElement,
      []
    );
  }

  const toggleVisible = () => {
    const input = inputRef.current;
    // mémorise la position du curseur/sélection avant que le type change
    pendingSelection.current = input
      ? { start: input.selectionStart, end: input.selectionEnd }
      : null;
    setVisible((v) => !v);
  };

  // une fois le nouveau type appliqué au DOM, on restaure la position mémorisée
  React.useLayoutEffect(() => {
    const input = inputRef.current;
    const sel = pendingSelection.current;
    if (input && sel && sel.start !== null && sel.end !== null) {
      input.focus();
      input.setSelectionRange(sel.start, sel.end);
      input.value += ' '
      input.value = input.value.trim()
    }
  }, [visible]);

  React.useImperativeHandle(externalRef, () => inputRef.current!, []);
 
  return (
    <label
      htmlFor={inputId}
      className={` ${labelClassName ?? ""}`}
    >
      <div
        className={`flex ${legendClassName ?? ""}`}
      >
        <Lock size={16} strokeWidth={1.5} />
        <span>{label}</span>
        {required && (<p className=" text-red-400 font-bold">*</p>)}
      </div>

      <div className={"relative w-full "}>
        <input
          ref={inputRef}
          type={visible ? "text" : "password"}
          id={inputId}
          placeholder={placeholder}
          required={required}
          className={` ${className ?? ""}`}
          value={value}
          onFocus={onFocus}
          onChange={onChange}
          disabled={loading}
          style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
        />

        <button
          type="button"
          tabIndex={-1}
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={toggleVisible}
          disabled={loading}
          className={`${hideBntClassName || ""} `}
        >
          {visible 
            ? (
                <EyeOff size={18} strokeWidth={1.8} aria-hidden="true" />
              ) 
            : (
                <Eye size={18} strokeWidth={1.8} aria-hidden="true" />
              )
          }
        </button>
      </div>
    </label>
  );
}