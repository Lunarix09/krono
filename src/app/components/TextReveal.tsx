"use client";
import React from 'react'

interface TextRevealProps {
  text: string, // h1, h2, p, span...
  delay?: number,                     // délai entre chaque lettre (ms)
  animeDelay?: number,                     // délai avant animation (ms)
  className?: string,
  charClassName?: string,
  thr?: number,
}

const TextReveal = ({
  text,
  animeDelay=0,
  delay = 40, // 40ms entre chaque lettre — ajustable
  className = "",
  charClassName = "",
  thr = 0.3,
}: TextRevealProps) => {
  const ref = React.useRef<HTMLElement>(null);
  const [visible, setVisible] = React.useState(false);
     
  React.useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect(); // ne se rejoue pas au re-scroll
        }
      },
      { threshold: thr } // 30% visible suffit à déclencher
    )

    setTimeout(() =>{
      if (ref.current) observer.observe(ref.current);
    }, animeDelay);

    return () => observer.disconnect()
  }, []);        

  // ── Découpe le texte : lettre par lettre, espace = span-width
  const chars = text.split("").map((char, i) => {
    if (char === " ") {
      // Espace traité séparément pour garder la largeur
      return <span key={i} className="w-[0.3em] " aria-hidden="true" />
    }
    return (
      <span
        key={`${i}_${char}`}
        aria-hidden="true"       // les screen-readers lisent le texte brut
        style={{
          // délai calculé dynamiquement pour chaque lettre
          transitionDelay: visible ? `${i * delay}ms` : "0ms",
        }}
        className={`${charClassName}`}
      >
        {char}
      </span>
    )
  })

  return (
    // aria-label sur le conteneur pour l'accessibilité
    // (les spans aria-hidden sont ignorés par les lecteurs d'écran)
    <div
      ref={ref as any}
      className={` text-reveal  ${visible ? "visible" : ""} ${className || ""}`}
      aria-label={text}
    >
      {chars}
    </div>
     )
}

export default TextReveal
