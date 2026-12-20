"use client";
import { useEffect, useRef } from "react";

type Shape = "circle" | "oblong" | "square" | "diamond" | "star";

interface HaloProps {
     color?: string; // couleur du halo
     diameter?: number; // diamètre en px (ou largeur)
     blur?: number; // flou gaussien (px)
     shape?: Shape; // forme du halo
     opacity?: number; // opacité de base (0–1)
     pulse?: number; // durée d'une pulsation en ms (0 = désactivé)
     scale?: number; // facteur de zoom (1 = taille normale)
     trail?: number; // nombre de traces (0 = désactivé)
     className?: string;
     children?: React.ReactNode;
}

export default function MouseHalo({
     color = "#4a9eff",
     diameter = 240,
     blur = 40,
     shape = "circle",
     opacity = 0.15,
     pulse = 0, // 0 = pas de pulse
     scale = 1,
     trail = 0, // 0 = pas de traînée
     className,
     children,
}: HaloProps) {
     const containerRef = useRef<HTMLDivElement>(null);
     const canvasRef = useRef<HTMLCanvasElement>(null);
     const mouseRef = useRef({ x: -9999, y: -9999 });
     const trailRef = useRef<Array<{ x: number; y: number }>>([]);
     const rafRef = useRef<number>(0);

     useEffect(() => {
     const canvas = canvasRef.current!;
     const container = containerRef.current!;
     const ctx = canvas.getContext("2d")!;
     let W = 0, H = 0;

     const resize = () => {
          const rect = container.getBoundingClientRect();
          W = canvas.width = Math.round(rect.width);
          H = canvas.height = Math.round(rect.height);
     };

     const draw = () => {
          ctx.clearRect(0, 0, W, H);

          const mx = mouseRef.current.x;
          const my = mouseRef.current.y;

          // Si la souris est dans la zone, on met à jour la traînée
          const inside = mx >= 0 && my >= 0 && mx <= W && my <= H;
          if (inside && trail > 0) {
               const trailArr = trailRef.current;
               trailArr.push({ x: mx, y: my });
               if (trailArr.length > trail) {
                    trailArr.shift();
               }
          } else if (!inside) {
               // Si souris sortie, on vide la traînée progressivement
               if (trailRef.current.length > 0) {
                    trailRef.current.shift();
               }
          }

          // On dessine le halo principal (ou les traces)
          const points =
          trail > 0 ? trailRef.current : inside ? [{ x: mx, y: my }] : [];

          // Pulsation : si pulse > 0, on calcule un facteur oscillant
          let pulseFactor = 1;
          if (pulse > 0) {
               const t = performance.now() / pulse;
               pulseFactor = 0.85 + 0.15 * Math.sin(t * 2 * Math.PI);
          }

          const currentOpacity = opacity * pulseFactor;
          const currentScale = scale * pulseFactor;

          // On dessine chaque point (pour la traînée, on réduit l'opacité progressivement)
          const count = points.length;
          for (let i = 0; i < count; i++) {
               const p = points[i];
               // Dernier point = position actuelle (le plus opaque)
               const idx = i / (count - 1 || 1); // 0..1
               const trailOpacity = count > 1 ? 0.1 + 0.9 * idx : 1;
               const finalOpacity = currentOpacity * trailOpacity;

               // Taille : pour la traînée, on peut réduire légèrement
               const trailScale = count > 1 ? 0.5 + 0.5 * idx : 1;
               const finalScale = currentScale * trailScale;

               const half = (diameter / 2) * finalScale;

               ctx.save();
               ctx.shadowColor = color;
               ctx.shadowBlur = blur;

               ctx.globalAlpha = finalOpacity;

               // ─── Formes ──────────────────────────────────────
               ctx.beginPath();
               switch (shape) {
                    case "circle":
                         ctx.arc(p.x, p.y, half, 0, Math.PI * 2);
                         break;
                    case "oblong":
                         ctx.ellipse(p.x, p.y, half, half * 0.6, 0, 0, Math.PI * 2);
                         break;
                    case "square":
                         ctx.rect(p.x - half, p.y - half, diameter * finalScale, diameter * finalScale,);
                         break;
                    case "diamond":
                         ctx.moveTo(p.x, p.y - half);
                         ctx.lineTo(p.x + half, p.y);
                         ctx.lineTo(p.x, p.y + half);
                         ctx.lineTo(p.x - half, p.y);
                         ctx.closePath();
                         break;
                    case "star":
                         const spikes = 5;
                         const outer = half;
                         const inner = half * 0.4;
                         for (let j = 0; j < spikes * 2; j++) {
                              const radius = j % 2 === 0 ? outer : inner;
                              const angle = (j * Math.PI) / spikes - Math.PI / 2;
                              const x = p.x + Math.cos(angle) * radius;
                              const y = p.y + Math.sin(angle) * radius;
                              j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
                         }
                         ctx.closePath();
                         break;
               }
               ctx.fillStyle = color;
               ctx.fill();
               ctx.restore();
          }

          rafRef.current = requestAnimationFrame(draw);
     };

     const onMove = (e: MouseEvent | TouchEvent) => {
          const rect = canvas.getBoundingClientRect();
          const src = "touches" in e ? e.touches[0] : e;
          mouseRef.current = {x: src.clientX - rect.left, y: src.clientY - rect.top};
     };
     const onLeave = () => {
          mouseRef.current = { x: -9999, y: -9999 };
     };

     const ro = new ResizeObserver(resize);
     ro.observe(container);
     container.addEventListener("mousemove", onMove);
     container.addEventListener("touchmove", onMove, { passive: true });
     container.addEventListener("mouseleave", onLeave);
     container.addEventListener("touchend", onLeave);
     resize();
     draw();

     return () => {
          cancelAnimationFrame(rafRef.current);
          ro.disconnect();
          container.removeEventListener("mousemove", onMove);
          container.removeEventListener("touchmove", onMove);
          container.removeEventListener("mouseleave", onLeave);
          container.removeEventListener("touchend", onLeave);
     };
     }, [color, diameter, blur, shape, opacity, pulse, scale, trail]);

     return (
     <div ref={containerRef} className={`relative ${className ?? ""}`}>
          <canvas
               ref={canvasRef}
               className="absolute inset-0 h-full w-full pointer-events-none z-100"
               style={{ filter: `blur(${blur}px)` }}
          />
          {children}
     </div>
     );
}
