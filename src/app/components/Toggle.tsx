import { useId } from "react";

export interface ToggleProps {
  /** État actuel du toggle (composant contrôlé) */
  checked: boolean;
  /** Appelé avec la nouvelle valeur lors du clic */
  onChange: (checked: boolean) => void;
  /** Désactive l'interaction */
  disabled?: boolean;
  /** Libellé accessible, affiché à côté du toggle s'il est fourni */
  label?: any;
  uncheckClassName?:string;
  className?:string
  triggerClassName?:string
}

export default function Toggle({
  checked,
  onChange,
  disabled = false,
  label,
  className,
  uncheckClassName,
  triggerClassName,
}: ToggleProps) {
  const id = useId();

  return (
    <div className="inline-flex items-center gap-3">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={` relative h-7 w-12 shrink-0 rounded-full p-0.5 cursor-pointer transition-colors duration-300 ease-in-out
          focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-krono-white focus-visible:ring-offset-4 focus-visible:ring-offset-krono-navy-800
          disabled:cursor-not-allowed disabled:opacity-45
          ${checked
            ? className ?? "bg-linear-to-br from-krono-emerald-500 to-krono-amber-400 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.3),inset_0_-1.5px_2px_rgba(0,0,0,0.25)]"
            :  uncheckClassName ?? "bg-krono-navy-700 shadow-[inset_0_1.5px_2px_rgba(0,0,0,0.45)]"
          } 
        `}
      >
        <span
          aria-hidden="true"
          className={` block 
            ${triggerClassName 
              ? triggerClassName
              : "h-5.5 w-5.5 rounded-full bg-krono-white shadow-md shadow-black/35 transition-transform duration-300 ease-cubic-bezier"
            }
            ${checked ? "translate-x-[95%]" : "translate-x-[5%]"}
          `}
        />
      </button>

      {label && (
        <label
          htmlFor={id}
          className="cursor-pointer select-none"
        >
          {label}
        </label>
      )}
    </div>
  );
}
