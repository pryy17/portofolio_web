"use client"

import { useEffect, useRef } from "react"
import { isLite, prefersReducedMotion } from "@/lib/motion"

const CHARS = " .:-=+*#%@"

/**
 * Lightweight generative ASCII jellyfish / wave field on 2D Canvas.
 * Automatically pauses when offscreen and halves resolution in lite mode.
 */
export function AsciiField({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const lite = isLite()
    const reduced = prefersReducedMotion()
    const cell = lite ? 18 : 13

    let visible = false
    let raf = 0
    let w = 0
    let h = 0
    const mouse = { x: 0.5, y: 0.5 }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.5)
      w = rect.width
      h = rect.height
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener("resize", resize)

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = (e.clientX - rect.left) / Math.max(1, rect.width)
      mouse.y = (e.clientY - rect.top) / Math.max(1, rect.height)
    }
    window.addEventListener("pointermove", onMove, { passive: true })

    let time = 0
    const render = () => {
      if (!visible) {
        raf = 0
        return
      }
      if (!reduced) time += 0.022

      ctx.clearRect(0, 0, w, h)
      ctx.font = `${cell - 1}px var(--font-jetbrains-mono), monospace`
      ctx.textBaseline = "top"

      const cols = Math.ceil(w / cell)
      const rows = Math.ceil(h / cell)

      for (let r = 0; r < rows; r++) {
        const ny = r / Math.max(1, rows)
        for (let c = 0; c < cols; c++) {
          const nx = c / Math.max(1, cols)
          // Sculpted jellyfish bell + trailing tentacles mathematical field
          const cx = 0.52 + Math.sin(time * 0.5) * 0.06
          const cy = 0.34 + Math.cos(time * 0.7) * 0.04
          const dx = (nx - cx) * 1.4
          const dy = ny - cy

          // Bell dome
          const dist = Math.hypot(dx, dy * 1.25)
          const bell = dy < 0.05 ? Math.exp(-Math.pow((dist - 0.22) * 8, 2)) : 0

          // Trailing undulating tentacles below the bell
          const tentacleWave =
            dy >= -0.02 && Math.abs(dx) < 0.28
              ? Math.pow(Math.max(0, Math.sin(dx * 34 + Math.sin(ny * 8 - time * 2.2) * 2.1)), 4) *
                Math.exp(-Math.max(0, dy) * 2.2)
              : 0

          // Soft ambient wave + cursor ripple
          const md = Math.hypot(nx - mouse.x, ny - mouse.y)
          const ripple = Math.exp(-md * 7) * 0.55
          const ambient = (Math.sin(nx * 9 + time) * Math.cos(ny * 7 - time * 0.8) + 1) * 0.08

          const v = Math.min(1, bell * 0.95 + tentacleWave * 0.85 + ripple + ambient)
          if (v < 0.14) continue

          const idx = Math.min(CHARS.length - 1, Math.floor(v * CHARS.length))
          const ch = CHARS[idx]
          if (ch === " ") continue

          ctx.fillStyle =
            v > 0.72
              ? `rgba(94, 242, 255, ${0.42 * v})`
              : v > 0.45
                ? `rgba(245, 240, 232, ${0.32 * v})`
                : `rgba(255, 138, 61, ${0.24 * v})`
          ctx.fillText(ch, c * cell, r * cell)
        }
      }

      if (!reduced) {
        raf = requestAnimationFrame(render)
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false
        if (visible && !raf) raf = requestAnimationFrame(render)
      },
      { rootMargin: "120px" },
    )
    io.observe(canvas)

    return () => {
      io.disconnect()
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener("resize", resize)
      window.removeEventListener("pointermove", onMove)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className={`w-full h-full block pointer-events-none ${className}`} />
}
