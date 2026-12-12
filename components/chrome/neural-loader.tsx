"use client"

import { useEffect, useRef, useState } from "react"
import { profile, t, ui } from "@/content/portfolio"
import { useLocale } from "./locale-context"
import { RollText } from "@/components/fx/roll-text"
import { sound } from "@/lib/sound"
import { prefersReducedMotion } from "@/lib/motion"

const SESSION_KEY = "pdh-2027-entered"

export function NeuralLoader() {
  const { locale } = useLocale()
  const [visible, setVisible] = useState(true)
  const [ready, setReady] = useState(false)
  const [pct, setPct] = useState(0)

  const boxRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const irisBlackRef = useRef<HTMLDivElement>(null)
  const irisLightRef = useRef<HTMLDivElement>(null)
  const closingRef = useRef(false)

  // Skip loader on repeat navigation inside the same tab session (e.g. returning from a blog post)
  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") {
        setVisible(false)
        window.dispatchEvent(new Event("pdh:loader-done"))
        return
      }
    } catch {}

    // Lock scroll while loader is up
    document.documentElement.style.overflow = "hidden"
    window.__lenis?.stop()

    return () => {
      document.documentElement.style.overflow = ""
      window.__lenis?.start()
    }
  }, [])

  // Interactive neural particle orb canvas + crisp progress ramp (~1.1s)
  useEffect(() => {
    if (!visible) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reduced = prefersReducedMotion()
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = window.innerWidth
    let h = window.innerHeight
    let cx = w / 2
    let cy = h * 0.44

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      cx = w / 2
      cy = h * 0.44
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener("resize", resize)

    const count = w < 768 ? 46 : 78
    const radius = Math.min(w, h) * 0.17
    const nodes = Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4
      const r = radius * (0.35 + Math.random() * 0.75)
      return {
        x: cx + Math.cos(a) * r,
        y: cy + Math.sin(a) * r,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        angle: a,
        orbit: r,
        speed: (0.002 + Math.random() * 0.004) * (i % 2 === 0 ? 1 : -1),
        size: 1.4 + Math.random() * 2.1,
      }
    })

    const ptr = { x: cx, y: cy, active: false }
    const onPtr = (e: PointerEvent) => {
      ptr.x = e.clientX
      ptr.y = e.clientY
      ptr.active = true
    }
    const onLeave = () => {
      ptr.active = false
    }
    window.addEventListener("pointermove", onPtr, { passive: true })
    window.addEventListener("pointerleave", onLeave)

    let fontsDone = false
    document.fonts?.ready.then(() => {
      fontsDone = true
    })

    const t0 = performance.now()
    let shown = 0
    let raf = 0

    const draw = (now: number) => {
      const elapsed = (now - t0) / 1000
      const target = fontsDone && elapsed > 0.75 ? 100 : Math.min(95, elapsed * 92)
      shown += (target - shown) * 0.14
      if (target === 100 && shown > 99.4) shown = 100
      setPct(Math.floor(shown))
      if (shown >= 100) setReady(true)

      ctx.clearRect(0, 0, w, h)

      // Soft ambient halo behind the orb
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius * 1.45)
      grad.addColorStop(0, "rgba(11, 110, 128, 0.10)")
      grad.addColorStop(0.55, "rgba(255, 138, 61, 0.05)")
      grad.addColorStop(1, "rgba(244, 239, 232, 0)")
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(cx, cy, radius * 1.45, 0, Math.PI * 2)
      ctx.fill()

      // Update nodes
      for (const n of nodes) {
        if (!reduced) {
          n.angle += n.speed
          const tx = cx + Math.cos(n.angle) * n.orbit
          const ty = cy + Math.sin(n.angle) * n.orbit
          n.vx += (tx - n.x) * 0.015
          n.vy += (ty - n.y) * 0.015
          if (ptr.active) {
            const dx = n.x - ptr.x
            const dy = n.y - ptr.y
            const d = Math.hypot(dx, dy)
            if (d < 130 && d > 1) {
              const force = ((130 - d) / 130) * 1.3
              n.vx += (dx / d) * force
              n.vy += (dy / d) * force
            }
          }
          n.vx *= 0.88
          n.vy *= 0.88
          n.x += n.vx
          n.y += n.vy
        }
      }

      // Draw filaments
      const maxDist = Math.min(95, radius * 0.75)
      ctx.lineWidth = 0.75
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x
          const dy = nodes[i].y - nodes[j].y
          const d = Math.hypot(dx, dy)
          if (d < maxDist) {
            const alpha = (1 - d / maxDist) * 0.24
            ctx.strokeStyle = `rgba(20, 16, 13, ${alpha})`
            ctx.beginPath()
            ctx.moveTo(nodes[i].x, nodes[i].y)
            ctx.lineTo(nodes[j].x, nodes[j].y)
            ctx.stroke()
          }
        }
      }

      // Draw nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        ctx.fillStyle = i % 9 === 0 ? "#0b6e80" : i % 13 === 0 ? "#d9651c" : "#14100d"
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.size, 0, Math.PI * 2)
        ctx.fill()
      }

      // Center monogram
      ctx.fillStyle = "#14100d"
      ctx.font = `400 ${Math.round(Math.max(26, radius * 0.28))}px var(--font-instrument-serif), Georgia, serif`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(profile.initials, cx, cy)

      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", resize)
      window.removeEventListener("pointermove", onPtr)
      window.removeEventListener("pointerleave", onLeave)
    }
  }, [visible])

  const enter = (withSound: boolean) => {
    if (closingRef.current) return
    closingRef.current = true
    try {
      sessionStorage.setItem(SESSION_KEY, "1")
    } catch {}

    if (withSound) {
      sound.setOn(true)
      sound.whoosh()
    }

    const box = boxRef.current
    const irisB = irisBlackRef.current
    const irisL = irisLightRef.current

    if (!box || !irisB || !irisL || prefersReducedMotion()) {
      document.documentElement.style.overflow = ""
      window.__lenis?.start()
      window.dispatchEvent(new Event("pdh:loader-done"))
      setVisible(false)
      return
    }

    const cx = window.innerWidth / 2
    const cy = window.innerHeight * 0.44
    const R = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy)) + 4
    const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3)

    const BLACK = 780
    const LIGHT_AT = 120
    const LIGHT = 980
    const LAG = 260
    const OPEN = 1150

    let start = 0
    let unlocked = false

    const step = (now: number) => {
      if (!start) start = now
      const elapsed = now - start
      const rb = R * ease(elapsed / BLACK)
      const rl = R * ease((elapsed - LIGHT_AT) / LIGHT)
      const rr = R * ease((elapsed - LAG) / OPEN)

      irisB.style.clipPath = `circle(${rb}px at ${cx}px ${cy}px)`
      irisL.style.clipPath = `circle(${rl}px at ${cx}px ${cy}px)`

      if (elapsed >= LAG && !unlocked) {
        unlocked = true
        box.style.pointerEvents = "none"
        document.documentElement.style.overflow = ""
        window.scrollTo(0, 0)
        window.__lenis?.start()
        window.dispatchEvent(new Event("pdh:loader-done"))
      }

      if (unlocked) {
        const mask = `radial-gradient(circle at ${cx}px ${cy}px, transparent ${rr}px, #000 ${rr + 1}px)`
        box.style.maskImage = mask
        box.style.webkitMaskImage = mask
      }

      if (elapsed < LAG + OPEN) {
        requestAnimationFrame(step)
      } else {
        setVisible(false)
      }
    }

    requestAnimationFrame(step)
  }

  if (!visible) return null

  return (
    <div
      ref={boxRef}
      id="neural-loader"
      aria-label="Loading"
      className="fixed inset-0 z-[100] bg-[#f4efe8] text-[#14100d] select-none"
    >
      {/* Top-left aligned brand mark */}
      <div className="absolute top-5 left-5 md:top-8 md:left-10 z-10 flex items-center gap-2.5 font-mono text-xs tracking-[0.2em] uppercase">
        <span className="font-semibold">{profile.initials}</span>
        <span className="opacity-40">/</span>
        <span className="opacity-70">2027</span>
      </div>

      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block touch-none" />

      {/* Progress bar */}
      <div
        role="status"
        aria-live="polite"
        className={`absolute left-1/2 top-[71vh] -translate-x-1/2 w-[min(240px,68vw)] transition-opacity duration-500 ${
          ready ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <div className="flex justify-between items-baseline mb-2.5 font-mono text-[11px] tracking-[0.16em] uppercase">
          <span>{t(ui.loading, locale)}</span>
          <span className="tabular-nums">{pct}%</span>
        </div>
        <div className="relative h-[2px] bg-[#14100d]/15 overflow-hidden rounded-full">
          <div
            className="absolute inset-0 bg-[#14100d] origin-left transition-transform duration-150"
            style={{ transform: `scaleX(${pct / 100})` }}
          />
        </div>
      </div>

      {/* Sound choice buttons */}
      <div
        className={`absolute left-1/2 top-[68vh] -translate-x-1/2 z-10 flex flex-col items-center gap-3 transition-all duration-500 ${
          ready ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={() => enter(true)}
          className="roll-trigger h-11 px-7 rounded-full bg-[#14100d] text-[#f4efe8] font-mono text-[11px] tracking-[0.16em] uppercase cursor-pointer active:scale-[0.97] transition-transform"
          aria-label={t(ui.enterSound, locale)}
        >
          <RollText text={t(ui.enterSound, locale)} />
        </button>
        <button
          type="button"
          onClick={() => enter(false)}
          className="roll-trigger h-9 px-3 text-[#14100d]/70 hover:text-[#14100d] text-xs tracking-wide cursor-pointer transition-colors"
          aria-label={t(ui.enterSilent, locale)}
        >
          <RollText text={t(ui.enterSilent, locale)} />
        </button>
      </div>

      {/* Three-ring concentric iris reveal layers */}
      <div
        ref={irisBlackRef}
        className="absolute inset-0 z-20 bg-[#0b0706] pointer-events-none"
        style={{ clipPath: "circle(0px at 50% 44%)" }}
      />
      <div
        ref={irisLightRef}
        className="absolute inset-0 z-30 bg-[#f4efe8] pointer-events-none"
        style={{ clipPath: "circle(0px at 50% 44%)" }}
      />
    </div>
  )
}
