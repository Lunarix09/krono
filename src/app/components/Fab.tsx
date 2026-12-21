'use client'
import React, { useState, useId, useEffect, useRef } from 'react'

export interface FabItem {
  /** Nom affiché en tooltip au survol/focus, sans perturber l'équilibre visuel du contenu */
  name: string
  /** Contenu du bouton : élément React libre (icône, <button>, texte, etc.) */
  content: React.ReactNode
  /** Action déclenchée au clic (ignorée si `content` gère déjà son propre onClick) */
  onClick?: () => void
}

export interface FabProps {
  /** Boutons secondaires affichés en éventail à l'ouverture */
  items: FabItem[]
  /** Contenu du bouton principal (icône ou texte) */
  mainContent?: React.ReactNode
  /** Libellé accessible du bouton principal */
  mainAriaLabel?: string
  mainContentContainerClassName?: string
  className?: string,
  itemClassName?: string,
  tooltipClassName?: string,
  radius?:number,
  startAngle?:number,
  endAngle?:number,
}

const Fab: React.FC<FabProps> = ({
  items = [],
  mainContent = 'F',
  mainAriaLabel = 'Ouvrir le menu d’actions',
  mainContentContainerClassName,
  className,
  itemClassName,
  tooltipClassName,
  radius = 92,
  startAngle = 180,
  endAngle = 270
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open]);

  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey)
  }, [open]);

  // dispose les items en éventail (arc gauche → haut, rayon fixe)
  // const radius = 92;
  // const startAngle = 180;
  // const endAngle = 270;
  const angleStep = items.length > 1 ? (endAngle - startAngle) / (items.length - 1) : 0;

  return (
    <div ref={rootRef} className={` inline-block ${className ?? ''}`}>
      {/* items secondaires */}
      {items.map((item, i) => {
        const angleDeg = startAngle + angleStep * i;
        const angleRad = (angleDeg * Math.PI) / 180;
        const x = Math.cos(angleRad) * radius;
        const y = Math.sin(angleRad) * radius;

        // aligne le tooltip selon la position dans l'arc pour rester lisible
        const tooltipAlign = angleDeg < 210 ? 'items-start' : angleDeg > 250 ? 'items-end' : 'items-center';

        return (
          <div key={i}
            className={['group/item absolute left-0 top-0 flex flex-col z-20', tooltipAlign, 'transition-all duration-300 ease-out', open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0', ].join(' ')}
            style={{
              transform: open ? `translate(${x}px, ${y}px)` : 'translate(0px, 0px)',
              transitionDelay: open ? `${i * 40}ms` : '0ms',
            }}
          >
            {/* tooltip : n'apparaît qu'au survol/focus, ne prend aucune place au repos */}
            <span
              className={`pointer-events-none mb-1.5 whitespace-nowrap opacity-0 scale-95 -translate-y-0.5 transition-all duration-150 ease-out 
                group-hover/item:opacity-100 group-hover/item:scale-100 group-hover/item:translate-y-0 group-focus-within/item:opacity-100 
                group-focus-within/item:scale-100 group-focus-within/item:translate-y-0 
                ${tooltipClassName ? tooltipClassName : ""} 
              `}
            >
              {item.name}
            </span>

            {/* contenu : conteneur neutre de taille fixe, le contenu passé reste libre */}
            <div
              className={`${itemClassName ? itemClassName : " flex h-14 w-14 items-center justify-center rounded-full bg-krono-navy-700 text-krono-white shadow-lg shadow-black/30 border border-krono-white/10 transition-colors duration-200 hover:bg-krono-navy-700/80 focus-within:ring-2 focus-within:ring-krono-white "}
              `}
              onClick={() => {
                item.onClick?.()
                setOpen(false)
              }}
            >
              {item.content}
            </div>
          </div>
        )
      })}

      {/* bouton principal */}
      <button
        id={id}
        type="button"
        aria-label={mainAriaLabel}
        aria-expanded={open}
        className={`relative z-10 ${open ? 'rotate-45' : 'rotate-0'} 
          ${mainContentContainerClassName 
            ? mainContentContainerClassName 
            : "h-16 w-16 flex items-center justify-center rounded-full bg-linear-to-br from-krono-emerald-500 to-krono-amber-400 text-krono-navy-800 text-xl font-semibold shadow-lg shadow-black/40 transition-transform duration-300 ease-out hover:scale-105 focus-visible:ring-offset-2 focus-visible:ring-offset-krono-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-krono-white"
          } 
        `}
        onClick={() => setOpen((v) => !v)}
      >
        {mainContent}
      </button>
    </div>
  )
}

export default Fab
