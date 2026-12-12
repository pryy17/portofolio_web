"use client"

import { useEffect, useRef, useState } from "react"
import { isLite, prefersReducedMotion } from "@/lib/motion"

interface Particle {
  /** Assembled target position */
  tx: number
  ty: number
  /** Dispersed ambient position */
  sx: number
  sy: number
  /** Current position */
  x: number
  y: number
  /** Velocity for spring physics */
  vx: number
  vy: number
  /** Visual properties */
  size: number
  delay: number
  phase: number
  freq: number
  amp: number
  /** 0 = deep ink, 1 = teal accent, 2 = warm bronze */
  tone: 0 | 1 | 2
}

interface ParticleNameProps {
  text?: string
  sectionRef: React.RefObject<HTMLElement | null>
  locale?: "en" | "id"
}

/**
 * Interactive particle typography specimen.
 * Continuously scrubs between dispersed micro-particles and crisp serif letterforms
 * directly following the user's scroll progress.
 */
export function ParticleName({
  text = "PRIANDY",
  sectionRef,
  locale = "en",
}: ParticleNameProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [assembled, setAssembled] = useState(false)

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const lite = isLite()
    const reduced = prefersReducedMotion()

    let width = 0
    let height = 0
    let stageDocTop = 0
    let cachedVh = window.innerHeight || 1
    let dpr = 1
    let particles: Particle[] = []
    let raf = 0
    let nearViewport = false
    let isFullView = reduced
    let cohesion = reduced ? 1 : 0
    let time = 0
    let resizeTimer: ReturnType<typeof setTimeout> | null = null
    let disposed = false

    const pointer = { x: -9999, y: -9999, active: false }

    const getSerifFontFamily = () => {
      const computed = getComputedStyle(stage)
        .getPropertyValue("--font-instrument-serif")
        .trim()
      return computed ? `${computed}, Georgia, serif` : `"Instrument Serif", Georgia, serif`
    }

    const syncStageMetrics = () => {
      const rect = stage.getBoundingClientRect()
      stageDocTop = rect.top + window.scrollY
      cachedVh = window.innerHeight || 1
      return rect
    }

    const buildParticles = () => {
      const rect = syncStageMetrics()
      width = Math.max(1, Math.floor(rect.width))
      height = Math.max(1, Math.floor(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.75)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Offscreen rasterization of the wordmark
      const off = document.createElement("canvas")
      off.width = width
      off.height = height
      const octx = off.getContext("2d", { willReadFrequently: true })
      if (!octx) return

      const fontFamily = getSerifFontFamily()
      // Size font to fit comfortably with editorial breathing room
      const maxTextWidth = width * 0.86
      const maxTextHeight = height * 0.72
      let fontSize = Math.min(maxTextHeight, width * 0.24)

      octx.textAlign = "center"
      octx.textBaseline = "middle"

      const letters = text.split("")
      const trackingRatio = 0.085

      const measureTracked = (size: number) => {
        octx.font = `400 ${size}px ${fontFamily}`
        const tracking = size * trackingRatio
        let total = 0
        for (let i = 0; i < letters.length; i++) {
          total += octx.measureText(letters[i]).width
          if (i < letters.length - 1) total += tracking
        }
        return total
      }

      const measured = measureTracked(fontSize)
      if (measured > maxTextWidth && measured > 0) {
        fontSize = fontSize * (maxTextWidth / measured)
      }

      octx.font = `400 ${fontSize}px ${fontFamily}`
      octx.fillStyle = "#14100d"

      const tracking = fontSize * trackingRatio
      const totalWidth = measureTracked(fontSize)
      let cursorX = (width - totalWidth) / 2
      const centerY = height * 0.53

      octx.textAlign = "left"
      for (let i = 0; i < letters.length; i++) {
        const ch = letters[i]
        octx.fillText(ch, cursorX, centerY)
        cursorX += octx.measureText(ch).width + tracking
      }

      const img = octx.getImageData(0, 0, width, height).data

      // Adaptive sampling step to keep particle count silky-smooth across screen sizes
      const step = lite
        ? Math.max(5, Math.round(width / 150))
        : width < 640
          ? 4
          : width < 1024
            ? 4
            : 5

      const nextParticles: Particle[] = []
      const cx = width * 0.5
      const cy = height * 0.5

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const alpha = img[(y * width + x) * 4 + 3]
          if (alpha < 115) continue

          // Slight sub-pixel jitter on target for organic ink texture
          const tx = x + (Math.random() - 0.5) * 0.6
          const ty = y + (Math.random() - 0.5) * 0.6

          // Organic dispersed constellation spread across the entire stage
          const angle = Math.random() * Math.PI * 2
          const spreadX = (Math.random() * 0.92 + 0.04) * width
          const spreadY = (Math.random() * 0.88 + 0.06) * height
          // Blend between radial burst from letterform and full-canvas constellation
          const burstDist = 40 + Math.random() * Math.min(width * 0.28, 220)
          const bx = tx + Math.cos(angle) * burstDist
          const by = ty + Math.sin(angle) * burstDist * 0.72
          const sx = Math.max(12, Math.min(width - 12, spreadX * 0.55 + bx * 0.45))
          const sy = Math.max(12, Math.min(height - 12, spreadY * 0.55 + by * 0.45))

          // Center-outward + subtle random stagger for choreographed convergence
          const normDist = Math.hypot((tx - cx) / Math.max(1, width * 0.5), (ty - cy) / Math.max(1, height * 0.5))
          const delay = Math.min(0.45, normDist * 0.24 + Math.random() * 0.18)

          const r = Math.random()
          const tone: 0 | 1 | 2 = r > 0.91 ? 1 : r > 0.84 ? 2 : 0

          const startAtTarget = reduced || cohesion > 0.5
          const startX = startAtTarget ? tx : sx
          const startY = startAtTarget ? ty : sy

          nextParticles.push({
            tx,
            ty,
            sx,
            sy,
            x: startX,
            y: startY,
            vx: 0,
            vy: 0,
            size: lite ? 1.55 : 1.15 + Math.random() * 0.95,
            delay,
            phase: Math.random() * Math.PI * 2,
            freq: 0.45 + Math.random() * 0.85,
            amp: 5 + Math.random() * 14,
            tone,
          })
        }
      }

      particles = nextParticles
    }

    const evaluateScrollCohesion = () => {
      if (reduced) return 1
      if (cachedVh <= 0) return 0
      // Zero forced layout reflow during scroll: derive viewport top from cached document offset
      const cTop = stageDocTop - window.scrollY
      const normCenter = (cTop + height * 0.5) / cachedVh

      // Scroll-linked scrub curve:
      // 1.05 -> 0.56: assemble as stage enters from bottom
      // 0.56 -> 0.26: hold fully assembled in the reading sweet-spot
      // 0.26 -> -0.10: disperse as stage exits out the top
      const enterStart = 1.05
      const enterEnd = 0.56
      const exitStart = 0.26
      const exitEnd = -0.1

      if (normCenter >= enterStart || normCenter <= exitEnd) return 0
      if (normCenter > enterEnd) {
        return (enterStart - normCenter) / (enterStart - enterEnd)
      }
      if (normCenter < exitStart) {
        return (normCenter - exitEnd) / (exitStart - exitEnd)
      }
      return 1
    }

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)

    const render = () => {
      if (disposed || !nearViewport) {
        raf = 0
        return
      }

      const targetCohesion = evaluateScrollCohesion()
      const nextFullView = targetCohesion >= 0.85
      if (nextFullView !== isFullView) {
        isFullView = nextFullView
        setAssembled(nextFullView)
      }

      // Tightly scrub master cohesion toward scroll-driven target
      cohesion += (targetCohesion - cohesion) * 0.14
      if (Math.abs(targetCohesion - cohesion) < 0.001) cohesion = targetCohesion

      if (!reduced) time += 0.016

      ctx.clearRect(0, 0, width, height)

      // Subtle connecting filaments only when particles are mid-transition / dispersed (desktop)
      const len = particles.length
      const inkPaths: Particle[] = []
      const tealPaths: Particle[] = []
      const bronzePaths: Particle[] = []

      const interactRadius = 78
      const interactRadiusSq = interactRadius * interactRadius

      for (let i = 0; i < len; i++) {
        const p = particles[i]

        // Per-particle staggered progress
        const localProgress = Math.max(
          0,
          Math.min(1, (cohesion - p.delay * 0.65) / Math.max(0.25, 1 - p.delay * 0.65)),
        )
        const eased = easeOutCubic(localProgress)

        // Ambient float when dispersed, dampened cleanly to 0 when assembled
        const driftScale = 1 - eased * 0.96
        const driftX = Math.sin(time * p.freq + p.phase) * p.amp * driftScale
        const driftY = Math.cos(time * p.freq * 0.85 + p.phase * 1.3) * p.amp * 0.7 * driftScale

        const goalX = p.sx + (p.tx - p.sx) * eased + driftX
        const goalY = p.sy + (p.ty - p.sy) * eased + driftY

        // Spring physics toward goal
        const stiffness = 0.095 + eased * 0.085
        const damping = 0.78
        p.vx = (p.vx + (goalX - p.x) * stiffness) * damping
        p.vy = (p.vy + (goalY - p.y) * stiffness) * damping

        // Tactile pointer repulsion
        if (pointer.active && !lite) {
          const dx = p.x - pointer.x
          const dy = p.y - pointer.y
          const distSq = dx * dx + dy * dy
          if (distSq < interactRadiusSq && distSq > 0.01) {
            const dist = Math.sqrt(distSq)
            const force = (1 - dist / interactRadius) * 4.2
            p.vx += (dx / dist) * force
            p.vy += (dy / dist) * force
          }
        }

        p.x += p.vx
        p.y += p.vy

        if (p.tone === 0) inkPaths.push(p)
        else if (p.tone === 1) tealPaths.push(p)
        else bronzePaths.push(p)
      }

      // Dynamic particle radius & opacity: delicate morning mist when dispersed, crisp luminous ivory when assembled
      const sizeBoost = 0.72 + cohesion * 0.42
      const inkAlpha = 0.36 + cohesion * 0.6
      const accentAlpha = 0.58 + cohesion * 0.34

      // Batch draw luminous ivory particles
      ctx.fillStyle = `rgba(245, 240, 232, ${inkAlpha.toFixed(3)})`
      ctx.beginPath()
      for (let i = 0; i < inkPaths.length; i++) {
        const p = inkPaths[i]
        const r = p.size * sizeBoost
        ctx.moveTo(p.x + r, p.y)
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
      }
      ctx.fill()

      // Batch draw fresh dewy-cyan accent particles (blend softly toward luminous ivory at full cohesion)
      const tealR = Math.round(94 + (245 - 94) * cohesion * 0.36)
      const tealG = Math.round(242 + (240 - 242) * cohesion * 0.36)
      const tealB = Math.round(255 + (232 - 255) * cohesion * 0.36)
      ctx.fillStyle = `rgba(${tealR}, ${tealG}, ${tealB}, ${accentAlpha.toFixed(3)})`
      ctx.beginPath()
      for (let i = 0; i < tealPaths.length; i++) {
        const p = tealPaths[i]
        const r = p.size * (sizeBoost * 1.05)
        ctx.moveTo(p.x + r, p.y)
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
      }
      ctx.fill()

      // Batch draw warm morning sunbeam gold particles
      ctx.fillStyle = `rgba(255, 190, 122, ${(0.38 + cohesion * 0.48).toFixed(3)})`
      ctx.beginPath()
      for (let i = 0; i < bronzePaths.length; i++) {
        const p = bronzePaths[i]
        const r = p.size * sizeBoost
        ctx.moveTo(p.x + r, p.y)
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
      }
      ctx.fill()

      if (!reduced) {
        raf = requestAnimationFrame(render)
      }
    }

    const init = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready
      }
      if (disposed) return
      buildParticles()
      const initialCohesion = evaluateScrollCohesion()
      cohesion = initialCohesion
      isFullView = initialCohesion >= 0.85
      setAssembled(isFullView)
      if (reduced) {
        cohesion = 1
        nearViewport = true
        render()
      } else if (nearViewport && !raf) {
        raf = requestAnimationFrame(render)
      }
    }

    init()

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.active = true
    }

    const onPointerLeave = () => {
      pointer.active = false
    }

    canvas.addEventListener("pointermove", onPointerMove, { passive: true })
    canvas.addEventListener("pointerleave", onPointerLeave)

    const ro = new ResizeObserver(() => {
      if (resizeTimer) clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        if (!disposed) {
          buildParticles()
          if (reduced) render()
        }
      }, 120)
    })
    ro.observe(stage)

    const onWindowResize = () => {
      syncStageMetrics()
    }
    window.addEventListener("resize", onWindowResize, { passive: true })

    const io = new IntersectionObserver(
      (entries) => {
        nearViewport = entries[0]?.isIntersecting ?? false
        if (nearViewport) {
          syncStageMetrics()
          if (!raf && !reduced) {
            raf = requestAnimationFrame(render)
          }
        }
      },
      { rootMargin: "180px" },
    )
    io.observe(stage)

    return () => {
      disposed = true
      if (resizeTimer) clearTimeout(resizeTimer)
      if (raf) cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener("resize", onWindowResize)
      canvas.removeEventListener("pointermove", onPointerMove)
      canvas.removeEventListener("pointerleave", onPointerLeave)
    }
  }, [text, sectionRef])

  return (
    <div
      ref={stageRef}
      className="relative mb-16 md:mb-24 w-full h-[210px] sm:h-[260px] md:h-[320px] lg:h-[360px] rounded-2xl md:rounded-3xl border border-[#dcfaff]/14 bg-gradient-to-b from-[#081211]/46 via-[#091110]/34 to-[#080f0e]/50 shadow-[inset_0_1px_0_rgba(224,252,255,0.14),0_20px_48px_rgba(0,0,0,0.26)] overflow-hidden select-none"
    >
      {/* Accessible label */}
      <span className="sr-only">{text}</span>

      {/* Subtle editorial registration glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 50%, rgba(94,242,255,0.075) 0%, transparent 68%)",
        }}
      />

      {/* Minimal top-left & top-right specimen HUD (zero backdrop-filter for smooth scrolling) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-3.5 md:inset-x-6 md:top-5 flex items-center justify-between font-mono text-[9px] md:text-[10px] tracking-[0.2em] uppercase text-[#d8cfc4]/80"
      >
        <span className="flex items-center gap-2">
          <span className="text-[#5ef2ff] font-semibold">SPECIMEN 01</span>
          <span className="hidden sm:inline opacity-40">/</span>
          <span className="hidden sm:inline">
            {locale === "en" ? "PARTICLE FIELD" : "MEDAN PARTIKEL"}
          </span>
        </span>

        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#07100f]/70 px-2.5 py-1 text-[#f5f0e8]/90 transition-colors duration-500">
          <span
            className={`h-1.5 w-1.5 rounded-full transition-all duration-500 ${
              assembled
                ? "bg-[#5ef2ff] shadow-[0_0_8px_rgba(94,242,255,0.75)] scale-110"
                : "bg-[#d8cfc4]/50 scale-90"
            }`}
          />
          <span className="tabular-nums text-[9px] tracking-[0.18em]">
            {assembled
              ? locale === "en"
                ? "COHERED"
                : "MENYATU"
              : locale === "en"
                ? "DISPERSED"
                : "TERSEBAR"}
          </span>
        </span>
      </div>

      {/* Interactive particle canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="relative z-10 block w-full h-full cursor-crosshair"
      />

      {/* Subtle corner registration marks & bottom micro-caption */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 bottom-3 md:inset-x-6 md:bottom-4 flex items-center justify-between font-mono text-[8px] md:text-[9px] tracking-[0.22em] uppercase text-[#d8cfc4]/65"
      >
        <span>01 — 07 · SERIF 2027</span>
        <span className="hidden sm:inline">
          {assembled
            ? locale === "en"
              ? "MOVE CURSOR TO DISTURB"
              : "GERAKKAN KURSOR UNTUK INTERAKSI"
            : locale === "en"
              ? "SCROLL INTO VIEW TO ASSEMBLE"
              : "GULIR PENUH UNTUK MENYATUKAN"}
        </span>
      </div>
    </div>
  )
}
