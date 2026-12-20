"use client";

import * as React from "react";
import { motion, type Easing } from "framer-motion";

export interface ScrollRevealProps {
  origin?: "top" | "bottom" | "right" | "left"
  children: React.ReactNode;
  /** Durée de l'animation, en secondes (défaut: valeur par défaut de framer-motion) */
  duration?: number;
  /** Délai avant le déclenchement de l'animation, en secondes */
  delay?: number;
  /** Courbe d'accélération (ex: "easeOut", "easeInOut", [0.4, 0, 0.2, 1]) */
  ease?: Easing | Easing[];
  /** Classes appliquées au wrapper motion.div */
  className?: string;
}

export function ScrollReveal({
  origin = "bottom",
  children,
  duration,
  delay,
  ease,
  className,
}: ScrollRevealProps) {
  if (origin === "top") {
    return (
      <motion.div
        initial={{ opacity: 0, y: "-25%" }}
        whileInView={{ opacity: 1, y: "0%" }}
        viewport={{ once: true }}
        transition={{ duration, delay, ease }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  if (origin === "bottom") {
    return (
      <motion.div
        initial={{ opacity: 0, y: "40%" }}
        whileInView={{ opacity: 1, y: "0%" }}
        viewport={{ once: true }}
        transition={{ duration, delay, ease }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }
  
  if (origin === "left") {
    return (
      <motion.div
        initial={{ opacity: 0, x: "-60%" }}
        whileInView={{ opacity: 1, x: "0%" }}
        viewport={{ once: true }}
        transition={{ duration, delay, ease }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }
  
  if (origin === "right") {
    return (
      <motion.div
        initial={{ opacity: 0, x: "60%" }}
        whileInView={{ opacity: 1, x: "0%" }}
        viewport={{ once: true }}
        transition={{ duration, delay, ease }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }
  
}
