"use client";

import { motion } from "framer-motion";

const particles = Array.from({ length: 24 });

export function FloatingParticles() {
  const left = Math.random() * 100;
  const top = Math.random() * 100;

  return (
    <>
      {particles.map((particle, i) => {

        return (
          <motion.div
            key={i}
            className=" absolute h-2 w-2 rounded-full bg-gray-100/90 z-40 "
            style={{
              left: `${left}%`,
              top: `${top}%`,
            }}
            animate={{
              y: [0, -18, 0],
              opacity: [0.15, 0.45, 0.15],
            }}
            transition={{
              duration: 8 + Math.random() * 8,
              repeat: Infinity,
              delay: Math.random() * 5,
            }}
          />
        );
      })}
    </>
  );
}
