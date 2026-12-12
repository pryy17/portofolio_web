"use client"

import { useEffect, useRef } from "react"
import { isLite } from "@/lib/motion"

/** Deterministic fast PRNG so dew placement feels organic yet balanced across renders. */
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Samples normalized (0..1) coordinates naturally biased toward the cool outer
 * window perimeter & upper glass corners where morning condensation forms,
 * leaving the central editorial reading area airy and clear.
 */
function sampleDewPoint(rand: () => number, edgeBias = 0.72): { nx: number; ny: number; coolness: number } {
  let nx = rand()
  let ny = rand()

  if (rand() < edgeBias) {
    const zone = rand()
    if (zone < 0.34) {
      // Upper cool glass transom & corners
      nx = rand()
      ny = Math.pow(rand(), 2.3) * 0.34
    } else if (zone < 0.62) {
      // Left cool window edge
      nx = Math.pow(rand(), 2.2) * 0.24
      ny = rand()
    } else if (zone < 0.9) {
      // Right cool window edge
      nx = 1 - Math.pow(rand(), 2.2) * 0.24
      ny = rand()
    } else {
      // Bottom glass sill edge
      nx = rand()
      ny = 1 - Math.pow(rand(), 2.4) * 0.2
    }
  }

  const dx = Math.min(nx, 1 - nx) * 2 // 0 at side edges, 1 at center
  const dy = Math.min(ny, 1 - ny) * 2 // 0 at top/bottom, 1 at center
  const edgeProximity = 1 - Math.min(1, Math.sqrt(dx * dx * 0.65 + dy * dy * 0.65))
  const coolness = 0.45 + edgeProximity * 0.55

  return { nx, ny, coolness }
}

/** Draw a single crystal-clear, thin refractive morning water droplet onto the static glass bitmap. */
function drawRefractiveDroplet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  elongation: number,
  alphaScale: number,
) {
  const rx = r
  const ry = r * elongation

  // 1. Soft contact shadow just below bottom-right of the water bead
  ctx.fillStyle = `rgba(3, 12, 11, ${(0.18 * alphaScale).toFixed(3)})`
  ctx.beginPath()
  ctx.ellipse(x + rx * 0.2, y + ry * 0.34, rx * 0.92, ry * 0.86, 0, 0, Math.PI * 2)
  ctx.fill()

  // 2. Convex water-lens interior refraction (transparent center + cool mint-cyan bottom-right caustic)
  const lens = ctx.createRadialGradient(
    x + rx * 0.28,
    y + ry * 0.32,
    rx * 0.06,
    x,
    y,
    Math.max(rx, ry),
  )
  lens.addColorStop(0, `rgba(192, 252, 248, ${(0.24 * alphaScale).toFixed(3)})`)
  lens.addColorStop(0.45, `rgba(175, 242, 238, ${(0.05 * alphaScale).toFixed(3)})`)
  lens.addColorStop(0.82, `rgba(8, 24, 22, ${(0.11 * alphaScale).toFixed(3)})`)
  lens.addColorStop(1, `rgba(215, 252, 252, ${(0.17 * alphaScale).toFixed(3)})`)

  ctx.fillStyle = lens
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()

  // 3. Whisper-thin meniscus rim catchlight
  ctx.strokeStyle = `rgba(224, 252, 255, ${(0.15 * alphaScale).toFixed(3)})`
  ctx.lineWidth = 0.55
  ctx.stroke()

  // 4. Crisp pinpoint morning-sky specular highlight at upper-left
  ctx.fillStyle = `rgba(255, 255, 255, ${(0.74 * alphaScale).toFixed(3)})`
  ctx.beginPath()
  ctx.ellipse(
    x - rx * 0.32,
    y - ry * 0.34,
    Math.max(0.45, rx * 0.24),
    Math.max(0.4, ry * 0.19),
    -0.45,
    0,
    Math.PI * 2,
  )
  ctx.fill()

  // 5. Tiny secondary internal bounce glint near bottom-right rim
  if (r >= 2.3) {
    ctx.fillStyle = `rgba(195, 252, 255, ${(0.26 * alphaScale).toFixed(3)})`
    ctx.beginPath()
    ctx.arc(x + rx * 0.28, y + ry * 0.38, Math.max(0.38, rx * 0.13), 0, Math.PI * 2)
    ctx.fill()
  }
}

/**
 * Ultra-lightweight architectural window glass with subtle, fresh morning condensation & dew.
 *
 * Performance architecture (0.00ms per scroll frame):
 * - Zero `backdrop-filter`, zero SVG `<filter>`, zero `mix-blend-mode`.
 * - Zero `requestAnimationFrame` loop and zero `scroll` listeners.
 * - Pre-bakes micro-condensation & refractive water droplets ONCE onto a static GPU bitmap
 *   at capped DPR (<= 1.5), ignoring mobile URL-bar height jitter.
 */
export function DewyWindowGlass() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let lastW = 0
    let lastH = 0
    let resizeTimer: ReturnType<typeof setTimeout> | null = null
    let paintRaf = 0
    let disposed = false

    const paintStaticDew = () => {
      paintRaf = 0
      if (disposed) return

      const rect = wrap.getBoundingClientRect()
      const w = Math.max(1, Math.floor(rect.width))
      const h = Math.max(1, Math.floor(rect.height))

      // Ignore minor mobile browser URL-bar height jitter so scrolling never triggers a redraw
      if (Math.abs(w - lastW) < 3 && Math.abs(h - lastH) < 140) return
      lastW = w
      lastH = h

      const lite = isLite() || w < 768
      const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.5)

      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const rand = mulberry32(202703)

      // 1. Soft morning breath-vapor patches around cool glass corners (baked once into bitmap)
      const vaporPatches = [
        { cx: 0.06, cy: 0.07, rx: 0.34, alpha: 0.065 },
        { cx: 0.94, cy: 0.09, rx: 0.3, alpha: 0.055 },
        { cx: 0.05, cy: 0.52, rx: 0.22, alpha: 0.038 },
        { cx: 0.95, cy: 0.58, rx: 0.22, alpha: 0.038 },
        { cx: 0.08, cy: 0.92, rx: 0.28, alpha: 0.048 },
        { cx: 0.92, cy: 0.91, rx: 0.28, alpha: 0.045 },
      ]
      const span = Math.max(w, h)
      for (let i = 0; i < vaporPatches.length; i++) {
        const p = vaporPatches[i]
        const px = p.cx * w
        const py = p.cy * h
        const pr = p.rx * span
        const g = ctx.createRadialGradient(px, py, pr * 0.04, px, py, pr)
        g.addColorStop(0, `rgba(212, 248, 246, ${p.alpha})`)
        g.addColorStop(0.55, `rgba(195, 240, 238, ${(p.alpha * 0.38).toFixed(4)})`)
        g.addColorStop(1, "rgba(195, 240, 238, 0)")
        ctx.fillStyle = g
        ctx.fillRect(Math.max(0, px - pr), Math.max(0, py - pr), pr * 2, pr * 2)
      }

      // 2. Microscopic breath-condensation mist beads (batched into 2 fill calls for <1ms draw)
      const mistCount = lite ? 420 : 920
      ctx.fillStyle = "rgba(216, 248, 246, 0.105)"
      ctx.beginPath()
      for (let i = 0; i < mistCount; i++) {
        const { nx, ny } = sampleDewPoint(rand, 0.82)
        const x = nx * w
        const y = ny * h
        const r = 0.42 + rand() * 0.58
        ctx.moveTo(x + r, y)
        ctx.arc(x, y, r, 0, Math.PI * 2)
      }
      ctx.fill()

      const glintMistCount = lite ? 160 : 340
      ctx.fillStyle = "rgba(244, 254, 255, 0.165)"
      ctx.beginPath()
      for (let i = 0; i < glintMistCount; i++) {
        const { nx, ny } = sampleDewPoint(rand, 0.84)
        const x = nx * w
        const y = ny * h
        const r = 0.38 + rand() * 0.48
        ctx.moveTo(x + r, y)
        ctx.arc(x, y, r, 0, Math.PI * 2)
      }
      ctx.fill()

      // 3. Three whisper-thin fresh dew rivulet trails near the outer glass margins
      const trailSeeds = lite
        ? [
            { nx: 0.045, ny: 0.14, len: 52, r: 2.8 },
            { nx: 0.955, ny: 0.24, len: 64, r: 3.0 },
          ]
        : [
            { nx: 0.038, ny: 0.12, len: 66, r: 3.1 },
            { nx: 0.962, ny: 0.19, len: 78, r: 3.3 },
            { nx: 0.068, ny: 0.64, len: 54, r: 2.7 },
            { nx: 0.935, ny: 0.71, len: 58, r: 2.9 },
          ]

      ctx.lineCap = "round"
      for (let i = 0; i < trailSeeds.length; i++) {
        const tr = trailSeeds[i]
        const startX = tr.nx * w
        const startY = tr.ny * h
        const endX = startX + (rand() - 0.5) * 4.5
        const endY = startY + tr.len
        const ctrlX = (startX + endX) * 0.5 + (rand() - 0.5) * 5

        const tg = ctx.createLinearGradient(startX, startY, endX, endY)
        tg.addColorStop(0, "rgba(218, 252, 250, 0)")
        tg.addColorStop(0.45, "rgba(218, 252, 250, 0.045)")
        tg.addColorStop(1, "rgba(226, 254, 252, 0.11)")

        ctx.strokeStyle = tg
        ctx.lineWidth = tr.r * 0.52
        ctx.beginPath()
        ctx.moveTo(startX, startY)
        ctx.quadraticCurveTo(ctrlX, (startY + endY) * 0.5, endX, endY)
        ctx.stroke()

        // Resting fresh water bead at the tip of the subtle trail
        drawRefractiveDroplet(ctx, endX, endY + tr.r * 0.35, tr.r, 1.16, 0.92)
      }

      // 4. Delicate small glistening dew beads
      const smallDropCount = lite ? 52 : 108
      for (let i = 0; i < smallDropCount; i++) {
        const { nx, ny, coolness } = sampleDewPoint(rand, 0.74)
        const x = nx * w
        const y = ny * h
        const r = 1.05 + rand() * 1.1
        drawRefractiveDroplet(ctx, x, y, r, 1.02 + rand() * 0.08, 0.58 * coolness + 0.24)
      }

      // 5. Sparse hero crystal-clear fresh dewdrops ("embun segar tipis", never crowded)
      const heroDropCount = lite ? 16 : 32
      for (let i = 0; i < heroDropCount; i++) {
        const { nx, ny, coolness } = sampleDewPoint(rand, 0.78)
        const x = nx * w
        const y = ny * h
        const r = 2.25 + rand() * 1.85
        drawRefractiveDroplet(ctx, x, y, r, 1.05 + rand() * 0.12, 0.65 * coolness + 0.25)
      }
    }

    paintRaf = requestAnimationFrame(paintStaticDew)

    const ro = new ResizeObserver(() => {
      if (resizeTimer) clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        if (!disposed && !paintRaf) {
          paintRaf = requestAnimationFrame(paintStaticDew)
        }
      }, 180)
    })
    ro.observe(wrap)

    return () => {
      disposed = true
      if (paintRaf) cancelAnimationFrame(paintRaf)
      if (resizeTimer) clearTimeout(resizeTimer)
      ro.disconnect()
    }
  }, [])

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      style={{ contain: "strict" }}
    >
      {/* 1. Cool morning window glass veil + smooth top/bottom section transitions (pure static CSS) */}
      <div
        className="absolute inset-0"
        style={{
          background: [
            // Smooth top & bottom continuity with Section 2 (#foreword) and Section 4 (#motion)
            "linear-gradient(180deg, rgba(11,7,6,0.22) 0%, rgba(9,17,16,0.22) 14%, rgba(9,18,17,0.25) 84%, rgba(11,7,6,0.68) 100%)",
            // Cool morning condensation glow at upper glass corners
            "radial-gradient(ellipse 50% 34% at 4% 6%, rgba(206,246,244,0.085) 0%, rgba(182,232,230,0.025) 52%, transparent 80%)",
            "radial-gradient(ellipse 46% 32% at 96% 8%, rgba(206,246,244,0.075) 0%, rgba(182,232,230,0.022) 50%, transparent 78%)",
            // Diagonal planar glass sky-reflection bands ("efek kaca jendela tipis")
            "linear-gradient(118deg, rgba(224,250,255,0.048) 0%, rgba(224,250,255,0.012) 15%, transparent 29%, transparent 46%, rgba(235,252,255,0.036) 52%, rgba(215,248,255,0.012) 57%, transparent 66%, transparent 84%, rgba(210,246,255,0.03) 91%, transparent 100%)",
          ].join(", "),
        }}
      />

      {/* 2. Pre-baked static morning dew & refractive micro-droplets bitmap (0ms scroll cost) */}
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />

      {/* 3. Subtle architectural window pane bevels & frameless butt-glazed glass joinery */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-white/[0.04] via-[#d8f9ff]/22 to-white/[0.04]" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-white/[0.03] via-[#d8f9ff]/12 to-white/[0.03]" />

      {/* Subtle inset observatory window glass rebate & vertical mullion hairlines */}
      <div className="absolute inset-3 sm:inset-5 md:inset-7 border border-[#dcfaff]/[0.07] shadow-[inset_0_1px_0_rgba(225,252,255,0.07)]">
        <div className="hidden lg:block absolute inset-y-0 left-[4.5%] w-px bg-gradient-to-b from-[#dcfaff]/[0.07] via-[#dcfaff]/[0.03] to-[#dcfaff]/[0.06]" />
        <div className="hidden lg:block absolute inset-y-0 right-[4.5%] w-px bg-gradient-to-b from-[#dcfaff]/[0.07] via-[#dcfaff]/[0.03] to-[#dcfaff]/[0.06]" />
      </div>
    </div>
  )
}
