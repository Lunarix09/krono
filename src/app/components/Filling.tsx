"use client";

import * as React from "react";

export interface FillingProps {
  /** Valeur actuelle */
  value: number;
  /** Valeur minimale de l'échelle (défaut: 0) */
  minValue?: number;
  /** Valeur maximale de l'échelle (défaut: 100) */
  maxValue?: number;
  /** Durée de l'animation de remplissage, en millisecondes (défaut: 800) */
  duration?: number;
  /** Format d'affichage de la métrique : "75.5%" ou "3/5" */
  metric?: "percent" | "quotient";
  /** Orientation de la barre : horizontale ou verticale */
  barOrientation?: "h" | "v";
  /** Classes appliquées à la barre de remplissage (pas au track) */
  className?: string;
  /** Classes appliquées au track (fond de la barre) */
  trackClassName?: string;
  /** Classes appliquées au texte de la métrique */
  metricClassName?: string;
}

export function Filling({
  value,
  minValue = 0,
  maxValue = 100,
  duration = 800,
  metric = "percent",
  barOrientation = "h",
  className,
  trackClassName,
  metricClassName,
}: FillingProps) {
  const range = maxValue - minValue;
  const rawPercent = range !== 0 ? ((value - minValue) / range) * 100 : 0;
  const clampedPercent = Math.min(100, Math.max(0, rawPercent));

  // démarre à 0 puis anime vers la valeur cible au montage (et à chaque changement de value)
  const [animatedPercent, setAnimatedPercent] = React.useState(0);

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setAnimatedPercent(clampedPercent));
    return () => cancelAnimationFrame(frame);
  }, [clampedPercent]);

  const isHorizontal = barOrientation === "h";

  const metricText =
    metric === "percent"
      ? `${clampedPercent === 100 ? 100 : clampedPercent.toFixed(1)}%`
      : `${value}/${maxValue}`;

  return (
    <div
      className={`flex items-center gap-2 ${isHorizontal ? "w-full flex-row" : "h-full flex-col-reverse"}`}
    >
      {/* track */}
      <div
        className={`${
          isHorizontal
            ? "h-2 w-full overflow-hidden rounded-full "
            : "h-full w-2 overflow-hidden rounded-full "
        } ${trackClassName ?? ""}`}
      >
        {/* barre remplie */}
        <div
          className={`rounded-full bg-blue-500 ${className ?? ""}`}
          style={{
            transitionProperty: isHorizontal ? "width" : "height",
            transitionDuration: `${duration}ms`,
            transitionTimingFunction: "ease-out",
            width: isHorizontal ? `${animatedPercent}%` : "100%",
            height: isHorizontal ? "100%" : `${animatedPercent}%`,
            marginTop: isHorizontal ? undefined : "auto",
          }}
        />
      </div>

      <span className={`shrink-0 text-sm font-semibold ${metricClassName ?? ""}`}>
        {metricText}
      </span>
    </div>
  );
}
