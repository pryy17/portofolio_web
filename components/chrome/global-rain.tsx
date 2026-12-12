"use client"

import { useEffect, useRef } from "react"
import { sound } from "@/lib/sound"
import { isLite, prefersReducedMotion } from "@/lib/motion"

const RAIN_TARGET_GAIN = 0.16
const FADE_IN_SEC = 1.4
const FADE_OUT_SEC = 0.85

// Diagonal top-left -> bottom-right wind angle (~22 deg from vertical)
const BASE_ANGLE_RAD = (22 * Math.PI) / 180

type RainDrop = {
  x: number
  y: number
  len: number
  speed: number
  width: number
  alpha: number
  angle: number
  cos: number
  sin: number
  depth: 0 | 1 | 2 // 0 = far, 1 = mid, 2 = foreground
}

/**
 * Global subtle diagonal rain falling from top-left with a gentle,
 * Web Audio synthesized light-drizzle backsound synced to the global sound toggle.
 */
export function GlobalRain() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  // Visual subtle diagonal rain animation (top-left -> bottom-right)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (prefersReducedMotion()) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = window.innerWidth
    let h = window.innerHeight
    let rafId = 0
    let lastTime = performance.now()
    let paused = document.hidden

    // Smoothly adapt rain tint between dark and light sections (`data-tone`)
    let targetLightMix = document.documentElement.dataset.tone === "light" ? 1 : 0
    let lightMix = targetLightMix

    const toneObserver = new MutationObserver(() => {
      targetLightMix = document.documentElement.dataset.tone === "light" ? 1 : 0
    })
    toneObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-tone"],
    })

    const rand = (min: number, max: number) => min + Math.random() * (max - min)

    const createDrop = (initial = false): RainDrop => {
      const tier = Math.random()
      const depth: 0 | 1 | 2 = tier < 0.38 ? 0 : tier < 0.78 ? 1 : 2
      const angle = BASE_ANGLE_RAD + rand(-0.035, 0.035)
      const sin = Math.sin(angle)
      const cos = Math.cos(angle)
      const len =
        depth === 0 ? rand(44, 78) : depth === 1 ? rand(78, 128) : rand(125, 190)
      const speed =
        depth === 0 ? rand(480, 660) : depth === 1 ? rand(720, 980) : rand(1040, 1380) // px/sec
      const width =
        depth === 0 ? rand(0.9, 1.3) : depth === 1 ? rand(1.4, 1.95) : rand(2.1, 2.9)
      const alpha =
        depth === 0 ? rand(0.2, 0.32) : depth === 1 ? rand(0.34, 0.5) : rand(0.5, 0.74)

      let x = 0
      let y = 0

      if (initial) {
        // Scatter across viewport on initial mount
        x = rand(-w * 0.25, w * 1.05)
        y = rand(-h * 0.15, h * 1.05)
      } else {
        // Spawn along top edge (biased left) and left edge so rain clearly sweeps in from top-left
        const fromLeftEdge = Math.random() < 0.36
        if (fromLeftEdge) {
          x = rand(-len * sin - 28, -4)
          y = rand(-40, h * 0.85)
        } else {
          const u = Math.pow(Math.random(), 1.12)
          x = -w * 0.32 + u * (w * 1.36)
          y = rand(-len - 40, -8)
        }
      }

      return { x, y, len, speed, width, alpha, angle, cos, sin, depth }
    }

    const getDropCount = () => {
      if (isLite() || w < 768) return 75
      if (w < 1280) return 125
      return 170
    }

    let drops: RainDrop[] = []

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const desired = getDropCount()
      if (drops.length < desired) {
        while (drops.length < desired) drops.push(createDrop(true))
      } else if (drops.length > desired) {
        drops.length = desired
      }
    }

    resize()
    window.addEventListener("resize", resize, { passive: true })

    const draw = (now: number) => {
      if (paused) return
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now

      // Smoothly interpolate rain color when crossing dark <-> light chapters
      lightMix += (targetLightMix - lightMix) * Math.min(1, dt * 6)
      const r = Math.round(230 + (22 - 230) * lightMix)
      const g = Math.round(246 + (48 - 246) * lightMix)
      const b = Math.round(255 + (62 - 255) * lightMix)
      const toneAlphaBoost = 1 + lightMix * 0.14

      ctx.clearRect(0, 0, w, h)
      ctx.lineCap = "round"

      for (let i = 0; i < drops.length; i++) {
        const d = drops[i]
        d.x += d.sin * d.speed * dt
        d.y += d.cos * d.speed * dt

        // Respawn from top-left once completely past bottom or right edge
        if (d.y - d.len * d.cos > h + 24 || d.x - d.len * d.sin > w + 24) {
          drops[i] = createDrop(false)
          continue
        }

        // Soft bottom-edge dissolution while staying clearly visible from top-left entry
        const bottomFade = d.y > h * 0.88 ? Math.max(0, 1 - (d.y - h * 0.88) / (h * 0.18)) : 1
        const alpha = Math.min(0.88, d.alpha * toneAlphaBoost * bottomFade)
        if (alpha <= 0.01) continue

        const tailX = d.x - d.sin * d.len
        const tailY = d.y - d.cos * d.len

        const grad = ctx.createLinearGradient(tailX, tailY, d.x, d.y)
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`)
        grad.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, ${(alpha * 0.48).toFixed(4)})`)
        grad.addColorStop(0.78, `rgba(${r}, ${g}, ${b}, ${(alpha * 0.92).toFixed(4)})`)
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(4)})`)

        ctx.strokeStyle = grad
        ctx.lineWidth = d.width
        ctx.beginPath()
        ctx.moveTo(tailX, tailY)
        ctx.lineTo(d.x, d.y)
        ctx.stroke()

        // Subtle crisp head glint on foreground raindrops
        if (d.depth === 2) {
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(0.92, alpha * 1.1).toFixed(4)})`
          ctx.beginPath()
          ctx.arc(d.x, d.y, d.width * 0.58, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      rafId = requestAnimationFrame(draw)
    }

    const onVisibility = () => {
      paused = document.hidden
      if (!paused) {
        lastTime = performance.now()
        cancelAnimationFrame(rafId)
        rafId = requestAnimationFrame(draw)
      } else {
        cancelAnimationFrame(rafId)
      }
    }

    document.addEventListener("visibilitychange", onVisibility)
    rafId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(rafId)
      toneObserver.disconnect()
      window.removeEventListener("resize", resize)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [])

  // Subtle global rain backsound via Web Audio API (seamless stereo drizzle + soft micro-droplets)
  useEffect(() => {
    let ctx: AudioContext | null = null
    let masterGain: GainNode | null = null
    let dropletBus: GainNode | null = null
    let dropletTimer = 0
    let active = false
    let loaderDone = false
    let userMuted = false
    let syncingSound = false

    const rand = (min: number, max: number) => min + Math.random() * (max - min)

    const createSeamlessPinkRainBuffer = (audioCtx: AudioContext, seconds = 4): AudioBuffer => {
      const len = Math.floor(audioCtx.sampleRate * seconds)
      const fadeSamples = Math.floor(audioCtx.sampleRate * 0.25)
      const total = len + fadeSamples
      const buf = audioCtx.createBuffer(2, len, audioCtx.sampleRate)

      for (let ch = 0; ch < 2; ch++) {
        const raw = new Float32Array(total)
        let b0 = 0
        let b1 = 0
        let b2 = 0
        let b3 = 0
        let b4 = 0
        let b5 = 0
        let b6 = 0

        for (let i = 0; i < total; i++) {
          const white = Math.random() * 2 - 1
          b0 = 0.99886 * b0 + white * 0.0555179
          b1 = 0.99332 * b1 + white * 0.0750759
          b2 = 0.969 * b2 + white * 0.153852
          b3 = 0.8665 * b3 + white * 0.3104856
          b4 = 0.55 * b4 + white * 0.5329522
          b5 = -0.7616 * b5 - white * 0.016898
          const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.085
          b6 = white * 0.115926
          raw[i] = pink
        }

        const out = buf.getChannelData(ch)
        for (let i = 0; i < len; i++) {
          if (i < fadeSamples) {
            // Equal-power cosine crossfade between tail and head for a click-free infinite loop
            const t = i / fadeSamples
            const fadeIn = Math.sin(t * Math.PI * 0.5)
            const fadeOut = Math.cos(t * Math.PI * 0.5)
            out[i] = raw[i] * fadeIn + raw[len + i] * fadeOut
          } else {
            out[i] = raw[i]
          }
        }
      }

      return buf
    }

    const ensureAudioGraph = (): AudioContext | null => {
      if (ctx) return ctx
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return null

      const audioCtx = new AC()
      const master = audioCtx.createGain()
      master.gain.setValueAtTime(0.0001, audioCtx.currentTime)
      master.connect(audioCtx.destination)

      const rainBuffer = createSeamlessPinkRainBuffer(audioCtx, 4)

      // Layer 1: Warm soft drizzle bed (gently leaning left to mirror top-left rain)
      const bedSrc = audioCtx.createBufferSource()
      bedSrc.buffer = rainBuffer
      bedSrc.loop = true

      const bedHp = audioCtx.createBiquadFilter()
      bedHp.type = "highpass"
      bedHp.frequency.value = 520
      bedHp.Q.value = 0.65

      const bedLp = audioCtx.createBiquadFilter()
      bedLp.type = "lowpass"
      bedLp.frequency.value = 3200
      bedLp.Q.value = 0.7

      const bedBody = audioCtx.createBiquadFilter()
      bedBody.type = "peaking"
      bedBody.frequency.value = 1150
      bedBody.Q.value = 0.85
      bedBody.gain.value = 2.0

      const bedGain = audioCtx.createGain()
      bedGain.gain.value = 0.68

      const bedPan = audioCtx.createStereoPanner()
      bedPan.pan.value = -0.12

      // Subtle organic breeze swell modulating drizzle filter & volume
      const cutoffLfo = audioCtx.createOscillator()
      cutoffLfo.frequency.value = 0.085
      const cutoffLfoGain = audioCtx.createGain()
      cutoffLfoGain.gain.value = 380
      cutoffLfo.connect(cutoffLfoGain).connect(bedLp.frequency)
      cutoffLfo.start()

      const swellLfo = audioCtx.createOscillator()
      swellLfo.frequency.value = 0.12
      const swellLfoGain = audioCtx.createGain()
      swellLfoGain.gain.value = 0.09
      swellLfo.connect(swellLfoGain).connect(bedGain.gain)
      swellLfo.start()

      bedSrc
        .connect(bedHp)
        .connect(bedLp)
        .connect(bedBody)
        .connect(bedGain)
        .connect(bedPan)
        .connect(master)
      bedSrc.start(0)

      // Layer 2: Delicate silvery mist sheen (offset loop phase for extra stereo naturalness)
      const mistSrc = audioCtx.createBufferSource()
      mistSrc.buffer = rainBuffer
      mistSrc.loop = true

      const mistBp = audioCtx.createBiquadFilter()
      mistBp.type = "bandpass"
      mistBp.frequency.value = 2750
      mistBp.Q.value = 0.9

      const mistGain = audioCtx.createGain()
      mistGain.gain.value = 0.16

      mistSrc.connect(mistBp).connect(mistGain).connect(master)
      mistSrc.start(0, 1.7)

      // Layer 3: Bus for ultra-soft intermittent water droplets
      const dropsOut = audioCtx.createGain()
      dropsOut.gain.value = 0.55
      dropsOut.connect(master)

      ctx = audioCtx
      masterGain = master
      dropletBus = dropsOut
      return audioCtx
    }

    const playMicroDroplet = (audioCtx: AudioContext, at: number) => {
      if (!dropletBus) return
      const panner = audioCtx.createStereoPanner()
      panner.pan.value = rand(-0.72, 0.48)
      panner.connect(dropletBus)

      const osc = audioCtx.createOscillator()
      const env = audioCtx.createGain()
      const filter = audioCtx.createBiquadFilter()

      const dur = rand(0.018, 0.036)
      const fStart = rand(1750, 3400)
      const fEnd = fStart * rand(0.62, 0.84)

      osc.type = "sine"
      osc.frequency.setValueAtTime(fStart, at)
      osc.frequency.exponentialRampToValueAtTime(fEnd, at + dur)

      filter.type = "bandpass"
      filter.frequency.value = fStart * 0.9
      filter.Q.value = 2.4

      const peak = rand(0.028, 0.068)
      env.gain.setValueAtTime(0.0001, at)
      env.gain.linearRampToValueAtTime(peak, at + 0.004)
      env.gain.exponentialRampToValueAtTime(0.0001, at + dur)

      osc.connect(filter).connect(env).connect(panner)
      osc.onended = () => {
        osc.disconnect()
        filter.disconnect()
        env.disconnect()
        panner.disconnect()
      }
      osc.start(at)
      osc.stop(at + dur + 0.01)
    }

    const scheduleDroplet = () => {
      if (dropletTimer) {
        window.clearTimeout(dropletTimer)
        dropletTimer = 0
      }
      if (!active) return

      dropletTimer = window.setTimeout(() => {
        if (!active) return
        if (ctx && ctx.state === "running" && !document.hidden) {
          const now = ctx.currentTime + 0.02
          playMicroDroplet(ctx, now)
          // Occasional soft double-drip
          if (Math.random() < 0.28) {
            playMicroDroplet(ctx, now + rand(0.055, 0.14))
          }
        }
        scheduleDroplet()
      }, rand(240, 760))
    }

    const fadeGain = (target: number, durationSec: number) => {
      if (!ctx || !masterGain) return
      const now = ctx.currentTime
      masterGain.gain.cancelScheduledValues(now)
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now)
      masterGain.gain.linearRampToValueAtTime(Math.max(0.0001, target), now + durationSec)
    }

    const isLoaderDone = () => {
      if (loaderDone) return true
      try {
        if (sessionStorage.getItem("pdh-2027-entered") === "1") {
          loaderDone = true
          return true
        }
      } catch {}
      if (!document.getElementById("neural-loader")) {
        loaderDone = true
        return true
      }
      return false
    }

    const startRainAudio = () => {
      if (!isLoaderDone() || userMuted) return
      const audioCtx = ensureAudioGraph()
      if (!audioCtx) return

      const activate = () => {
        if (audioCtx.state !== "running") return
        if (!isLoaderDone() || userMuted) return

        if (!sound.isOn()) {
          syncingSound = true
          sound.setOn(true)
          syncingSound = false
        }

        const wasActive = active
        active = true
        fadeGain(RAIN_TARGET_GAIN, FADE_IN_SEC)
        if (!wasActive) {
          scheduleDroplet()
        }
      }

      if (audioCtx.state === "running") {
        activate()
      } else {
        void audioCtx.resume().then(activate).catch(() => {})
      }
    }

    const stopRainAudio = () => {
      if (dropletTimer) {
        window.clearTimeout(dropletTimer)
        dropletTimer = 0
      }
      if (!active) return
      active = false
      fadeGain(0.0001, FADE_OUT_SEC)
    }

    const onLoaderDone = () => {
      loaderDone = true
      if (!userMuted) {
        startRainAudio()
      }
    }

    const onUserGesture = () => {
      if (isLoaderDone() && !userMuted && !active) {
        startRainAudio()
      }
    }

    const unsubscribeSound = sound.subscribe((isOn) => {
      if (syncingSound) return
      if (!isOn) {
        userMuted = true
        stopRainAudio()
      } else {
        userMuted = false
        const audioCtx = ensureAudioGraph()
        if (audioCtx && audioCtx.state === "suspended") {
          void audioCtx.resume()
        }
        if (isLoaderDone()) {
          startRainAudio()
        }
      }
    })

    // Start immediately if loader was already dismissed (e.g. direct navigation to a blog post)
    if (isLoaderDone() && !userMuted) {
      startRainAudio()
    }

    window.addEventListener("pdh:loader-done", onLoaderDone)
    window.addEventListener("pointerdown", onUserGesture, { passive: true })
    window.addEventListener("click", onUserGesture, { passive: true })
    window.addEventListener("keydown", onUserGesture, { passive: true })
    window.addEventListener("touchstart", onUserGesture, { passive: true })

    return () => {
      if (dropletTimer) window.clearTimeout(dropletTimer)
      active = false
      unsubscribeSound()
      window.removeEventListener("pdh:loader-done", onLoaderDone)
      window.removeEventListener("pointerdown", onUserGesture)
      window.removeEventListener("click", onUserGesture)
      window.removeEventListener("keydown", onUserGesture)
      window.removeEventListener("touchstart", onUserGesture)
      if (ctx) {
        void ctx.close()
        ctx = null
      }
      masterGain = null
      dropletBus = null
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[38] h-full w-full select-none"
    />
  )
}
