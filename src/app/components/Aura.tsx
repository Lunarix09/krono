"use client";
import React, { useId, useState } from "react";

export interface AuraProps {
  children: React.ReactNode;
  /** Sens de rotation de l'animation */
  orientation?: "left" | "right";
  /** Vitesse en secondes (durée d'un tour complet) */
  speed?: number;
  /** Liste de couleurs utilisées par le halo (fallback: currentColor) */
  colorList?: string[];
  /**
   * Comment `colorList` est exploité :
   * - 'gradient' : toutes les couleurs sont réparties simultanément sur le halo (traînée multicolore)
   * - 'cycle'    : une seule couleur visible à la fois, qui change à chaque tour d'animation
   */
  colorMode?: "gradient" | "cycle";
  /** Appliqué sur le conteneur externe neutre : aucune classe interne en conflit, tu peux y mettre rounded-*, overflow-hidden, w-fit, etc. */
  auraClassName?: string;
  className?: string;
}

const Aura: React.FC<AuraProps> = ({
  children,
  orientation = "right",
  speed = 6,
  colorList,
  colorMode = "gradient",
  auraClassName,
  className,
}) => {
  const rawId = useId();
  const uid = rawId.replace(/[:]/g, "_");
  const [cycleIndex, setCycleIndex] = useState(0);

  const isCycle = colorMode === "cycle" && !!colorList && colorList.length > 1;

  // construit les stops du dégradé conique selon le mode choisi
  let gradientStops: string;
  if (!colorList || colorList.length === 0) {
    gradientStops = "transparent 225deg, currentColor";
  } else if (colorMode === "cycle") {
    const color = colorList[cycleIndex % colorList.length];
    gradientStops = `transparent 225deg, ${color}`;
  } else {
    gradientStops = `transparent 225deg, ${colorList.join(", ")}`;
  }

  const angleTarget = orientation === "left" ? "-360deg" : "360deg";

  return (
    // conteneur externe : className passé tel quel, aucune classe imposée ici
    <div className={`${className || ""} `}>
      <div
        className={`aura-${uid} overflow-hidden ${auraClassName || ""} `}
        onAnimationIteration={
          isCycle ? () => setCycleIndex((i) => i + 1) : undefined
        }
      >
        {/* contenu réel : au-dessus des pseudo-éléments de halo */}
        <div 
          className=" w-full h-full relative z-10 p-px "
          style={{ position: "relative", zIndex: 1 }}
        >
          {children}
        </div>
      </div>

      {/* aura-${uid} avait:  --aura-padding: 0.100rem;
          --aura-radius: 1rem;
          padding: var(--aura-padding); border-radius: calc(var(--aura-padding) + var(--aura-radius)); */}
      <style>{`
        @property --aura-angle-${uid} {
          syntax: '<angle>';
          inherits: false;
          initial-value: 0deg;
        }

        @keyframes aura-spin-${uid} {
          to { --aura-angle-${uid}: ${angleTarget}; }
        }

        .aura-${uid} {
        
          display: inline-block;
          position: relative;
          background-image: conic-gradient(from var(--aura-angle-${uid}), ${gradientStops});
          animation: aura-spin-${uid} ${speed}s linear infinite;
        }

        .aura-${uid}::before,
        .aura-${uid}::after {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          background-image: inherit;
          background-color: inherit;
          animation: inherit;
          z-index: 0;
        }

        .aura-${uid}::before {
          filter: blur(0.25rem);
          opacity: 0.7;
        }

        .aura-${uid}::after {
          filter: blur(1rem);
          opacity: 0.3;
        }
      `}</style>
    </div>
  );
};

export default Aura;
