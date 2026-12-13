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
  /** Wingbeat speed */
  flapFreq: number
  /** Initial wingbeat phase */
  flapPhase: number
  /** Ratio of glide pauses */
  glideBias: number
  /** Curvature of swooping flight arc */
  arcAmp: number
  /** Secondary S-wave flutter */
  waveFreq: number
  /** Pre-baked plumage palette index (0..3: 0-1 black, 2-3 cream) */
  paletteIdx: number
  /** Slight vertical squash/tilt for banking variety */
  bankSquash: number
}

interface WaletPalette {
  body: string
  farWing: string
  outline: string
  sheen: string
  belly: string
}

const PALETTES: WaletPalette[] = [
  // 0: Deep obsidian-black walet
  {
    body: "#0c0e14",
    farWing: "#06070b",
    outline: "rgba(245, 239, 230, 0.16)",
    sheen: "rgba(245, 239, 230, 0.3)",
    belly: "rgba(238, 229, 216, 0.26)",
  },
  // 1: Warm charcoal-black walet
  {
    body: "#161311",
    farWing: "#0a0807",
    outline: "rgba(245, 239, 230, 0.14)",
    sheen: "rgba(155, 195, 220, 0.26)",
    belly: "rgba(220, 212, 200, 0.2)",
  },
  // 2: Bright editorial cream walet
  {
    body: "#f7f1e7",
    farWing: "#e2d5c2",
    outline: "rgba(20, 16, 13, 0.36)",
    sheen: "rgba(255, 253, 248, 0.85)",
    belly: "rgba(110, 92, 74, 0.22)",
  },
  // 3: Warm sand-cream walet
  {
    body: "#ede2d2",
    farWing: "#d5c5af",
    outline: "rgba(20, 16, 13, 0.34)",
    sheen: "rgba(255, 249, 238, 0.76)",
    belly: "rgba(102, 84, 66, 0.22)",
  },
]

const SPRITE_SIZE = 180
const SPRITE_SPAN = 110
const POSE_COUNT = 16 // 14 flapping cycle poses + 2 sleek glide poses

function renderWaletPoseToSprite(
  palette: WaletPalette,
  flap: number,
  sweep: number,
  bank: number
): HTMLCanvasElement {
  const c = document.createElement("canvas")
  c.width = SPRITE_SIZE
  c.height = SPRITE_SIZE
  const ctx = c.getContext("2d")
  if (!ctx) return c

  ctx.translate(SPRITE_SIZE * 0.5, SPRITE_SIZE * 0.5)
  ctx.lineJoin = "round"
  ctx.lineCap = "round"

  const span = SPRITE_SPAN
  const half = span * 0.5
  const bodyLen = span * 0.36
  const bodyW = span * 0.044
  const contourWidth = 1.05

  const topScale = 1 + bank * 0.22
  const botScale = 1 - bank * 0.22
  const rowShift = -flap * bodyLen * 0.12

  // --- FAR / UPPER SCYTHE WING ---
  const uSpan = half * topScale
  const uElbowX = bodyLen * 0.24 + rowShift
  const uElbowY = -uSpan * (0.32 + flap * 0.2)
  const uTipX = -uSpan * (0.56 * sweep + Math.max(0, flap) * 0.16) + rowShift * 0.5
  const uTipY = -uSpan * (0.88 + flap * 0.34)

  ctx.fillStyle = palette.farWing
  ctx.beginPath()
  ctx.moveTo(bodyLen * 0.26, -bodyW * 0.42)
  ctx.quadraticCurveTo(uElbowX + bodyLen * 0.16, uElbowY * 0.62, uElbowX, uElbowY)
  ctx.quadraticCurveTo(
    uElbowX * 0.45 + uTipX * 0.5,
    uElbowY * 0.48 + uTipY * 0.66,
    uTipX,
    uTipY
  )
  ctx.quadraticCurveTo(
    uTipX * 0.36 - bodyLen * 0.12,
    uTipY * 0.44 + bodyW * 0.9,
    -bodyLen * 0.18,
    -bodyW * 0.34
  )
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = palette.outline
  ctx.lineWidth = contourWidth
  ctx.stroke()

  ctx.strokeStyle = palette.sheen
  ctx.lineWidth = 1.1
  ctx.beginPath()
  ctx.moveTo(bodyLen * 0.24, -bodyW * 0.4)
  ctx.quadraticCurveTo(uElbowX, uElbowY, uTipX, uTipY)
  ctx.stroke()

  // --- AERODYNAMIC BODY + DEEPLY FORKED SCISSOR TAIL (EKOR WALET) ---
  const tailStart = -bodyLen * 0.24
  const tailForkDepth = -bodyLen * 0.54
  const tailTipX = -bodyLen * 1.08
  const tailSpread = bodyW * (2.15 + (sweep - 0.9) * 1.25)

  ctx.fillStyle = palette.body
  ctx.beginPath()
  ctx.moveTo(bodyLen * 0.66, 0)
  ctx.quadraticCurveTo(bodyLen * 0.52, -bodyW * 0.68, bodyLen * 0.32, -bodyW * 0.82)
  ctx.quadraticCurveTo(0, -bodyW * 1.02, tailStart, -bodyW * 0.42)
  ctx.quadraticCurveTo(tailForkDepth * 0.84, -tailSpread * 0.52, tailTipX, -tailSpread)
  ctx.quadraticCurveTo(tailForkDepth * 1.08, -tailSpread * 0.18, tailForkDepth, 0)
  ctx.quadraticCurveTo(tailForkDepth * 1.08, tailSpread * 0.18, tailTipX, tailSpread)
  ctx.quadraticCurveTo(tailForkDepth * 0.84, tailSpread * 0.52, tailStart, bodyW * 0.42)
  ctx.quadraticCurveTo(0, bodyW * 1.02, bodyLen * 0.32, bodyW * 0.8)
  ctx.quadraticCurveTo(bodyLen * 0.52, bodyW * 0.65, bodyLen * 0.66, 0)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = palette.outline
  ctx.lineWidth = contourWidth
  ctx.stroke()

  // Subtle throat/underbelly shading
  ctx.fillStyle = palette.belly
  ctx.beginPath()
  ctx.ellipse(bodyLen * 0.16, bodyW * 0.2, bodyLen * 0.23, bodyW * 0.36, 0.08, 0, Math.PI * 2)
  ctx.fill()

  // --- NEAR / LOWER SCYTHE WING ---
  const bSpan = half * botScale
  const bFlap = -flap * 0.88 + 0.14
  const bElbowX = bodyLen * 0.22 + rowShift
  const bElbowY = bSpan * (0.28 + bFlap * 0.22)
  const bTipX = -bSpan * (0.58 * sweep + Math.max(0, -flap) * 0.14) + rowShift * 0.5
  const bTipY = bSpan * (0.84 + bFlap * 0.36)

  ctx.fillStyle = palette.body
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
  ctx.strokeStyle = palette.outline
  ctx.lineWidth = contourWidth
  ctx.stroke()

  ctx.strokeStyle = palette.sheen
  ctx.lineWidth = 1.1
  ctx.beginPath()
  ctx.moveTo(bodyLen * 0.24, bodyW * 0.36)
  ctx.quadraticCurveTo(bElbowX, bElbowY, bTipX, bTipY)
  ctx.stroke()

  return c
}

let sharedSpriteBank: HTMLCanvasElement[][] | null = null

/**
 * Pre-bake all walet poses once into tiny offscreen canvases (shared across instances).
 * Drawing 150+ cached bitmaps takes < 0.5ms per frame (vs ~120ms for live bezier tessellation).
 */
function getSpriteBank(): HTMLCanvasElement[][] {
  if (sharedSpriteBank) return sharedSpriteBank
  sharedSpriteBank = PALETTES.map((palette) => {
    const frames: HTMLCanvasElement[] = []
    // 14 smooth cyclic wingbeat poses
    for (let i = 0; i < POSE_COUNT - 2; i++) {
      const theta = (i / (POSE_COUNT - 2)) * Math.PI * 2
      const s = Math.sin(theta)
      const flap = s >= 0 ? Math.pow(s, 0.78) : -Math.pow(-s, 1.15)
      const sweep = 0.92 + Math.abs(flap) * 0.22
      const bank = Math.sin(theta) * 0.18
      frames.push(renderWaletPoseToSprite(palette, flap, sweep, bank))
    }
    // 2 sleek swept-back glide poses
    frames.push(renderWaletPoseToSprite(palette, 0.16, 1.18, 0.15))
    frames.push(renderWaletPoseToSprite(palette, 0.22, 1.2, -0.15))
    return frames
  })
  return sharedSpriteBank
}

function createWaletFlock(count: number): Walet[] {
  let seed = 904271
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  const birds: Walet[] = []

  for (let i = 0; i < count; i++) {
    // 4 depth tiers: 30% distant, 36% midground, 22% near, 12% large foreground sweepers
    const r = rand()
    const tier = r < 0.3 ? 0 : r < 0.66 ? 1 : r < 0.88 ? 2 : 3

    const depth =
      tier === 0
        ? 0.15 + rand() * 0.2
        : tier === 1
          ? 0.37 + rand() * 0.24
          : tier === 2
            ? 0.63 + rand() * 0.2
            : 0.85 + rand() * 0.15

    // Bell-curve burst so the swarm peaks densely around progress = 0.38..0.54
    const bell = (rand() + rand() + rand()) / 3
    const startT =
      tier === 3
        ? 0.17 + bell * 0.24
        : tier === 0
          ? 0.0 + bell * 0.44
          : 0.04 + bell * 0.36

    const flightDur =
      tier === 3
        ? 0.35 + rand() * 0.13
        : tier === 2
          ? 0.44 + rand() * 0.18
          : 0.52 + rand() * 0.24

    const wingspan =
      tier === 0
        ? 26 + rand() * 26
        : tier === 1
          ? 56 + rand() * 64
          : tier === 2
            ? 122 + rand() * 92
            : 225 + rand() * 190

    const yStart = 0.06 + rand() * 1.14
    const yEnd = yStart - (0.28 + rand() * 0.42)

    // Mix: ~56% black (palettes 0,1) & ~44% cream (palettes 2,3) across all depth layers
    const isCream = rand() < 0.44
    const paletteIdx = isCream ? (rand() < 0.55 ? 2 : 3) : rand() < 0.55 ? 0 : 1

    birds.push({
      yStart,
      yEnd,
      startT,
      flightDur,
      depth,
      wingspan,
      flapFreq: 1.55 + (1 - depth) * 1.05 + rand() * 0.55,
      flapPhase: rand(),
      glideBias: rand(),
      arcAmp: (rand() - 0.45) * 0.22,
      waveFreq: 1.2 + rand() * 1.6,
      paletteIdx,
      bankSquash: 0.86 + rand() * 0.28,
    })
  }

  birds.sort((a, b) => a.depth - b.depth)
  return birds
}

export function FlockTransition({
  targetSectionId = "next",
  hiddenTone = "light",
}: {
  targetSectionId?: string
  hiddenTone?: "light" | "dark"
}) {
  const sentinelRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const sentinel = sentinelRef.current
    const canvas = canvasRef.current
    if (!sentinel || !canvas) return

    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reducedMotion) return

    const birds = createWaletFlock(165)
    let spriteBank: HTMLCanvasElement[][] | null = null

    let width = window.innerWidth
    let height = window.innerHeight
    // Cap DPR at 1.25 for fast-moving silhouettes to prevent 4K backing-buffer stalls on desktop
    let dpr = Math.min(window.devicePixelRatio || 1, 1.25)

    const syncCanvasSize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 1.25)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
    }

    const onResize = () => {
      if (isPlaying) {
        syncCanvasSize()
      } else {
        width = window.innerWidth
        height = window.innerHeight
      }
    }

    window.addEventListener("resize", onResize, { passive: true })

    // Purely time-based on-show animation
    const TOTAL_DURATION_MS = 2200
    const COOLDOWN_MS = 2800

    let isPlaying = false
    let rafId = 0
    let startTime = 0
    let lastTriggerAt = 0
    let didRevealAndScroll = false
    let didDispatchReveal = false

    const targetEl = document.getElementById(targetSectionId)
    const originalTone = targetEl?.dataset.tone ?? "dark"

    const dispatchReveal = () => {
      window.dispatchEvent(
        new CustomEvent("flock:reveal", { detail: { targetSectionId } })
      )
    }

    const hideTarget = () => {
      if (!targetEl) return
      if (targetEl.getAttribute("data-flock-hidden") === hiddenTone) return
      targetEl.setAttribute("data-flock-hidden", hiddenTone)
      targetEl.dataset.tone = hiddenTone
    }

    const revealTarget = (emitNow = false) => {
      if (!targetEl) return
      const wasHidden = targetEl.hasAttribute("data-flock-hidden")
      if (wasHidden) {
        targetEl.removeAttribute("data-flock-hidden")
        targetEl.dataset.tone = originalTone
        document.documentElement.dataset.tone = originalTone
      }
      if (emitNow) {
        dispatchReveal()
      }
    }

    const stopAnimation = () => {
      isPlaying = false
      cancelAnimationFrame(rafId)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      canvas.style.display = "none"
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
      if (!isPlaying || !spriteBank) return

      if (startTime === 0) startTime = now
      const elapsed = Math.max(0, now - startTime)
      const progress = Math.min(1, elapsed / TOTAL_DURATION_MS)

      if (progress >= 1) {
        revealTarget(!didDispatchReveal)
        didDispatchReveal = true
        stopAnimation()
        return
      }

      rafId = requestAnimationFrame(renderFrame)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalAlpha = 1
      ctx.clearRect(0, 0, width, height)

      // At peak full-screen eclipse, reveal #next behind the flock & smoothly scroll to it
      if (!didRevealAndScroll && progress >= 0.42) {
        didRevealAndScroll = true
        revealTarget(false)
        scrollToNextSection()
      }

      // As the dark veil begins parting behind the sweeping birds, trigger section entrance animations
      if (!didDispatchReveal && progress >= 0.54) {
        didDispatchReveal = true
        dispatchReveal()
      }

      // Smooth full-screen dark veil synced with peak flock density (0.24 -> 0.40..0.50 -> 0.70)
      let veilAlpha = 0
      if (progress > 0.24 && progress < 0.7) {
        if (progress < 0.4) {
          const u = (progress - 0.24) / 0.16
          veilAlpha = u * u * (3 - 2 * u)
        } else if (progress <= 0.5) {
          veilAlpha = 1
        } else {
          const u = (progress - 0.5) / 0.2
          veilAlpha = 1 - u * u * (3 - 2 * u)
        }
      }

      if (veilAlpha > 0.004) {
        ctx.fillStyle =
          veilAlpha >= 0.99 ? "#0b0706" : `rgba(11, 7, 6, ${(veilAlpha * 0.96).toFixed(3)})`
        ctx.fillRect(0, 0, width, height)
      }

      const scaleFactor = Math.max(0.65, Math.min(1.22, width / 1280))
      const tSec = elapsed * 0.001
      const flapPoseCount = POSE_COUNT - 2

      // Blit each pre-rendered walet sprite with direct matrix transform (zero path tessellation)
      for (let i = 0; i < birds.length; i++) {
        const bird = birds[i]
        const localT = (progress - bird.startT) / bird.flightDur
        if (localT < -0.14 || localT > 1.14) continue

        const eased =
          localT < 0
            ? localT
            : localT > 1
              ? localT
              : localT + Math.sin(localT * Math.PI * 2) * 0.025

        const span = bird.wingspan * scaleFactor
        const drawSize = span * (SPRITE_SIZE / SPRITE_SPAN)
        const halfDraw = drawSize * 0.5
        const margin = span * 1.25

        const x = -margin + eased * (width + margin * 2)
        const baseY = (bird.yStart + (bird.yEnd - bird.yStart) * eased) * height
        const arc =
          Math.sin(eased * Math.PI) * height * bird.arcAmp +
          Math.sin(eased * Math.PI * bird.waveFreq + bird.flapPhase * 6.283) * height * 0.024
        const y = baseY + arc

        // Tangent heading along curved flight path
        const dx = width + margin * 2
        const dy =
          (bird.yEnd - bird.yStart) * height +
          Math.cos(eased * Math.PI) * Math.PI * height * bird.arcAmp +
          Math.cos(eased * Math.PI * bird.waveFreq + bird.flapPhase * 6.283) *
            Math.PI *
            bird.waveFreq *
            height *
            0.024
        const heading = Math.atan2(dy, dx)

        // Pick pre-baked wingbeat or glide sprite frame
        const glideGate = Math.sin(tSec * (2.1 + bird.glideBias * 1.6) + bird.flapPhase * 6.283)
        let poseIdx: number
        if (glideGate > 0.64) {
          poseIdx = glideGate > 0.82 ? POSE_COUNT - 1 : POSE_COUNT - 2
        } else {
          const cycle = (tSec * bird.flapFreq + bird.flapPhase) % 1
          poseIdx = Math.floor((cycle < 0 ? cycle + 1 : cycle) * flapPoseCount) % flapPoseCount
        }

        const edgeFade =
          localT < 0.08
            ? Math.max(0, (localT + 0.12) / 0.2)
            : localT > 0.92
              ? Math.max(0, (1.12 - localT) / 0.2)
              : 1

        const cos = Math.cos(heading)
        const sin = Math.sin(heading)
        const sy = bird.bankSquash

        ctx.globalAlpha = edgeFade
        ctx.setTransform(
          cos * dpr,
          sin * dpr,
          -sin * sy * dpr,
          cos * sy * dpr,
          x * dpr,
          y * dpr
        )
        ctx.drawImage(
          spriteBank[bird.paletteIdx][poseIdx],
          -halfDraw,
          -halfDraw,
          drawSize,
          drawSize
        )
      }
    }

    const triggerFlock = () => {
      const now = performance.now()
      if (isPlaying || now - lastTriggerAt < COOLDOWN_MS) return

      // Lazily bake sprites once & share across all FlockTransition instances (< 4ms)
      if (!spriteBank) {
        spriteBank = getSpriteBank()
      }

      syncCanvasSize()
      isPlaying = true
      didRevealAndScroll = false
      didDispatchReveal = false
      startTime = 0
      lastTriggerAt = now
      canvas.style.display = "block"
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(renderFrame)
    }

    // Track boundary crossing downward right at the seam between WritingChapter and NextChapter
    let prevTop = sentinel.getBoundingClientRect().top

    // Hide #next before the birds arrive if the user is currently above it
    if (prevTop > window.innerHeight * 0.85) {
      hideTarget()
    } else {
      revealTarget(true)
    }

    const onScroll = () => {
      const currentTop = sentinel.getBoundingClientRect().top
      const triggerY = window.innerHeight * 0.92

      if (prevTop > triggerY && currentTop <= triggerY && currentTop > -window.innerHeight * 0.85) {
        triggerFlock()
      } else if (!isPlaying && currentTop > window.innerHeight * 0.98) {
        hideTarget()
      } else if (!isPlaying && currentTop < window.innerHeight * 0.15) {
        revealTarget(true)
      }

      prevTop = currentTop
    }

    window.addEventListener("scroll", onScroll, { passive: true })

    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onResize)
      cancelAnimationFrame(rafId)
      revealTarget()
    }
  }, [targetSectionId, hiddenTone])

  return (
    <>
      {/* Zero-gap seam trigger right between WritingChapter and NextChapter */}
      <div ref={sentinelRef} aria-hidden="true" className="relative h-0 w-full pointer-events-none" />

      {/* Full-screen fixed overlay canvas (hidden & uncomposited when idle) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ display: "none" }}
        className="fixed inset-0 z-[70] w-full h-full pointer-events-none select-none"
      />
    </>
  )
}
