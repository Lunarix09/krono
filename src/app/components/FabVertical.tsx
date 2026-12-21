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

export interface FabVerticalProps {
  /** Boutons secondaires empilés verticalement à l'ouverture */
  items: FabItem[]
  /** Contenu du bouton principal (icône ou texte) */
  mainContent?: React.ReactNode
  /** Libellé accessible du bouton principal */
  mainAriaLabel?: string
  mainContentContainerClassName?: string
  /** Classe appliquée telle quelle à la racine, sans classe imposée en conflit (positionnement géré en interne) */
  className?: string
  itemClassName?: string
  tooltipClassName?: string
  /** Sens d'empilement des items par rapport au bouton principal */
  direction?: 'up' | 'down'
  /** Distance en px entre chaque item empilé (mesurée entre centres) */
  gap?: number
  /** Côté d'apparition du tooltip par rapport aux items */
  tooltipSide?: 'left' | 'right'
}

const FabVertical: React.FC<FabVerticalProps> = ({
  items = [],
  mainContent = 'F',
  mainAriaLabel = 'Ouvrir le menu d’actions',
  mainContentContainerClassName,
  className,
  itemClassName,
  tooltipClassName,
  direction = 'up',
  gap = 64,
  tooltipSide = 'right',
}) => {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open])

  const sign = direction === 'up' ? -1 : 1

  return (
    // className passé tel quel : aucune classe de positionnement imposée ici,
    // donc aucun risque de conflit avec ce que l'utilisateur fournit (flex, m-*, etc.)
    <div ref={rootRef} className={className}>
      {/* wrapper interne dédié au positionnement — jamais exposé à l'utilisateur */}
      <div className="relative inline-block">
        {/* items secondaires */}
        {items.map((item, i) => {
          const offset = sign * gap * (i + 1)

          return (
            <div
              key={i}
              className={[
                'absolute left-1/2 top-0 z-20',
                'transition-all duration-300 ease-out',
                open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
              ].join(' ')}
              style={{
                transform: open
                  ? `translate(-50%, ${offset}px)`
                  : 'translate(-50%, 0px)',
                transitionDelay: open ? `${i * 40}ms` : '0ms',
              }}
            >
              {/* wrapper relatif exactement à la taille du contenu :
                  le tooltip s'y positionne en absolu et ne modifie donc jamais
                  le centrage horizontal de l'item avec le bouton principal */}
              <div className="group/item relative inline-flex">
                <div
                  className={`${itemClassName ? itemClassName : ' flex h-14 w-14 items-center justify-center rounded-full bg-krono-navy-700 text-krono-white shadow-lg shadow-black/30 border border-krono-white/10 transition-colors duration-200 hover:bg-krono-navy-700/80 focus-within:ring-2 focus-within:ring-krono-white '}
                  `}
                  onClick={() => {
                    item.onClick?.()
                    setOpen(false)
                  }}
                >
                  {item.content}
                </div>

                {/* tooltip : positionné hors flux, ne déplace jamais le cercle centré */}
                <span
                  className={`pointer-events-none absolute top-1/2 -translate-y-1/2 whitespace-nowrap opacity-0 scale-95 transition-all duration-150 ease-out
                    ${tooltipSide === 'right' ? 'left-full ml-2 translate-x-1' : 'right-full mr-2 -translate-x-1'}
                    group-hover/item:opacity-100 group-hover/item:scale-100 group-hover/item:translate-x-0
                    group-focus-within/item:opacity-100 group-focus-within/item:scale-100 group-focus-within/item:translate-x-0
                    ${tooltipClassName ? tooltipClassName : 'rounded-lg px-2.5 py-1 bg-krono-navy-800/95 text-[11px] font-medium text-krono-white shadow-md shadow-black/30 border border-krono-white/10 backdrop-blur-sm'}
                  `}
                >
                  {item.name}
                </span>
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
              : 'h-16 w-16 flex items-center justify-center rounded-full bg-linear-to-br from-krono-emerald-500 to-krono-amber-400 text-krono-navy-800 text-xl font-semibold shadow-lg shadow-black/40 transition-transform duration-300 ease-out hover:scale-105 focus-visible:ring-offset-2 focus-visible:ring-offset-krono-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-krono-white'
            }
          `}
          onClick={() => setOpen((v) => !v)}
        >
          {mainContent}
        </button>
      </div>
    </div>
  )
}

export default FabVertical
