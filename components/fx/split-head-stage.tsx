"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { Pause, Play, Sparkles } from "lucide-react"
import { gsap, isLite, prefersReducedMotion } from "@/lib/motion"
import { sound } from "@/lib/sound"

interface SplitHeadStageProps {
  locale: "en" | "id"
}

type FocusZone = "idle" | "craft" | "bridge" | "machine"

interface RiftMote {
  /** Normalized 0..1 */
  x: number
  y: number
  vx: number
  vy: number
  r: number
  alpha: number
  phase: number
  side: "craft" | "bridge" | "machine"
}

interface SynapseBridge {
  /** Normalized endpoints across the central rift */
  y0: number
  y1: number
  ctrlY: number
  t: number
  speed: number
  phase: number
  direction: 1 | -1
}

interface ClickRipple {
  x: number
  y: number
  r: number
  maxR: number
  alpha: number
  tone: "craft" | "bridge" | "machine"
}

/**
 * Cinema-grade living animation for /images/split-head.jpg ("An interface that speaks only when it matters").
 *
 * Separates the sculpted sandstone half (Human Craft), the glowing staircase & lone climber (The Bridge),
 * the iridescent liquid-chrome half (Machine Speed), and the 3 floating holographic UI panels into real
 * independent 3D parallax layers, enhanced by a 60fps HiDPI atmospheric canvas (volumetric amber rift beam,
 * Leonardo drafting geometry, cross-rift transmuting energy arcs, live holographic UI telemetry, chrome sheen,
 * and interactive click shockwaves).
 */
export function SplitHeadStage({ locale }: SplitHeadStageProps) {
  const outerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const leftHalfRef = useRef<HTMLDivElement>(null)
  const rightHalfRef = useRef<HTMLDivElement>(null)
  const bridgeRef = useRef<HTMLDivElement>(null)
  const holoUiRef = useRef<HTMLDivElement>(null)
  const chromeSheenRef = useRef<HTMLDivElement>(null)
  const riftGlowRef = useRef<HTMLDivElement>(null)

  const [paused, setPaused] = useState(false)
  const [zone, setZone] = useState<FocusZone>("idle")

  const pausedRef = useRef(false)
  const zoneRef = useRef<FocusZone>("idle")
  const scrollRevealRef = useRef({ spread: 1 })
  const ripplesRef = useRef<ClickRipple[]>([])

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  // Scroll-driven sculptural entrance: halves gently converge from a wider poetic split into place
  useEffect(() => {
    if (prefersReducedMotion()) {
      scrollRevealRef.current.spread = 0
      return
    }
    const outer = outerRef.current
    if (!outer) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        outer,
        { scale: 0.945, borderRadius: "40px" },
        {
          scale: 1,
          borderRadius: "24px",
          ease: "none",
          scrollTrigger: {
            trigger: outer,
            start: "top 88%",
            end: "top 24%",
            scrub: true,
          },
        },
      )

      gsap.fromTo(
        scrollRevealRef.current,
        { spread: 1 },
        {
          spread: 0,
          ease: "none",
          scrollTrigger: {
            trigger: outer,
            start: "top 92%",
            end: "top 32%",
            scrub: true,
          },
        },
      )
    }, outer)

    return () => ctx.revert()
  }, [])

  // Main 60fps interactive cinema engine (auto-pauses cleanly when off-screen)
  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const lite = isLite()
    const reduced = prefersReducedMotion()

    let w = 1
    let h = 1
    let dpr = 1
    let visible = false
    let raf = 0
    let time = 0
    let lastNow = performance.now()

    const pointer = {
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      inside: false,
      hoverStrength: 0,
      craftFocus: 0,
      bridgeFocus: 0,
      machineFocus: 0,
    }

    // Deterministic atmospheric dust & micro-data particles across both hemispheres
    const moteCount = lite ? 24 : 52
    const motes: RiftMote[] = Array.from({ length: moteCount }, (_, i) => {
      const mod = i % 3
      const side: RiftMote["side"] = mod === 0 ? "craft" : mod === 1 ? "bridge" : "machine"
      const x =
        side === "craft"
          ? 0.14 + ((i * 37) % 100) * 0.0032
          : side === "bridge"
            ? 0.455 + ((i * 29) % 100) * 0.0009
            : 0.54 + ((i * 43) % 100) * 0.0034
      const y = 0.08 + ((i * 53) % 100) * 0.0086
      return {
        x,
        y,
        vx: side === "craft" ? -0.00012 : side === "machine" ? 0.00018 : (i % 2 === 0 ? 1 : -1) * 0.00006,
        vy: -0.00028 - ((i * 19) % 10) * 0.000045,
        r: side === "machine" ? 0.9 + (i % 3) * 0.55 : 1.0 + (i % 4) * 0.6,
        alpha: 0.24 + ((i * 17) % 10) * 0.055,
        phase: i * 0.87,
        side,
      }
    })

    // Cross-rift energy filaments carrying human craft (amber) across the bridge into machine speed (cyan)
    const bridgeCount = lite ? 4 : 7
    const bridges: SynapseBridge[] = Array.from({ length: bridgeCount }, (_, i) => {
      const yBase = 0.2 + (i / (bridgeCount - 1)) * 0.56
      return {
        y0: yBase + ((i % 2 === 0 ? -1 : 1) * 0.025),
        y1: yBase + ((i % 2 === 0 ? 1 : -1) * 0.02),
        ctrlY: yBase - 0.045 + (i % 3) * 0.03,
        t: (i / bridgeCount) % 1,
        speed: 0.14 + (i % 4) * 0.035,
        phase: i * 1.15,
        direction: i % 3 === 2 ? -1 : 1,
      }
    })

    const resize = () => {
      const rect = stage.getBoundingClientRect()
      w = Math.max(1, Math.floor(rect.width))
      h = Math.max(1, Math.floor(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 2)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(stage)

    const updateZone = (nx: number, inside: boolean) => {
      const next: FocusZone = !inside
        ? "idle"
        : nx < -0.14
          ? "craft"
          : nx > 0.14
            ? "machine"
            : "bridge"
      if (next !== zoneRef.current) {
        zoneRef.current = next
        setZone(next)
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2
      pointer.tx = Math.max(-1, Math.min(1, nx))
      pointer.ty = Math.max(-1, Math.min(1, ny))
      pointer.inside = true
      updateZone(pointer.tx, true)
    }

    const onPointerLeave = () => {
      pointer.tx = 0
      pointer.ty = 0
      pointer.inside = false
      updateZone(0, false)
    }

    const onClick = (e: MouseEvent) => {
      // Ignore clicks on buttons inside the HUD
      if ((e.target as HTMLElement | null)?.closest("button")) return
      const rect = stage.getBoundingClientRect()
      const rx = e.clientX - rect.left
      const ry = e.clientY - rect.top
      const nx = (rx / Math.max(1, rect.width) - 0.5) * 2
      const tone: ClickRipple["tone"] = nx < -0.14 ? "craft" : nx > 0.14 ? "machine" : "bridge"
      ripplesRef.current.push({
        x: rx,
        y: ry,
        r: 8,
        maxR: Math.max(w, h) * 0.34,
        alpha: 0.72,
        tone,
      })
      sound.tick()
    }

    stage.addEventListener("pointermove", onPointerMove, { passive: true })
    stage.addEventListener("pointerleave", onPointerLeave)
    stage.addEventListener("click", onClick)

    const render = (now: number) => {
      if (!visible) {
        raf = 0
        return
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000))
      lastNow = now

      const active = !reduced && !pausedRef.current
      if (active) {
        time += dt
      }

      // Smooth damped pointer & hemisphere focus blending
      const ease = 1 - Math.exp(-5.2 * dt)
      pointer.x += (pointer.tx - pointer.x) * ease
      pointer.y += (pointer.ty - pointer.y) * ease
      pointer.hoverStrength += ((pointer.inside ? 1 : 0) - pointer.hoverStrength) * ease

      const wantCraft = zoneRef.current === "craft" ? 1 : 0
      const wantBridge = zoneRef.current === "bridge" ? 1 : 0
      const wantMachine = zoneRef.current === "machine" ? 1 : 0
      pointer.craftFocus += (wantCraft - pointer.craftFocus) * ease
      pointer.bridgeFocus += (wantBridge - pointer.bridgeFocus) * ease
      pointer.machineFocus += (wantMachine - pointer.machineFocus) * ease

      // --- 1. Sculptural 3D Layer Choreography ---
      const scrollSpread = reduced ? 0 : scrollRevealRef.current.spread
      const breathRift = active ? Math.sin(time * 0.62) * 2.8 : 0
      const hoverRift = pointer.bridgeFocus * 5.0
      // Subtle tectonic parting: widens during scroll reveal & when inspecting the bridge
      const halfSpreadPx = scrollSpread * Math.min(18, w * 0.016) + breathRift + hoverRift

      const leftFloatY = active ? Math.sin(time * 0.78) * 3.4 : 0
      const rightFloatY = active ? Math.sin(time * 0.78 + 1.85) * 4.0 : 0
      const bridgeFloatY = active ? Math.sin(time * 0.86 + 0.92) * 2.2 : 0

      const tiltY = pointer.x * 2.4
      const tiltX = -pointer.y * 1.6
      const px = pointer.x * 6
      const py = pointer.y * 4.2

      if (leftHalfRef.current) {
        const lx = -halfSpreadPx + px * 0.65
        const ly = leftFloatY + py * 0.6
        const lRotY = tiltY * 0.85 + (active ? Math.sin(time * 0.45) * 0.7 : 0)
        const lScale = 1.028 + pointer.craftFocus * 0.012
        leftHalfRef.current.style.transform = `perspective(1400px) translate3d(${lx.toFixed(2)}px, ${ly.toFixed(2)}px, 0) rotateY(${lRotY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg) scale(${lScale.toFixed(4)})`
      }

      if (rightHalfRef.current) {
        const rx = halfSpreadPx + px * 0.72
        const ry = rightFloatY + py * 0.6
        const rRotY = tiltY * 0.85 - (active ? Math.cos(time * 0.48) * 0.75 : 0)
        const rScale = 1.028 + pointer.machineFocus * 0.012
        rightHalfRef.current.style.transform = `perspective(1400px) translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0) rotateY(${rRotY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg) scale(${rScale.toFixed(4)})`
      }

      if (bridgeRef.current) {
        // Staircase subtly flexes horizontally so both ends stay seamlessly tucked behind the stone & chrome walls
        const riftBasePx = Math.max(48, w * 0.078)
        const bridgeStretch = Math.max(0.96, 1 + (halfSpreadPx * 2) / riftBasePx)
        const bx = px * 0.56
        const by = bridgeFloatY + py * 0.52
        const bScale = 1.028 + pointer.bridgeFocus * 0.014
        bridgeRef.current.style.transform = `perspective(1400px) translate3d(${bx.toFixed(2)}px, ${by.toFixed(2)}px, 0) rotateY(${(tiltY * 0.6).toFixed(2)}deg) rotateX(${(tiltX * 0.6).toFixed(2)}deg) scale(${(bScale * bridgeStretch).toFixed(4)}, ${bScale.toFixed(4)})`
      }

      if (holoUiRef.current) {
        // Floating 3D holographic UI cards sit slightly forward in Z-space with deeper parallax & gentle buoyancy
        const hx = halfSpreadPx + px * 1.55 + (active ? Math.sin(time * 1.15) * 2.2 : 0)
        const hy = rightFloatY * 1.15 + py * 1.3 + (active ? Math.cos(time * 0.95) * 2.8 : 0)
        const hScale = 1.035 + pointer.machineFocus * 0.018
        const hOpacity = 0.42 + pointer.machineFocus * 0.34 + (active ? Math.sin(time * 2.2) * 0.08 : 0)
        holoUiRef.current.style.transform = `perspective(1400px) translate3d(${hx.toFixed(2)}px, ${hy.toFixed(2)}px, 0) rotateY(${(tiltY * 1.15).toFixed(2)}deg) rotateX(${(tiltX * 1.05).toFixed(2)}deg) scale(${hScale.toFixed(4)})`
        holoUiRef.current.style.opacity = hOpacity.toFixed(3)
      }

      if (chromeSheenRef.current) {
        // Slow liquid-mercury keylight sweep across the right chrome sculpture
        const sweepPos = ((time * 0.13) % 1.8) - 0.4
        const sheenX = (sweepPos * 100 + pointer.x * 16).toFixed(1)
        const sheenOpacity = (0.14 + pointer.machineFocus * 0.14 + Math.max(0, Math.sin(time * 0.9)) * 0.06).toFixed(3)
        chromeSheenRef.current.style.transform = `translate3d(${sheenX}%, 0, 0) skewX(-18deg)`
        chromeSheenRef.current.style.opacity = sheenOpacity
      }

      if (riftGlowRef.current) {
        const glowIntensity = 0.72 + Math.sin(time * 1.1) * 0.16 + pointer.bridgeFocus * 0.32
        riftGlowRef.current.style.opacity = Math.min(1, glowIntensity).toFixed(3)
      }

      // --- 2. 60fps HiDPI Atmospheric & Holographic Canvas ---
      ctx.clearRect(0, 0, w, h)

      const cx = w * 0.5 + px * 0.42
      const leftInnerX = w * 0.464 - halfSpreadPx + px * 0.65
      const rightInnerX = w * 0.536 + halfSpreadPx + px * 0.72

      // A. Volumetric warm amber rift beam rising behind the staircase & lone climber
      const beamPulse = 0.76 + Math.sin(time * 1.05) * 0.2 + pointer.bridgeFocus * 0.28
      const beamGrad = ctx.createRadialGradient(
        cx,
        h * 0.44,
        w * 0.008,
        cx,
        h * 0.44,
        w * 0.22,
      )
      beamGrad.addColorStop(0, `rgba(255, 190, 108, ${(0.26 * beamPulse).toFixed(3)})`)
      beamGrad.addColorStop(0.32, `rgba(255, 138, 61, ${(0.12 * beamPulse).toFixed(3)})`)
      beamGrad.addColorStop(0.7, `rgba(94, 242, 255, ${(0.035 * beamPulse).toFixed(3)})`)
      beamGrad.addColorStop(1, "rgba(0, 0, 0, 0)")
      ctx.fillStyle = beamGrad
      ctx.beginPath()
      ctx.ellipse(cx, h * 0.44, w * 0.12, h * 0.42, 0, 0, Math.PI * 2)
      ctx.fill()

      // Soft warm halo gently breathing right behind the tiny climber silhouette (x=50%, y=56%)
      const climberX = cx
      const climberY = h * 0.56 + bridgeFloatY + py * 0.45
      const climberHaloR = Math.min(w, h) * (0.068 + Math.sin(time * 1.7) * 0.009)
      const climberHalo = ctx.createRadialGradient(climberX, climberY, 1, climberX, climberY, climberHaloR)
      climberHalo.addColorStop(0, `rgba(255, 224, 168, ${(0.28 * beamPulse).toFixed(3)})`)
      climberHalo.addColorStop(0.5, `rgba(255, 148, 72, ${(0.1 * beamPulse).toFixed(3)})`)
      climberHalo.addColorStop(1, "rgba(0, 0, 0, 0)")
      ctx.fillStyle = climberHalo
      ctx.beginPath()
      ctx.arc(climberX, climberY, climberHaloR, 0, Math.PI * 2)
      ctx.fill()

      // B. Left Hemisphere: Living Leonardo Architectural Drafting Geometry (Human Craft)
      const craftAlpha = 0.11 + pointer.craftFocus * 0.24 + Math.sin(time * 0.85) * 0.03
      const stoneCx = w * 0.365 - halfSpreadPx + px * 0.65
      const stoneCy = h * 0.43 + leftFloatY + py * 0.6
      const draftR = Math.min(w, h) * 0.255

      ctx.save()
      ctx.strokeStyle = `rgba(255, 214, 162, ${craftAlpha.toFixed(3)})`
      ctx.lineWidth = 0.9

      // Slowly breathing compass arc around the sculpted eye & brow
      const arcRot = active ? time * 0.08 : 0
      ctx.beginPath()
      ctx.arc(stoneCx, stoneCy, draftR * 0.62, -Math.PI * 0.72 + arcRot, -Math.PI * 0.15 + arcRot)
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(stoneCx, stoneCy, draftR * 0.88, Math.PI * 0.58 - arcRot * 0.7, Math.PI * 1.08 - arcRot * 0.7)
      ctx.stroke()

      // Fine golden-ratio architectural construction ticks
      ctx.strokeStyle = `rgba(255, 198, 130, ${(craftAlpha * 0.85).toFixed(3)})`
      const crossPoints = [
        [stoneCx - draftR * 0.32, stoneCy - draftR * 0.28],
        [stoneCx + draftR * 0.18, stoneCy + draftR * 0.48],
        [stoneCx - draftR * 0.16, stoneCy + draftR * 0.18],
      ]
      for (let i = 0; i < crossPoints.length; i++) {
        const [gx, gy] = crossPoints[i]
        const s = 4.5 + Math.sin(time * 1.5 + i * 1.7) * 1.2
        ctx.beginPath()
        ctx.moveTo(gx - s, gy)
        ctx.lineTo(gx + s, gy)
        ctx.moveTo(gx, gy - s)
        ctx.lineTo(gx, gy + s)
        ctx.stroke()
      }

      // Soft warm amber rim kiss along the stone's vertical slice
      const stoneRimGrad = ctx.createLinearGradient(leftInnerX - 18, h * 0.08, leftInnerX + 6, h * 0.92)
      stoneRimGrad.addColorStop(0, "rgba(255, 198, 128, 0)")
      stoneRimGrad.addColorStop(0.35, `rgba(255, 198, 128, ${(0.22 + pointer.craftFocus * 0.22).toFixed(3)})`)
      stoneRimGrad.addColorStop(0.65, `rgba(255, 138, 61, ${(0.26 + pointer.bridgeFocus * 0.2).toFixed(3)})`)
      stoneRimGrad.addColorStop(1, "rgba(255, 138, 61, 0)")
      ctx.strokeStyle = stoneRimGrad
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.moveTo(leftInnerX, h * 0.09)
      ctx.lineTo(leftInnerX, h * 0.91)
      ctx.stroke()
      ctx.restore()

      // C. Right Hemisphere: Live Holographic UI Telemetry & Chrome Rim Glow (Machine Speed)
      const machineAlpha = 0.16 + pointer.machineFocus * 0.32
      const rightOffX = halfSpreadPx + px * 1.55
      const rightOffY = rightFloatY * 1.15 + py * 1.3

      ctx.save()
      // Cool cyan energy rim along the chrome's inner vertical slice
      const chromeRimGrad = ctx.createLinearGradient(rightInnerX, h * 0.08, rightInnerX, h * 0.92)
      chromeRimGrad.addColorStop(0, "rgba(94, 242, 255, 0)")
      chromeRimGrad.addColorStop(0.25, `rgba(94, 242, 255, ${(0.28 + pointer.machineFocus * 0.24).toFixed(3)})`)
      chromeRimGrad.addColorStop(0.65, `rgba(180, 250, 255, ${(0.22 + pointer.bridgeFocus * 0.2).toFixed(3)})`)
      chromeRimGrad.addColorStop(1, "rgba(94, 242, 255, 0)")
      ctx.strokeStyle = chromeRimGrad
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.moveTo(rightInnerX, h * 0.09)
      ctx.lineTo(rightInnerX, h * 0.91)
      ctx.stroke()

      // Live holographic scan beam sweeping down the 3 floating cyan UI panels
      const panels = [
        { x: 0.605, y: 0.135, pw: 0.145, ph: 0.18, tilt: 0.14 },
        { x: 0.635, y: 0.48, pw: 0.138, ph: 0.15, tilt: 0.03 },
        { x: 0.648, y: 0.665, pw: 0.105, ph: 0.145, tilt: -0.05 },
      ]

      for (let i = 0; i < panels.length; i++) {
        const p = panels[i]
        const px0 = w * p.x + rightOffX
        const py0 = h * p.y + rightOffY
        const pw = w * p.pw
        const ph = h * p.ph
        const scanT = ((time * (0.28 + i * 0.07) + i * 0.37) % 1.35) - 0.15

        if (scanT >= 0 && scanT <= 1) {
          const sy = py0 + scanT * ph
          const scanGrad = ctx.createLinearGradient(px0, sy, px0 + pw, sy + pw * p.tilt)
          scanGrad.addColorStop(0, "rgba(94, 242, 255, 0)")
          scanGrad.addColorStop(0.25, `rgba(94, 242, 255, ${(0.42 * machineAlpha * 2.2).toFixed(3)})`)
          scanGrad.addColorStop(0.75, `rgba(210, 253, 255, ${(0.55 * machineAlpha * 2.2).toFixed(3)})`)
          scanGrad.addColorStop(1, "rgba(94, 242, 255, 0)")
          ctx.strokeStyle = scanGrad
          ctx.lineWidth = 1.4
          ctx.beginPath()
          ctx.moveTo(px0, sy)
          ctx.lineTo(px0 + pw, sy + pw * p.tilt)
          ctx.stroke()
        }

        // Subtle living corner beacon pulse on each holographic panel
        const nodePulse = 0.45 + Math.sin(time * 2.6 + i * 2.1) * 0.45
        const nx = px0 + pw * (i === 0 ? 0.92 : 0.88)
        const ny = py0 + ph * 0.14 + pw * p.tilt * 0.8
        const ng = ctx.createRadialGradient(nx, ny, 0.5, nx, ny, 7.5)
        ng.addColorStop(0, `rgba(225, 255, 255, ${(0.85 * nodePulse * (0.5 + pointer.machineFocus * 0.6)).toFixed(3)})`)
        ng.addColorStop(0.45, `rgba(94, 242, 255, ${(0.35 * nodePulse).toFixed(3)})`)
        ng.addColorStop(1, "rgba(94, 242, 255, 0)")
        ctx.fillStyle = ng
        ctx.beginPath()
        ctx.arc(nx, ny, 7.5, 0, Math.PI * 2)
        ctx.fill()
      }

      // Live glowing pulse travelling along the mini chart curve inside the bottom-right UI card
      const chartT = (time * 0.42) % 1
      const cX0 = w * 0.658 + rightOffX
      const cX1 = w * 0.736 + rightOffX
      const cYBase = h * 0.782 + rightOffY
      const cpx = cX0 + (cX1 - cX0) * chartT
      const cpy = cYBase - Math.sin(chartT * Math.PI) * h * 0.022 - chartT * h * 0.012
      const chartGlow = ctx.createRadialGradient(cpx, cpy, 0.5, cpx, cpy, 10)
      chartGlow.addColorStop(0, `rgba(225, 255, 255, ${(0.85 + pointer.machineFocus * 0.15).toFixed(3)})`)
      chartGlow.addColorStop(0.4, "rgba(94, 242, 255, 0.45)")
      chartGlow.addColorStop(1, "rgba(94, 242, 255, 0)")
      ctx.fillStyle = chartGlow
      ctx.beginPath()
      ctx.arc(cpx, cpy, 10, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      // D. Cross-Rift Synaptic Energy Arcs (Amber Craft -> Pearl Bridge -> Cyan Speed)
      for (let i = 0; i < bridges.length; i++) {
        const b = bridges[i]
        if (active) {
          b.t += b.speed * dt * (1 + pointer.bridgeFocus * 0.55)
          if (b.t >= 1) b.t -= 1
        }

        const x0 = leftInnerX - w * 0.015
        const y0 = h * b.y0 + leftFloatY + py * 0.6
        const x2 = rightInnerX + w * 0.015
        const y2 = h * b.y1 + rightFloatY + py * 0.6
        const ctrlX = (x0 + x2) * 0.5
        const ctrlY = h * b.ctrlY + Math.sin(time * 0.9 + b.phase) * h * 0.018

        // Ultra-delicate filament gradient from warm amber to electric cyan
        const arcGrad = ctx.createLinearGradient(x0, y0, x2, y2)
        const lineAlpha = 0.08 + pointer.bridgeFocus * 0.14
        arcGrad.addColorStop(0, `rgba(255, 168, 92, ${lineAlpha.toFixed(3)})`)
        arcGrad.addColorStop(0.5, `rgba(255, 236, 204, ${(lineAlpha * 1.45).toFixed(3)})`)
        arcGrad.addColorStop(1, `rgba(94, 242, 255, ${lineAlpha.toFixed(3)})`)
        ctx.strokeStyle = arcGrad
        ctx.lineWidth = 0.9
        ctx.beginPath()
        ctx.moveTo(x0, y0)
        ctx.quadraticCurveTo(ctrlX, ctrlY, x2, y2)
        ctx.stroke()

        // Travelling luminous spark packet that transmutes color as it crosses the rift
        const uT = b.direction === 1 ? b.t : 1 - b.t
        const inv = 1 - uT
        const sx = inv * inv * x0 + 2 * inv * uT * ctrlX + uT * uT * x2
        const sy = inv * inv * y0 + 2 * inv * uT * ctrlY + uT * uT * y2

        // Smooth amber -> cyan RGB interpolation along uT (0..1)
        const rCol = Math.round(255 * (1 - uT) + 94 * uT)
        const gCol = Math.round(168 * (1 - uT) + 242 * uT)
        const bCol = Math.round(88 * (1 - uT) + 255 * uT)
        const fadeEnds = Math.sin(uT * Math.PI)
        const sparkR = 5.5 + fadeEnds * 4.5

        const sg = ctx.createRadialGradient(sx, sy, 0.4, sx, sy, sparkR)
        sg.addColorStop(0, `rgba(255, 252, 245, ${(0.9 * fadeEnds).toFixed(3)})`)
        sg.addColorStop(0.4, `rgba(${rCol}, ${gCol}, ${bCol}, ${(0.55 * fadeEnds).toFixed(3)})`)
        sg.addColorStop(1, `rgba(${rCol}, ${gCol}, ${bCol}, 0)`)
        ctx.fillStyle = sg
        ctx.beginPath()
        ctx.arc(sx, sy, sparkR, 0, Math.PI * 2)
        ctx.fill()
      }

      // E. Floating Dual-Hemisphere Dust & Data Motes
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i]
        if (active) {
          m.x += m.vx + Math.sin(time * 0.75 + m.phase) * 0.00014
          m.y += m.vy
          if (m.y < 0.04) {
            m.y = 0.94
            m.x =
              m.side === "craft"
                ? 0.14 + Math.random() * 0.32
                : m.side === "bridge"
                  ? 0.455 + Math.random() * 0.09
                  : 0.54 + Math.random() * 0.34
          }
          if (m.x < 0.04) m.x = 0.44
          if (m.x > 0.96) m.x = 0.56
        }

        const mx = m.x * w
        const my = m.y * h
        const flicker = 0.45 + Math.sin(time * 2.1 + m.phase) * 0.45
        const zoneBoost =
          m.side === "craft"
            ? 1 + pointer.craftFocus * 0.55
            : m.side === "bridge"
              ? 1 + pointer.bridgeFocus * 0.65
              : 1 + pointer.machineFocus * 0.55
        const a = Math.min(0.95, m.alpha * flicker * zoneBoost)

        if (m.side === "machine") {
          // Crisp tiny geometric data diamond/square on the machine side
          ctx.fillStyle = `rgba(94, 242, 255, ${a.toFixed(3)})`
          ctx.fillRect(mx - m.r * 0.7, my - m.r * 0.7, m.r * 1.4, m.r * 1.4)
        } else if (m.side === "bridge") {
          ctx.fillStyle = `rgba(255, 228, 178, ${a.toFixed(3)})`
          ctx.beginPath()
          ctx.arc(mx, my, m.r, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.fillStyle = `rgba(255, 184, 112, ${a.toFixed(3)})`
          ctx.beginPath()
          ctx.arc(mx, my, m.r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // F. Interactive Click Synaptic Shockwaves
      const ripples = ripplesRef.current
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]
        rp.r += (rp.maxR - rp.r) * Math.min(1, dt * 3.8) + 40 * dt
        rp.alpha -= dt * 0.82
        if (rp.alpha <= 0.01) {
          ripples.splice(i, 1)
          continue
        }
        const stroke =
          rp.tone === "craft"
            ? `rgba(255, 182, 108, ${rp.alpha.toFixed(3)})`
            : rp.tone === "machine"
              ? `rgba(94, 242, 255, ${rp.alpha.toFixed(3)})`
              : `rgba(255, 240, 214, ${rp.alpha.toFixed(3)})`
        ctx.strokeStyle = stroke
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2)
        ctx.stroke()
      }

      if (!reduced) {
        raf = requestAnimationFrame(render)
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false
        if (visible && !raf) {
          lastNow = performance.now()
          raf = requestAnimationFrame(render)
        }
      },
      { rootMargin: "160px" },
    )
    io.observe(stage)

    return () => {
      io.disconnect()
      ro.disconnect()
      if (raf) cancelAnimationFrame(raf)
      stage.removeEventListener("pointermove", onPointerMove)
      stage.removeEventListener("pointerleave", onPointerLeave)
      stage.removeEventListener("click", onClick)
    }
  }, [])

  const statusLabel =
    paused
      ? locale === "en"
        ? "PAUSED"
        : "JEDA"
      : zone === "craft"
        ? locale === "en"
          ? "HUMAN CRAFT"
          : "KARYA MANUSIA"
        : zone === "bridge"
          ? locale === "en"
            ? "THE BRIDGE"
            : "JEMBATAN"
          : zone === "machine"
            ? locale === "en"
              ? "MACHINE SPEED"
              : "KECEPATAN MESIN"
            : locale === "en"
              ? "LIVE MOTION · INTERACTIVE"
              : "GERAK LANGSUNG · INTERAKTIF"

  return (
    <div
      ref={outerRef}
      className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-white/12 mb-16 md:mb-24 bg-[#0d0702] shadow-[0_32px_90px_rgba(0,0,0,0.68)] will-change-transform select-none"
    >
      <div
        ref={stageRef}
        data-interactive="1"
        className="group relative w-full h-full overflow-hidden bg-[#0d0702] cursor-pointer"
      >
        {/* Layer 0: Deep obsidian void & breathing volumetric amber rift core */}
        <div
          ref={riftGlowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background:
              "radial-gradient(ellipse 18% 58% at 50% 44%, rgba(168, 86, 26, 0.52) 0%, rgba(78, 36, 10, 0.28) 48%, rgba(13, 7, 2, 0.96) 100%)",
          }}
        />

        {/* Layer 1: Center Bridge (Floating Curved Staircase & Lone Climber) */}
        <div
          ref={bridgeRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 will-change-transform"
          style={{
            transform: "scale(1.028)",
            clipPath: "polygon(45.1% 37%, 53.7% 37%, 53.7% 75%, 45.1% 75%)",
            WebkitMaskImage:
              "linear-gradient(180deg, transparent 37%, #000 41.5%, #000 70.5%, transparent 75%)",
            maskImage:
              "linear-gradient(180deg, transparent 37%, #000 41.5%, #000 70.5%, transparent 75%)",
          }}
        >
          <Image
            src="/images/split-head.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>

        {/* Layer 2A: Left Sculpted Sandstone Half (Human Craft) */}
        <div
          ref={leftHalfRef}
          className="absolute inset-0 will-change-transform"
          style={{
            transform: "scale(1.028)",
            clipPath:
              "polygon(0% 0%, 46.6% 0%, 46.6% 63.1%, 45.25% 64.5%, 45.25% 71.1%, 46.6% 71.9%, 46.6% 100%, 0% 100%)",
          }}
        >
          <Image
            src="/images/split-head.jpg"
            alt="Sculpted head split between carved stone sketches and polished chrome UI panels"
            fill
            sizes="100vw"
            className="object-cover"
            priority={false}
          />
        </div>

        {/* Layer 2B: Right Iridescent Liquid-Chrome Half (Machine Speed) */}
        <div
          ref={rightHalfRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 will-change-transform"
          style={{
            transform: "scale(1.028)",
            clipPath: "polygon(53.45% 0%, 100% 0%, 100% 100%, 53.45% 100%)",
          }}
        >
          <Image
            src="/images/split-head.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
          />

          {/* Living specular mercury sheen sweeping across the chrome hemisphere */}
          <div
            ref={chromeSheenRef}
            className="pointer-events-none absolute inset-y-0 left-[48%] w-[26%] mix-blend-screen"
            style={{
              background:
                "linear-gradient(90deg, rgba(94,242,255,0) 0%, rgba(168,248,255,0.42) 48%, rgba(255,212,158,0.22) 66%, rgba(94,242,255,0) 100%)",
              filter: "blur(18px)",
              opacity: 0.16,
            }}
          />
        </div>

        {/* Layer 3: Isolated 3D Floating Holographic Cyan UI Panels (Foreground Z-Depth Parallax) */}
        <div
          ref={holoUiRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-screen will-change-transform"
          style={{
            transform: "scale(1.035)",
            opacity: 0.45,
            WebkitMaskImage:
              "radial-gradient(ellipse 14% 16% at 68% 23%, #000 0%, #000 55%, transparent 100%), radial-gradient(ellipse 13% 14% at 70.5% 55%, #000 0%, #000 55%, transparent 100%), radial-gradient(ellipse 11% 13% at 70% 74%, #000 0%, #000 55%, transparent 100%)",
            maskImage:
              "radial-gradient(ellipse 14% 16% at 68% 23%, #000 0%, #000 55%, transparent 100%), radial-gradient(ellipse 13% 14% at 70.5% 55%, #000 0%, #000 55%, transparent 100%), radial-gradient(ellipse 11% 13% at 70% 74%, #000 0%, #000 55%, transparent 100%)",
          }}
        >
          <Image
            src="/images/split-head.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover brightness-125 saturate-150"
          />
        </div>

        {/* Layer 4: 60fps Atmospheric Light, Drafting Geometry, Cross-Rift Sparks & Holographic Telemetry */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full mix-blend-screen"
        />

        {/* Cinema vignette & bottom gradient scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,transparent_52%,rgba(11,7,6,0.58)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0706] via-transparent to-transparent"
        />

        {/* Top Minimal Cinema HUD */}
        <div className="absolute inset-x-4 sm:inset-x-5 top-4 sm:top-5 z-10 flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 backdrop-blur-md px-3 py-1 font-mono text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-[#f5f0e8]/85 transition-colors">
            <span
              className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                paused
                  ? "bg-[#f5f0e8]/40"
                  : zone === "craft"
                    ? "bg-[#ff9c54] shadow-[0_0_8px_#ff9c54]"
                    : zone === "bridge"
                      ? "bg-[#ffe2b0] shadow-[0_0_10px_#ffe2b0] animate-pulse"
                      : "bg-[#5ef2ff] shadow-[0_0_8px_#5ef2ff] animate-pulse"
              }`}
            />
            <span>{statusLabel}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/35 backdrop-blur-md px-3 py-1 font-mono text-[9px] tracking-[0.18em] uppercase text-[#a89d91]/90">
              <Sparkles className="w-2.5 h-2.5 text-[#ff9c54]" />
              {locale === "en" ? "Move or click to resonate" : "Gerakkan atau klik untuk efek"}
            </span>
            <button
              type="button"
              data-interactive="1"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play animation" : "Pause animation"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/45 text-[#f5f0e8]/85 backdrop-blur-md transition-all hover:border-[#5ef2ff]/50 hover:text-[#5ef2ff] cursor-pointer"
            >
              {paused ? <Play className="h-3.5 w-3.5 fill-current" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Bottom Editorial Labels — react delicately to the active hemisphere */}
        <div className="absolute bottom-4 sm:bottom-5 left-4 sm:left-5 right-4 sm:right-5 z-10 flex flex-wrap items-center justify-between gap-3 font-mono text-[9.5px] sm:text-[10px] tracking-[0.2em] uppercase">
          <span
            className={`transition-colors duration-300 ${
              zone === "craft"
                ? "text-[#ffbe80] drop-shadow-[0_0_10px_rgba(255,156,84,0.45)]"
                : "text-[#f5f0e8]/80"
            }`}
          >
            {locale === "en" ? "LEFT: HUMAN CRAFT" : "KIRI: KARYA MANUSIA"}
          </span>
          <span
            className={`transition-colors duration-300 ${
              zone === "bridge"
                ? "text-[#fff0d4] drop-shadow-[0_0_12px_rgba(255,224,168,0.6)]"
                : "text-[#5ef2ff]"
            }`}
          >
            CALM UI · ON-DEVICE TWIN
          </span>
          <span
            className={`transition-colors duration-300 ${
              zone === "machine"
                ? "text-[#5ef2ff] drop-shadow-[0_0_10px_rgba(94,242,255,0.55)]"
                : "text-[#f5f0e8]/80"
            }`}
          >
            {locale === "en" ? "RIGHT: MACHINE SPEED" : "KANAN: KECEPATAN MESIN"}
          </span>
        </div>
      </div>
    </div>
  )
}
