"use client"

import { useEffect, useRef } from "react"

interface Walet {
  /** Normalized vertical entry lane */
  yStart: number
  /** Normalized vertical exit lane */
  yEnd: number
  /** Entry time offset within animation (0..1) */
  startT: number
  /** Flight duration across screen in normalized time */
  flightDur: number
  /** Depth 0 (distant) .. 1 (hero close-up) */
  depth: number
  /** Wingspan in px at 1280px viewport */
  wingspan: number
  /** Wingbeat speed (Hz-like) */
  flapFreq: number
  /** Initial wingbeat phase */
  flapPhase: number
  /** Ratio of glide pauses (walet alternate rapid beats + sharp glides) */
  glideBias: number
  /** Curvature of swooping flight arc */
  arcAmp: number
  /** Banking angle (-1..1) for 3D wing foreshortening */
  bank: number
  /** Secondary S-wave flutter */
  waveFreq: number
  /** Whether this bird uses the warm cream plumage variant */
  isCream: boolean
  /** Main body & near-wing shade */
  bodyColor: string
  /** Slightly deeper shade for far wing to give 3D depth separation */
  farWingColor: string
  /** Subtle contour stroke so cream pops on light bg & black pops on dark bg */
  outlineColor: string
  /** Leading edge highlight sheen */
  sheenColor: string
  /** Subtle chest/underwing accent visible on bank */
  bellyColor: string
  /** Air-slipstream streak color */
  streakColor: string
  /** Whether to draw faint speed streak behind wingtips */
  streak: boolean
}

function createWaletFlock(count: number): Walet[] {
  let seed = 904271
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  // Rich obsidian-black walet tones
  const blackPalettes = [
    { body: "#0c0e14", far: "#06070b" },
    { body: "#12100e", far: "#090706" },
    { body: "#151821", far: "#0a0c12" },
    { body: "#191512", far: "#0d0a08" },
  ]
  const blackSheens = [
    "rgba(245, 239, 230, 0.28)",
    "rgba(232, 220, 202, 0.24)",
    "rgba(145, 185, 215, 0.24)",
  ]

  // Warm editorial cream walet tones (harmonized with #f4efe8 / #f5f0e8)
  const creamPalettes = [
    { body: "#f7f1e7", far: "#e4d8c6" },
    { body: "#efe5d6", far: "#dacbb6" },
    { body: "#fbf6ee", far: "#e8ddcd" },
    { body: "#e8dccb", far: "#d2c2ac" },
  ]
  const creamSheens = [
    "rgba(255, 253, 248, 0.82)",
    "rgba(255, 248, 236, 0.72)",
  ]

  const birds: Walet[] = []

  for (let i = 0; i < count; i++) {
    // 4 depth tiers: 32% distant, 36% midground, 20% near, 12% massive lens-sweepers
    const r = rand()
    const tier = r < 0.32 ? 0 : r < 0.68 ? 1 : r < 0.88 ? 2 : 3

    const depth =
      tier === 0
        ? 0.14 + rand() * 0.2
        : tier === 1
          ? 0.36 + rand() * 0.24
          : tier === 2
            ? 0.62 + rand() * 0.2
            : 0.84 + rand() * 0.16

    // Tight bell-curve burst around t=0.14..0.44 so the swarm peaks densely around t=0.40..0.54
    const bell = (rand() + rand() + rand()) / 3
    const startT =
      tier === 3
        ? 0.18 + bell * 0.24
        : tier === 0
          ? 0.0 + bell * 0.46
          : 0.04 + bell * 0.38

    const flightDur =
      tier === 3
        ? 0.34 + rand() * 0.14
        : tier === 2
          ? 0.44 + rand() * 0.18
          : 0.52 + rand() * 0.24

    const wingspan =
      tier === 0
        ? 22 + rand() * 26
        : tier === 1
          ? 52 + rand() * 62
          : tier === 2
            ? 115 + rand() * 95
            : 230 + rand() * 240

    const yStart = 0.08 + rand() * 1.12
    // Sweep gracefully upward-right like a rising murmuration
    const yEnd = yStart - (0.28 + rand() * 0.42)

    // Balanced mix: ~56% black walet, ~44% warm cream walet across all depth tiers
    const isCream = rand() < 0.44
    const pal = isCream
      ? creamPalettes[Math.floor(rand() * creamPalettes.length)]
      : blackPalettes[Math.floor(rand() * blackPalettes.length)]
    const sheen = isCream
      ? creamSheens[Math.floor(rand() * creamSheens.length)]
      : blackSheens[Math.floor(rand() * blackSheens.length)]

    birds.push({
      yStart,
      yEnd,
      startT,
      flightDur,
      depth,
      wingspan,
      flapFreq: 9.5 + (1 - depth) * 6.5 + rand() * 3.5,
      flapPhase: rand() * Math.PI * 2,
      glideBias: rand(),
      arcAmp: (rand() - 0.45) * 0.22,
      bank: (rand() - 0.5) * 1.25,
      waveFreq: 1.2 + rand() * 1.6,
      isCream,
      bodyColor: pal.body,
      farWingColor: pal.far,
      outlineColor: isCream
        ? "rgba(20, 16, 13, 0.34)"
        : "rgba(245, 239, 230, 0.14)",
      sheenColor: sheen,
      bellyColor: isCream
        ? "rgba(110, 92, 74, 0.22)"
        : tier >= 1 && rand() > 0.45
          ? "rgba(238, 229, 216, 0.28)"
          : "rgba(195, 200, 210, 0.14)",
      streakColor: isCream
        ? "rgba(245, 239, 228, 0.26)"
        : "rgba(11, 13, 20, 0.24)",
      streak: tier >= 2 && rand() > 0.45,
    })
  }

  birds.sort((a, b) => a.depth - b.depth)
  return birds
}

/**
 * Compute natural walet (swiftlet / swallow) wingbeat:
 * Snappy asymmetric wingbeats interspersed with sleek swept-back glides.
 */
function waletFlap(tSec: number, freq: number, phase: number, glideBias: number) {
  const cycle = tSec * freq + phase
  // Periodic glide envelope (briefly holds wings swept level/slightly arched)
  const glideGate = Math.sin(tSec * (2.1 + glideBias * 1.6) + phase)
  const isGliding = glideGate > 0.62

  if (isGliding) {
    // Sleek crescent glide with minimal micro-vibration
    return {
      flap: 0.18 + Math.sin(cycle * 0.35) * 0.08,
      sweep: 1.18, // wings swept sharper back during fast glide
    }
  }

  // Asymmetric power downstroke + quick recovery upstroke
  const s = Math.sin(cycle)
  const flap = s >= 0 ? Math.pow(s, 0.78) : -Math.pow(-s, 1.15)
  const sweep = 0.92 + Math.abs(flap) * 0.22
  return { flap, sweep }
}

/**
 * Draws an anatomically faithful burung walet (swiftlet / barn swallow):
 * - Sleek spindle torso & tucked head
 * - Long, narrow, razor-pointed scythe/crescent wings with forward carpal bend
 * - Signature deeply forked scissor tail (ekor bercabang)
 * - 3D banking perspective + subtle glossy wing-edge sheen
 */
function drawWalet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  span: number,
  flap: number,
  sweep: number,
  heading: number,
  bank: number,
  bird: Walet,
  alpha: number
) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, y)
  ctx.rotate(heading)

  const half = span * 0.5
  const bodyLen = span * 0.36
  const bodyW = Math.max(1.4, span * 0.044)

  // Banking foreshortens far wing & elongates near wing for dynamic 3D flight feel
  const bankShift = Math.max(-0.55, Math.min(0.55, bank))
  const topScale = 1 + bankShift * 0.34
  const botScale = 1 - bankShift * 0.34

  // Optional subtle air-slipstream streak behind fast foreground birds
  if (bird.streak && span > 95) {
    const grad = ctx.createLinearGradient(-bodyLen * 0.5, 0, -span * 1.15, 0)
    grad.addColorStop(0, bird.streakColor)
    grad.addColorStop(1, "rgba(0, 0, 0, 0)")
    ctx.strokeStyle = grad
    ctx.lineWidth = Math.max(1.5, span * 0.018)
    ctx.beginPath()
    ctx.moveTo(-bodyLen * 0.4, 0)
    ctx.lineTo(-span * 1.1, 0)
    ctx.stroke()
  }

  const contourWidth = Math.max(0.75, span * 0.0085)

  // --- FAR / UPPER SCYTHE WING ---
  const uSpan = half * topScale
  // Forward carpal elbow (characteristic bent-forward swiftlet leading edge)
  const rowShift = -flap * bodyLen * 0.12 // wings row slightly forward on downstroke
  const uElbowX = bodyLen * 0.24 + rowShift
  const uElbowY = -uSpan * (0.32 + flap * 0.2)
  // Razor-pointed primary tip swept sharply backward like a sickle/crescent
  const uTipX = -uSpan * (0.56 * sweep + Math.max(0, flap) * 0.16) + rowShift * 0.5
  const uTipY = -uSpan * (0.88 + flap * 0.34)

  ctx.fillStyle = bird.farWingColor
  ctx.beginPath()
  // Leading edge: shoulder -> forward carpal arch -> razor tip
  ctx.moveTo(bodyLen * 0.26, -bodyW * 0.42)
  ctx.quadraticCurveTo(uElbowX + bodyLen * 0.16, uElbowY * 0.62, uElbowX, uElbowY)
  ctx.quadraticCurveTo(
    uElbowX * 0.45 + uTipX * 0.5,
    uElbowY * 0.48 + uTipY * 0.66,
    uTipX,
    uTipY
  )
  // Trailing edge: crisp concave scythe curve back to narrow waist
  ctx.quadraticCurveTo(
    uTipX * 0.36 - bodyLen * 0.12,
    uTipY * 0.44 + bodyW * 0.9,
    -bodyLen * 0.18,
    -bodyW * 0.34
  )
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = bird.outlineColor
  ctx.lineWidth = contourWidth
  ctx.stroke()

  // Glossy leading-edge sheen on upper wing
  if (span > 30) {
    ctx.strokeStyle = bird.sheenColor
    ctx.lineWidth = Math.max(0.8, span * 0.01)
    ctx.beginPath()
    ctx.moveTo(bodyLen * 0.24, -bodyW * 0.4)
    ctx.quadraticCurveTo(uElbowX, uElbowY, uTipX, uTipY)
    ctx.stroke()
  }

  // --- AERODYNAMIC BODY + DEEPLY FORKED SCISSOR TAIL (EKOR WALET) ---
  const tailStart = -bodyLen * 0.24
  const tailForkDepth = -bodyLen * 0.54
  const tailTipX = -bodyLen * 1.08
  const tailSpread = bodyW * (2.15 + (sweep - 0.9) * 1.25)

  ctx.fillStyle = bird.bodyColor
  ctx.beginPath()
  // Tiny pointed beak & streamlined head
  ctx.moveTo(bodyLen * 0.66, 0)
  ctx.quadraticCurveTo(bodyLen * 0.52, -bodyW * 0.68, bodyLen * 0.32, -bodyW * 0.82)
  // Smooth torso tapering to narrow tail base
  ctx.quadraticCurveTo(0, -bodyW * 1.02, tailStart, -bodyW * 0.42)
  // Upper outer tail streamer (long sharp walet fork)
  ctx.quadraticCurveTo(tailForkDepth * 0.84, -tailSpread * 0.52, tailTipX, -tailSpread)
  // Inner razor V-notch
  ctx.quadraticCurveTo(tailForkDepth * 1.08, -tailSpread * 0.18, tailForkDepth, 0)
  // Lower outer tail streamer
  ctx.quadraticCurveTo(tailForkDepth * 1.08, tailSpread * 0.18, tailTipX, tailSpread)
  // Back to underbelly
  ctx.quadraticCurveTo(tailForkDepth * 0.84, tailSpread * 0.52, tailStart, bodyW * 0.42)
  ctx.quadraticCurveTo(0, bodyW * 1.02, bodyLen * 0.32, bodyW * 0.8)
  ctx.quadraticCurveTo(bodyLen * 0.52, bodyW * 0.65, bodyLen * 0.66, 0)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = bird.outlineColor
  ctx.lineWidth = contourWidth
  ctx.stroke()

  // Subtle throat/underbelly shading on larger banking birds
  if (span > 38) {
    ctx.fillStyle = bird.bellyColor
    ctx.beginPath()
    ctx.ellipse(bodyLen * 0.16, bodyW * 0.2, bodyLen * 0.23, bodyW * 0.36, 0.08, 0, Math.PI * 2)
    ctx.fill()
  }

  // --- NEAR / LOWER SCYTHE WING ---
  const bSpan = half * botScale
  const bFlap = -flap * 0.88 + 0.14
  const bElbowX = bodyLen * 0.22 + rowShift
  const bElbowY = bSpan * (0.28 + bFlap * 0.22)
  const bTipX = -bSpan * (0.58 * sweep + Math.max(0, -flap) * 0.14) + rowShift * 0.5
  const bTipY = bSpan * (0.84 + bFlap * 0.36)

  ctx.fillStyle = bird.bodyColor
  ctx.beginPath()
  ctx.moveTo(bodyLen * 0.26, bodyW * 0.4)
  ctx.quadraticCurveTo(bElbowX + bodyLen * 0.16, bElbowY * 0.6, bElbowX, bElbowY)
  ctx.quadraticCurveTo(
    bElbowX * 0.45 + bTipX * 0.5,
    bElbowY * 0.48 + bTipY * 0.66,
    bTipX,
    bTipY
  )
  ctx.quadraticCurveTo(
    bTipX * 0.36 - bodyLen * 0.12,
    bTipY * 0.44 - bodyW * 0.9,
    -bodyLen * 0.18,
    bodyW * 0.32
  )
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = bird.outlineColor
  ctx.lineWidth = contourWidth
  ctx.stroke()

  if (span > 30) {
    ctx.strokeStyle = bird.sheenColor
    ctx.lineWidth = Math.max(0.8, span * 0.01)
    ctx.beginPath()
    ctx.moveTo(bodyLen * 0.24, bodyW * 0.36)
    ctx.quadraticCurveTo(bElbowX, bElbowY, bTipX, bTipY)
    ctx.stroke()
  }

  ctx.restore()
}

export function FlockTransition({ targetSectionId = "next" }: { targetSectionId?: string }) {
  const sentinelRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const sentinel = sentinelRef.current
    const canvas = canvasRef.current
    if (!sentinel || !canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reducedMotion) return

    const birds = createWaletFlock(280)

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener("resize", resize)

    // Animation state (purely time-based once triggered on-show)
    const TOTAL_DURATION_MS = 2250
    const COOLDOWN_MS = 2800

    let isPlaying = false
    let rafId = 0
    let startTime = 0
    let lastTriggerAt = 0
    let didRevealAndScroll = false

    const targetEl = document.getElementById(targetSectionId)
    const originalTone = targetEl?.dataset.tone ?? "dark"

    const hideTarget = () => {
      if (!targetEl) return
      if (targetEl.getAttribute("data-flock-hidden") === "true") return
      targetEl.setAttribute("data-flock-hidden", "true")
      targetEl.dataset.tone = "light"
    }

    const revealTarget = () => {
      if (!targetEl) return
      if (targetEl.getAttribute("data-flock-hidden") !== "true") return
      targetEl.removeAttribute("data-flock-hidden")
      targetEl.dataset.tone = originalTone
      document.documentElement.dataset.tone = originalTone
    }

    const stopAnimation = () => {
      isPlaying = false
      cancelAnimationFrame(rafId)
      ctx.clearRect(0, 0, width, height)
      canvas.style.opacity = "0"
    }

    const scrollToNextSection = () => {
      if (!targetEl) return
      if (window.__lenis) {
        window.__lenis.scrollTo(targetEl, {
          duration: 0.8,
          easing: (t) => 1 - Math.pow(1 - t, 3),
        })
      } else {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" })
      }
    }

    const renderFrame = (now: number) => {
      if (!isPlaying) return

      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / TOTAL_DURATION_MS)

      if (progress >= 1) {
        revealTarget()
        stopAnimation()
        return
      }

      rafId = requestAnimationFrame(renderFrame)
      ctx.clearRect(0, 0, width, height)

      // At peak full-screen eclipse (veilAlpha === 1), reveal #next behind the birds
      // and smoothly scroll it into position so it appears as the flock clears
      if (!didRevealAndScroll && progress >= 0.42) {
        didRevealAndScroll = true
        revealTarget()
        scrollToNextSection()
      }

      // Full-screen feathered blackout veil at peak flock density (0.28 -> 0.44 -> 0.64)
      // Ensures 100% full-screen coverage as the walet murmuration sweeps across
      let veilAlpha = 0
      if (progress > 0.24 && progress < 0.7) {
        if (progress < 0.4) {
          const u = (progress - 0.24) / 0.16
          veilAlpha = u * u * (3 - 2 * u) // smoothstep in
        } else if (progress <= 0.5) {
          veilAlpha = 1 // solid peak eclipse
        } else {
          const u = (progress - 0.5) / 0.2
          veilAlpha = 1 - u * u * (3 - 2 * u) // smoothstep out
        }
      }

      if (veilAlpha > 0.004) {
        // Diagonal sweeping dark gradient veil so it enters & exits organically with the flock
        const sweepCenter = (progress - 0.2) * 1.9
        const gx0 = (sweepCenter - 0.65) * width
        const gy0 = height * 1.1
        const gx1 = (sweepCenter + 0.65) * width
        const gy1 = -height * 0.1
        const grad = ctx.createLinearGradient(gx0, gy0, gx1, gy1)
        grad.addColorStop(0, `rgba(11, 7, 6, ${(veilAlpha * 0.88).toFixed(3)})`)
        grad.addColorStop(0.5, `rgba(11, 7, 6, ${(veilAlpha * 0.98).toFixed(3)})`)
        grad.addColorStop(1, `rgba(11, 7, 6, ${(veilAlpha * 0.88).toFixed(3)})`)
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, width, height)
      }

      const scaleFactor = Math.max(0.65, Math.min(1.35, width / 1280))
      const tSec = elapsed * 0.001

      // Render every walet along its swooping curved trajectory
      for (let i = 0; i < birds.length; i++) {
        const bird = birds[i]
        const localT = (progress - bird.startT) / bird.flightDur
        if (localT < -0.15 || localT > 1.15) continue

        // Slight ease-in-out acceleration through the center of the screen
        const eased =
          localT < 0
            ? localT
            : localT > 1
              ? localT
              : localT + Math.sin(localT * Math.PI * 2) * 0.025

        const span = bird.wingspan * scaleFactor
        const margin = span * 1.35

        const x = -margin + eased * (width + margin * 2)
        const baseY = (bird.yStart + (bird.yEnd - bird.yStart) * eased) * height
        const arc =
          Math.sin(eased * Math.PI) * height * bird.arcAmp +
          Math.sin(eased * Math.PI * bird.waveFreq + bird.flapPhase) * height * 0.025
        const y = baseY + arc

        // Compute exact tangent heading so the walet always faces along its swooping path
        const dx = width + margin * 2
        const dy =
          (bird.yEnd - bird.yStart) * height +
          Math.cos(eased * Math.PI) * Math.PI * height * bird.arcAmp +
          Math.cos(eased * Math.PI * bird.waveFreq + bird.flapPhase) *
            Math.PI *
            bird.waveFreq *
            height *
            0.025
        const heading = Math.atan2(dy, dx)

        const { flap, sweep } = waletFlap(tSec, bird.flapFreq, bird.flapPhase, bird.glideBias)
        const dynamicBank = bird.bank + Math.sin(eased * Math.PI * 1.5 + bird.flapPhase) * 0.25

        // Soft fade at far entry/exit margins
        const edgeFade =
          localT < 0.08
            ? Math.max(0, (localT + 0.12) / 0.2)
            : localT > 0.92
              ? Math.max(0, (1.12 - localT) / 0.2)
              : 1

        drawWalet(ctx, x, y, span, flap, sweep, heading, dynamicBank, bird, edgeFade)
      }
    }

    const triggerFlock = () => {
      const now = performance.now()
      if (isPlaying || now - lastTriggerAt < COOLDOWN_MS) return

      isPlaying = true
      didRevealAndScroll = false
      startTime = now
      lastTriggerAt = now
      canvas.style.opacity = "1"
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(renderFrame)
    }

    // Track boundary crossing downward (no huge gap needed — triggers on-show right at the seam)
    let prevTop = sentinel.getBoundingClientRect().top

    // Hide #next before the birds arrive if the user is currently above it
    if (prevTop > window.innerHeight * 0.85) {
      hideTarget()
    } else {
      revealTarget()
    }

    const onScroll = () => {
      const currentTop = sentinel.getBoundingClientRect().top
      const triggerY = window.innerHeight * 0.92

      // Fire when scrolling DOWN across the bottom edge of WritingChapter into NextChapter
      if (prevTop > triggerY && currentTop <= triggerY && currentTop > -window.innerHeight * 0.85) {
        triggerFlock()
      } else if (!isPlaying && currentTop > window.innerHeight * 1.15) {
        // Silently re-hide once #next is completely below the viewport again
        hideTarget()
      } else if (!isPlaying && currentTop < window.innerHeight * 0.15) {
        // Safety guard: never leave #next hidden if already scrolled into it
        revealTarget()
      }

      prevTop = currentTop
    }

    window.addEventListener("scroll", onScroll, { passive: true })

    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", resize)
      cancelAnimationFrame(rafId)
      revealTarget()
    }
  }, [targetSectionId])

  return (
    <>
      {/* Zero-gap seam trigger right between WritingChapter and NextChapter */}
      <div ref={sentinelRef} aria-hidden="true" className="relative h-0 w-full pointer-events-none" />

      {/* Full-screen fixed overlay canvas (active only during the on-show animation) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="fixed inset-0 z-[70] w-full h-full pointer-events-none select-none"
      />
    </>
  )
}
