// hooks/useDotGrid.ts
import { useEffect, useRef } from 'react'

export type Effect = 'zoom' | 'repel' | 'attract' | 'wobble'

interface DotGridOptions {
  effect?: Effect
  radius?: number   // px d'influence autour du curseur (défaut: 100)
  force?: number    // intensité 1-20 (défaut: 8)
  spacing?: number  // espacement entre les points (défaut: 22)
  dotColor?: string // couleur de base des points (défaut: '#556270')
}

export function useDotGrid(options: DotGridOptions = {}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef    = useRef<HTMLCanvasElement>(null)
  const mouseRef     = useRef({ x: -9999, y: -9999 })
  const rafRef       = useRef<number>(0)

  useEffect(() => {
    const {
      effect   = 'repel',
      radius   = 100,
      force    = 8,
      spacing  = 22,
      dotColor = '#556270',
    } = options

    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext('2d')!

    const resize = () => {
      const r = container.getBoundingClientRect()
      canvas.width  = Math.round(r.width)
      canvas.height = Math.round(r.height)
    }

    const draw = () => {
      const W = canvas.width, H = canvas.height
      const t = performance.now() / 1000
      const F = force * 0.05

      ctx.clearRect(0, 0, W, H)

      const cols = Math.ceil(W / spacing) + 2
      const rows = Math.ceil(H / spacing) + 2
      const offX = (W % spacing) / 2
      const offY = (H % spacing) / 2

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let bx = offX + c * spacing
          let by = offY + r * spacing

          const dx   = bx - mouseRef.current.x
          const dy   = by - mouseRef.current.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          const inf  = Math.max(0, 1 - dist / radius)
          const ease = inf * inf * (3 - 2 * inf) // smoothstep

          let px = bx, py = by, dotR = 1.5

          if (dist < radius) {
            const angle = Math.atan2(dy, dx)

            if (effect === 'zoom') {
              dotR = 1.5 * (1 + ease * F * 0.8)
              const push = ease * F * 2
              px += Math.cos(angle) * push
              py += Math.sin(angle) * push

            } else if (effect === 'repel') {
              const push = ease * radius * F * 0.4
              px += Math.cos(angle) * push
              py += Math.sin(angle) * push

            } else if (effect === 'attract') {
              const pull = ease * radius * F * 0.35
              px -= Math.cos(angle) * pull
              py -= Math.sin(angle) * pull
              dotR = 1.5 + ease * F * 0.3

            } else if (effect === 'wobble') {
              const wave = Math.sin(dist / 18 - t * 4) * ease * F * 3
              px += Math.cos(angle + Math.PI / 2) * wave
              py += Math.sin(angle + Math.PI / 2) * wave
              dotR = 1.5 + ease * 0.8
            }
          }

          ctx.beginPath()
          ctx.arc(px, py, dotR, 0, Math.PI * 2)
          ctx.fillStyle = dotColor
          ctx.globalAlpha = 0.2 + ease * 0.65
          ctx.fill()
          ctx.globalAlpha = 1
        }
      }

      rafRef.current = requestAnimationFrame(draw)
    }

    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect()
      mouseRef.current = { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const onLeave = () => { mouseRef.current = { x: -9999, y: -9999 } }

    const ro = new ResizeObserver(resize)
    ro.observe(container)
    container.addEventListener('mousemove', onMove)
    container.addEventListener('mouseleave', onLeave)
    // event pour les doigts sur mobile
    container.addEventListener('touchmove', (e) => {
      const r = canvas.getBoundingClientRect()
      const touch = e.touches[0]
      mouseRef.current = { x: touch.clientX - r.left, y: touch.clientY - r.top }
    })
    container.addEventListener('touchend', onLeave)
    resize()
    draw()

    return () => {
      cancelAnimationFrame(rafRef.current)
      ro.disconnect()
      container.removeEventListener('mousemove', onMove)
      container.removeEventListener('mouseleave', onLeave)
      container.removeEventListener('touchmove', (e) => {
        const r = canvas.getBoundingClientRect()
        const touch = e.touches[0]
        mouseRef.current = { x: touch.clientX - r.left, y: touch.clientY - r.top }
      })
      container.removeEventListener('touchend', onLeave)
    }
  }, [options.effect, options.radius, options.force, options.spacing, options.dotColor])

  return { containerRef, canvasRef }
}