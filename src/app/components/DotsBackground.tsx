"use client";
import { useEffect, useRef } from "react";

// ─── config ───────────────────────────────────────────────
//  spacing = 22; // px entre chaque point
//  dot_r = 1.5; // rayon de base des points
//  dot_color = "#556270"; // couleur au repos (avec opacité ~0.2)
//  hov_color = "#a0aec0"; // couleur au survol
//  radius = 110; // rayon d'influence du curseur (px)
//  force = 8; // intensité 1–20
//  effect = "repel"; // 'zoom' | 'repel' | 'attract' | 'wobble'
// ──────────────────────────────────────────────────────────

export default function DotBackground(
{
     spacing = 24, 
     dot_r = 1.8, 
     dot_color = "#5c6b7a", 
     // dot_color = "#556270", 
     hov_color = "#a0aec0", 
     radius = 110, 
     force = 8, 
     effect = "repel", 
     className,
     children
}
: {
     spacing?: number; 
     dot_r?: number; 
     dot_color?: string; 
     hov_color?: string; 
     radius?: number; 
     force?: number; 
     effect?: "zoom" | "repel" | "attract" | "wobble";
     className?:string; 
     children?: React.ReactNode;
}) {
     const containerRef = useRef<HTMLDivElement>(null);
     const canvasRef = useRef<HTMLCanvasElement>(null);
     const mouseRef = useRef({ x: -9999, y: -9999 });
     const rafRef = useRef<number>(0);

     useEffect(() => {
          const canvas = canvasRef.current!;
          const container = containerRef.current!;
          const ctx = canvas.getContext("2d")!;

          const resize = () => {
               const r = container.getBoundingClientRect();
               canvas.width = Math.round(r.width);
               canvas.height = Math.round(r.height);
          };

          const draw = () => {
               const W = canvas.width;
               const H = canvas.height;
               const t = performance.now() / 1000;
               const F = force * 0.05;

               ctx.clearRect(0, 0, W, H);

               const cols = Math.ceil(W / spacing) + 2;
               const rows = Math.ceil(H / spacing) + 2;
               const offX = (W % spacing) / 2;
               const offY = (H % spacing) / 2;

               for (let row = 0; row < rows; row++) {
                    for (let col = 0; col < cols; col++) {
                         let px = offX + col * spacing;
                         let py = offY + row * spacing;
                         let dotR = dot_r;

                         const dx = px - mouseRef.current.x;
                         const dy = py - mouseRef.current.y;
                         const dist = Math.sqrt(dx * dx + dy * dy);
                         const inf = Math.max(0, 1 - dist / radius);
                         const ease = inf * inf * (3 - 2 * inf); // smoothstep 0→1
                         const angle = Math.atan2(dy, dx);

                         // ─── effets ────────────────────────────────────
                         if (effect === "zoom" && dist < radius) {
                              dotR = dot_r * (1 + ease * F * 0.8);
                              px += Math.cos(angle) * ease * F * 2;
                              py += Math.sin(angle) * ease * F * 2;
                         }
                         if (effect === "repel" && dist < radius) {
                              px += Math.cos(angle) * ease * radius * F * 0.4;
                              py += Math.sin(angle) * ease * radius * F * 0.4;
                         }
                         if (effect === "attract" && dist < radius) {
                              px -= Math.cos(angle) * ease * radius * F * 0.35;
                              py -= Math.sin(angle) * ease * radius * F * 0.35;
                              dotR = dot_r + ease * F * 0.3;
                         }
                         if (effect === "wobble" && dist < radius) {
                              const wave = Math.sin(dist / 18 - t * 4) * ease * F * 3;
                              px += Math.cos(angle + Math.PI / 2) * wave;
                              py += Math.sin(angle + Math.PI / 2) * wave;
                              dotR = dot_r + ease * 0.8;
                         }
                         // ───────────────────────────────────────────────

                         // interpolation couleur repos → survol
                         const color = ease > 0 ? hov_color : dot_color;

                         ctx.beginPath();
                         ctx.arc(px, py, dotR, 0, Math.PI * 2);
                         ctx.fillStyle = color;
                         ctx.globalAlpha = 0.2 + ease * 0.65;
                         ctx.fill();
                         ctx.globalAlpha = 1;
                    }
               }

               rafRef.current = requestAnimationFrame(draw);
          };

          const onMove = (e: MouseEvent | TouchEvent) => {
               const r = canvas.getBoundingClientRect();
               const src = "touches" in e ? e.touches[0] : e;
               mouseRef.current = { x: src.clientX - r.left, y: src.clientY - r.top };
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
     }, []);

     return (
          <div ref={containerRef} className={`${className ?? "isolate h-full w-full"} isolate overflow-hidden relative`}>
               <canvas
                    ref={canvasRef}
                    className="absolute inset-0 h-full w-full -z-50"
                    style={{
                         maskImage:"radial-gradient(ellipse 50% 90% at 50% 50%, #000 88%, transparent 100%)",
                    }}
               />
               <div className="relative z-10 h-full w-full">
                    {children}
               </div>
          </div>
     );
}
