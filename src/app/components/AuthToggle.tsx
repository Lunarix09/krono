"use client";

import * as React from "react";

export interface AuthToggleProps {
  /** État actif : true = bouton de gauche sélectionné */
  isSignIn: boolean;
  /** Setter appelé au clic sur l'un des deux boutons */
  setIsSingIn: (value: boolean) => void;
  /** Callback additionnel déclenché à chaque clic (après setIsSingIn) */
  handleClick: () => void;
  /** Désactive les boutons pendant un chargement */
  loading?: boolean;
  /** Libellé du bouton de gauche */
  labelLeft: string;
  /** Libellé du bouton de droite */
  labelRight: string;
  labelclassName?: string;
  /** Classes appliquées à l'élément qui glisse (le "spider") */
  className?: string;
  containerClassName?: string;
  isSignInClassName?: string;
  isSignUpClassName?: string;
}

export function AuthToggle({
  isSignIn,
  setIsSingIn,
  handleClick,
  loading = false,
  labelLeft,
  labelRight,
  labelclassName,
  isSignInClassName,
  isSignUpClassName,
  className,
  containerClassName,
}: AuthToggleProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const leftRef = React.useRef<HTMLButtonElement>(null);
  const rightRef = React.useRef<HTMLButtonElement>(null);

  const [spider, setSpider] = React.useState({ left: 0, width: 0 });

  const updateSpider = React.useCallback(() => {
    const activeButton = isSignIn ? leftRef.current : rightRef.current;
    if (!activeButton) return;

    // offsetLeft/offsetWidth sont relatifs au conteneur (position: relative),
    // donc aucune largeur pré-définie n'est nécessaire : on mesure le bouton réel.
    setSpider({
      left: activeButton.offsetLeft,
      width: activeButton.offsetWidth,
    });
  }, [isSignIn]);

  // recalcule au changement d'état actif
  React.useLayoutEffect(() => {
    updateSpider();
  }, [updateSpider]);

  // recalcule si la taille du conteneur change (responsive, police chargée, etc.)
  React.useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver(() => updateSpider());
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [updateSpider]);

  const handleSelect = (value: boolean) => (e: React.MouseEvent) => {
    e.preventDefault();
    setIsSingIn(value);
    handleClick();
  };

  return (
    <div
      ref={containerRef}
      className={` ${containerClassName ?? ""} `}
    >
      <button
        ref={leftRef}
        type="button"
        onClick={handleSelect(true)}
        className={` 
          ${!isSignIn ? isSignInClassName ?? "" : isSignUpClassName ?? ""} 
          ${labelclassName ?? ""} 
        `}
        disabled={loading}
        style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
      >
        {labelLeft}
      </button>

      <button
        ref={rightRef}
        type="button"
        onClick={handleSelect(false)}
        className={` 
          ${isSignIn ? isSignInClassName ?? "" : isSignUpClassName ?? ""} 
          ${labelclassName ?? ""} 
        `}
        disabled={loading}
        style={loading ? { pointerEvents: "none", opacity: 0.5 } : {}}
      >
        {labelRight}
      </button>

      {/* spider : largeur/position mesurées dynamiquement, aucune valeur pré-définie */}
      <div
        className={`absolute top-1/2 -translate-y-1/2  ${className ?? ""}`}
        style={{
          left: spider.left,
          width: spider.width,
        }}
      />
    </div>
  );
}
