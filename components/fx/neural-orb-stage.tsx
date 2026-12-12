"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { Pause, Play } from "lucide-react"
import { isLite, prefersReducedMotion } from "@/lib/motion"

interface NeuralOrbStageProps {
  locale: "en" | "id"
}

interface SynapseNode {
  /** Normalized offset from orb center (-1..1) */
  nx: number
  ny: number
  phase: number
  speed: number
  tone: "cyan" | "gold"
  radius: number
}

interface PulseSignal {
  from: number
  to: number
  t: number
  speed: number
  tone: "cyan" | "gold"
  curve: number
}

interface DustMote {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  alpha: number
  phase: number
  tone: "cyan" | "gold"
}

/**
 * Living cinema-grade animation of /images/neural-orb.jpg.
 * Combines subtle orb levitation, live neural synapse pulses, specular rim light,
 * chrome palm reflection shimmer, and floating ambient embers at 60fps.
 */
export function NeuralOrbStage({ locale }: NeuralOrbStageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const orbLayerRef = useRef<HTMLDivElement>(null)
  const baseLayerRef = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const lite = isLite()
    const reduced = prefersReducedMotion()

    let w = 0
    let h = 0
    let dpr = 1
    let visible = false
    let raf = 0
    let time = 0

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }

    // Orb geometry matched to /images/neural-orb.jpg
    const ORB_CX = 0.5
    const ORB_CY = 0.415
    const ORB_R = 0.215

    // Generate deterministic-feel organic neural nodes inside the orb
    const nodeCount = lite ? 12 : 18
    const nodes: SynapseNode[] = Array.from({ length: nodeCount }, (_, i) => {
      const goldenAngle = i * 2.3999632297
      const radial = Math.sqrt((i + 0.6) / nodeCount) * 0.82
      return {
        nx: Math.cos(goldenAngle) * radial,
        ny: Math.sin(goldenAngle) * radial,
        phase: i * 0.75,
        speed: 0.9 + (i % 5) * 0.25,
        tone: i % 3 === 0 ? "gold" : "cyan",
        radius: 1.8 + (i % 4) * 0.65,
      }
    })

    // Travelling synaptic impulses between nodes
    const signalCount = lite ? 7 : 13
    const signals: PulseSignal[] = Array.from({ length: signalCount }, (_, i) => {
      const from = i % nodeCount
      const to = (from + 3 + (i % 5)) % nodeCount
      return {
        from,
        to,
        t: (i / signalCount) % 1,
        speed: 0.28 + (i % 4) * 0.09,
        tone: i % 3 === 0 ? "gold" : "cyan",
        curve: (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 3) * 0.08),
      }
    })

    // Ambient floating embers around the orb
    const moteCount = lite ? 14 : 26
    const motes: DustMote[] = Array.from({ length: moteCount }, (_, i) => {
      const angle = (i / moteCount) * Math.PI * 2 + Math.random() * 0.4
      const dist = 0.16 + Math.random() * 0.28
      return {
        x: ORB_CX + Math.cos(angle) * dist,
        y: ORB_CY + Math.sin(angle) * dist,
        vx: (Math.random() - 0.5) * 0.00045,
        vy: -0.00035 - Math.random() * 0.0006,
        r: 0.8 + Math.random() * 1.7,
        alpha: 0.25 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        tone: i % 3 === 0 ? "gold" : "cyan",
      }
    })

    const resize = () => {
      const rect = container.getBoundingClientRect()
      w = Math.max(1, Math.floor(rect.width))
      h = Math.max(1, Math.floor(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 2)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(container)

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      pointer.tx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2
      pointer.ty = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2
    }
    const onPointerLeave = () => {
      pointer.tx = 0
      pointer.ty = 0
    }

    container.addEventListener("pointermove", onPointerMove, { passive: true })
    container.addEventListener("pointerleave", onPointerLeave)

    const render = () => {
      if (!visible) {
        raf = 0
        return
      }

      const active = !reduced && !pausedRef.current
      if (active) {
        time += 0.016
      }

      // Smooth pointer parallax easing
      pointer.x += (pointer.tx - pointer.x) * 0.06
      pointer.y += (pointer.ty - pointer.y) * 0.06

      // Levitation offset for the floating orb
      const levitateY = active ? Math.sin(time * 1.35) * 5.5 : 0
      const breatheScale = active ? 1.015 + Math.sin(time * 0.9) * 0.014 : 1

      if (orbLayerRef.current) {
        const ox = pointer.x * 5
        const oy = levitateY + pointer.y * 4
        orbLayerRef.current.style.transform = `translate3d(${ox.toFixed(2)}px, ${oy.toFixed(2)}px, 0) scale(${breatheScale.toFixed(4)})`
      }

      if (baseLayerRef.current) {
        const bx = pointer.x * -3
        const by = pointer.y * -2.5
        const baseScale = active ? 1.03 + Math.sin(time * 0.45) * 0.012 : 1.02
        baseLayerRef.current.style.transform = `translate3d(${bx.toFixed(2)}px, ${by.toFixed(2)}px, 0) scale(${baseScale.toFixed(4)})`
      }

      ctx.clearRect(0, 0, w, h)

      const cx = w * ORB_CX + pointer.x * 5
      const cy = h * ORB_CY + levitateY + pointer.y * 4
      const orbR = Math.min(w, h) * ORB_R

      // 1. Volumetric breathing aura around the orb
      const auraPulse = 0.72 + Math.sin(time * 1.6) * 0.22
      const aura = ctx.createRadialGradient(cx, cy, orbR * 0.25, cx, cy, orbR * 1.75)
      aura.addColorStop(0, `rgba(94, 242, 255, ${(0.22 * auraPulse).toFixed(3)})`)
      aura.addColorStop(0.45, `rgba(255, 178, 86, ${(0.1 * auraPulse).toFixed(3)})`)
      aura.addColorStop(1, "rgba(0, 0, 0, 0)")
      ctx.fillStyle = aura
      ctx.beginPath()
      ctx.arc(cx, cy, orbR * 1.75, 0, Math.PI * 2)
      ctx.fill()

      // 2. Reflected shimmer on the chrome palm below the orb
      const palmX = w * 0.56 + Math.sin(time * 0.9) * w * 0.04
      const palmY = h * 0.67
      const palmGlow = ctx.createRadialGradient(palmX, palmY, 2, palmX, palmY, orbR * 1.25)
      palmGlow.addColorStop(0, `rgba(94, 242, 255, ${(0.16 * auraPulse).toFixed(3)})`)
      palmGlow.addColorStop(0.55, `rgba(255, 190, 108, ${(0.07 * auraPulse).toFixed(3)})`)
      palmGlow.addColorStop(1, "rgba(0, 0, 0, 0)")
      ctx.fillStyle = palmGlow
      ctx.beginPath()
      ctx.ellipse(palmX, palmY, orbR * 1.35, orbR * 0.45, -0.08, 0, Math.PI * 2)
      ctx.fill()

      // 3. Inside-orb live synaptic signals & pulsing nodes (clipped cleanly to sphere)
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, orbR * 0.94, 0, Math.PI * 2)
      ctx.clip()

      // Subtle rotating internal energy veil
      const sweepAngle = time * 0.55
      const sx = cx + Math.cos(sweepAngle) * orbR * 0.48
      const sy = cy + Math.sin(sweepAngle) * orbR * 0.48
      const sweep = ctx.createRadialGradient(sx, sy, 2, sx, sy, orbR * 0.85)
      sweep.addColorStop(0, "rgba(94, 242, 255, 0.2)")
      sweep.addColorStop(0.6, "rgba(255, 175, 82, 0.08)")
      sweep.addColorStop(1, "rgba(0, 0, 0, 0)")
      ctx.fillStyle = sweep
      ctx.fillRect(cx - orbR, cy - orbR, orbR * 2, orbR * 2)

      // Compute gently orbiting node coordinates
      const nodePos = nodes.map((n) => {
        const wobble = active ? Math.sin(time * n.speed + n.phase) * 0.055 : 0
        const rot = active ? time * 0.14 : 0
        const rx = n.nx * Math.cos(rot) - n.ny * Math.sin(rot)
        const ry = n.nx * Math.sin(rot) + n.ny * Math.cos(rot)
        return {
          x: cx + (rx + wobble) * orbR,
          y: cy + (ry - wobble * 0.7) * orbR,
        }
      })

      // Draw travelling synapse arcs & light packets
      for (let i = 0; i < signals.length; i++) {
        const s = signals[i]
        if (active) {
          s.t += s.speed * 0.016
          if (s.t >= 1) {
            s.t = 0
            s.from = s.to
            s.to = (s.to + 2 + Math.floor(Math.random() * 5)) % nodeCount
          }
        }

        const p0 = nodePos[s.from]
        const p2 = nodePos[s.to]
        const mx = (p0.x + p2.x) * 0.5 - (p2.y - p0.y) * s.curve
        const my = (p0.y + p2.y) * 0.5 + (p2.x - p0.x) * s.curve

        // Faint filament arc
        ctx.strokeStyle =
          s.tone === "cyan" ? "rgba(94, 242, 255, 0.16)" : "rgba(255, 196, 112, 0.14)"
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(p0.x, p0.y)
        ctx.quadraticCurveTo(mx, my, p2.x, p2.y)
        ctx.stroke()

        // Glowing impulse bead along the quadratic Bezier curve
        const u = 1 - s.t
        const px = u * u * p0.x + 2 * u * s.t * mx + s.t * s.t * p2.x
        const py = u * u * p0.y + 2 * u * s.t * my + s.t * s.t * p2.y

        const beadGlow = ctx.createRadialGradient(px, py, 0.5, px, py, 9)
        if (s.tone === "cyan") {
          beadGlow.addColorStop(0, "rgba(220, 254, 255, 0.95)")
          beadGlow.addColorStop(0.4, "rgba(94, 242, 255, 0.55)")
          beadGlow.addColorStop(1, "rgba(94, 242, 255, 0)")
        } else {
          beadGlow.addColorStop(0, "rgba(255, 244, 215, 0.95)")
          beadGlow.addColorStop(0.4, "rgba(255, 180, 84, 0.55)")
          beadGlow.addColorStop(1, "rgba(255, 180, 84, 0)")
        }
        ctx.fillStyle = beadGlow
        ctx.beginPath()
        ctx.arc(px, py, 9, 0, Math.PI * 2)
        ctx.fill()
      }

      // Draw pulsing synaptic nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        const pos = nodePos[i]
        const pulse = 0.55 + Math.sin(time * n.speed * 2.1 + n.phase) * 0.45
        const glowR = n.radius * (2.8 + pulse * 2.2)

        const ng = ctx.createRadialGradient(pos.x, pos.y, 0.4, pos.x, pos.y, glowR)
        if (n.tone === "cyan") {
          ng.addColorStop(0, `rgba(225, 255, 255, ${(0.75 * pulse).toFixed(3)})`)
          ng.addColorStop(0.45, `rgba(94, 242, 255, ${(0.32 * pulse).toFixed(3)})`)
          ng.addColorStop(1, "rgba(94, 242, 255, 0)")
        } else {
          ng.addColorStop(0, `rgba(255, 244, 214, ${(0.78 * pulse).toFixed(3)})`)
          ng.addColorStop(0.45, `rgba(255, 178, 86, ${(0.32 * pulse).toFixed(3)})`)
          ng.addColorStop(1, "rgba(255, 178, 86, 0)")
        }
        ctx.fillStyle = ng
        ctx.beginPath()
        ctx.arc(pos.x, pos.y, glowR, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.restore()

      // 4. Specular glass rim highlight orbiting the orb edge
      const rimStart = time * 0.42
      ctx.save()
      ctx.strokeStyle = "rgba(180, 250, 255, 0.36)"
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.arc(cx, cy, orbR * 0.99, rimStart, rimStart + 0.95)
      ctx.stroke()

      ctx.strokeStyle = "rgba(255, 205, 130, 0.24)"
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.arc(cx, cy, orbR * 0.99, rimStart + Math.PI, rimStart + Math.PI + 0.7)
      ctx.stroke()
      ctx.restore()

      // 5. Ambient floating dust embers rising gently around the orb
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i]
        if (active) {
          m.x += m.vx + Math.sin(time * 0.9 + m.phase) * 0.00018
          m.y += m.vy
          if (m.y < 0.05 || m.x < 0.05 || m.x > 0.95) {
            const angle = Math.random() * Math.PI * 2
            const dist = 0.14 + Math.random() * 0.16
            m.x = ORB_CX + Math.cos(angle) * dist
            m.y = ORB_CY + Math.sin(angle) * dist
          }
        }

        const mx = m.x * w
        const my = m.y * h
        const flicker = 0.55 + Math.sin(time * 2.4 + m.phase) * 0.45
        const a = m.alpha * flicker

        ctx.fillStyle =
          m.tone === "cyan"
            ? `rgba(120, 246, 255, ${a.toFixed(3)})`
            : `rgba(255, 198, 120, ${a.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(mx, my, m.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!reduced) {
        raf = requestAnimationFrame(render)
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false
        if (visible && !raf) {
          raf = requestAnimationFrame(render)
        }
      },
      { rootMargin: "120px" },
    )
    io.observe(container)

    return () => {
      io.disconnect()
      ro.disconnect()
      if (raf) cancelAnimationFrame(raf)
      container.removeEventListener("pointermove", onPointerMove)
      container.removeEventListener("pointerleave", onPointerLeave)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="group relative aspect-square rounded-2xl overflow-hidden bg-[#0b0706] shadow-2xl border border-white/15 select-none"
    >
      {/* Base artwork plate with subtle cinematic depth parallax */}
      <div
        ref={baseLayerRef}
        className="absolute inset-0 will-change-transform"
        style={{ transform: "scale(1.03)" }}
      >
        <Image
          src="/images/neural-orb.jpg"
          alt="Neural light orb floating above a chrome hand"
          fill
          sizes="(max-width: 1024px) 100vw, 40vw"
          className="object-cover"
          priority={false}
        />
      </div>

      {/* Isolated floating glass orb layer — levitates softly above the chrome palm */}
      <div
        ref={orbLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 will-change-transform"
        style={{
          WebkitMaskImage:
            "radial-gradient(circle at 50% 41.5%, #000 0%, #000 18.5%, transparent 23.5%)",
          maskImage:
            "radial-gradient(circle at 50% 41.5%, #000 0%, #000 18.5%, transparent 23.5%)",
        }}
      >
        <Image
          src="/images/neural-orb.jpg"
          alt=""
          fill
          sizes="(max-width: 1024px) 100vw, 40vw"
          className="object-cover brightness-110 contrast-105"
        />
      </div>

      {/* Live 60fps Canvas neural energy, rim caustics & ambient dust overlay */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full mix-blend-screen"
      />

      {/* Subtle cinema vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,transparent_48%,rgba(11,7,6,0.52)_100%)]"
      />

      {/* Top cinema HUD bar (zero backdrop-blur over 60fps canvas to keep scrolling lag-free) */}
      <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#080b0a]/75 px-3 py-1 font-mono text-[9px] tracking-[0.2em] uppercase text-[#f5f0e8]/85">
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              paused
                ? "bg-[#f5f0e8]/40"
                : "bg-[#5ef2ff] shadow-[0_0_8px_#5ef2ff] animate-pulse"
            }`}
          />
          <span>{paused ? "PAUSED" : "LIVE MOTION"}</span>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play animation" : "Pause animation"}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#080b0a]/75 text-[#f5f0e8]/85 transition-all hover:border-[#5ef2ff]/50 hover:text-[#5ef2ff] cursor-pointer"
        >
          {paused ? <Play className="h-3.5 w-3.5 fill-current" /> : <Pause className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Bottom editorial caption */}
      <div className="absolute inset-x-0 bottom-0 z-10 p-5 bg-gradient-to-t from-black/85 via-black/35 to-transparent text-[#f5f0e8]">
        <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#5ef2ff]">
          FIG. 01 — AUTHORED INTELLIGENCE
        </div>
        <div className="text-xs text-[#f5f0e8]/80 mt-1">
          {locale === "en"
            ? "Human intention amplified by modern tooling."
            : "Niat manusia yang diperkuat oleh teknologi modern."}
        </div>
      </div>
    </div>
  )
}
