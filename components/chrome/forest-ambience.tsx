"use client"

import { useEffect, useRef } from "react"
import { sound } from "@/lib/sound"

const TARGET_GAIN = 0.55
const FADE_IN_SEC = 1.1
const FADE_OUT_SEC = 0.9

type ForestAmbienceProps = {
  endSectionId?: string
}

/**
 * Cheerful tropical forest birdsong & gentle canopy breeze synthesised live via Web Audio API.
 * Plays from the opening forest section (`#intro`) through `endSectionId` (default `#foreword`),
 * smoothly fading out as the user scrolls past into `#sight`, and fading back in when scrolling up.
 */
export function ForestAmbience({ endSectionId = "foreword" }: ForestAmbienceProps) {
  const ctxRef = useRef<AudioContext | null>(null)
  const masterGainRef = useRef<GainNode | null>(null)
  const dryBusRef = useRef<GainNode | null>(null)
  const wetBusRef = useRef<GainNode | null>(null)
  const timerRef = useRef<number>(0)
  const activeRef = useRef<boolean>(false)
  const inZoneRef = useRef<boolean>(true)
  const loaderDoneRef = useRef<boolean>(false)
  const userMutedRef = useRef<boolean>(false)
  const syncingSoundRef = useRef<boolean>(false)

  useEffect(() => {
    const rand = (min: number, max: number) => min + Math.random() * (max - min)
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]

    const ensureAudioGraph = (): AudioContext | null => {
      if (ctxRef.current) return ctxRef.current
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return null

      const ctx = new AC()
      const master = ctx.createGain()
      master.gain.setValueAtTime(0.0001, ctx.currentTime)
      master.connect(ctx.destination)

      const dryBus = ctx.createGain()
      dryBus.gain.value = 0.9
      dryBus.connect(master)

      // Soft forest canopy echo so bird calls feel spacious and natural
      const wetBus = ctx.createGain()
      wetBus.gain.value = 0.28

      const delayL = ctx.createDelay(1.0)
      delayL.delayTime.value = 0.19
      const delayR = ctx.createDelay(1.0)
      delayR.delayTime.value = 0.31

      const fbL = ctx.createGain()
      fbL.gain.value = 0.22
      const fbR = ctx.createGain()
      fbR.gain.value = 0.2

      const echoFilter = ctx.createBiquadFilter()
      echoFilter.type = "lowpass"
      echoFilter.frequency.value = 2600

      const panL = ctx.createStereoPanner()
      panL.pan.value = -0.55
      const panR = ctx.createStereoPanner()
      panR.pan.value = 0.55

      wetBus.connect(echoFilter)
      echoFilter.connect(delayL)
      echoFilter.connect(delayR)
      delayL.connect(fbL).connect(delayR)
      delayR.connect(fbR).connect(delayL)
      delayL.connect(panL).connect(master)
      delayR.connect(panR).connect(master)

      // Gentle morning forest breeze through leaves (very subtle filtered noise)
      const noiseLen = ctx.sampleRate * 3
      const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate)
      const data = noiseBuf.getChannelData(0)
      let b0 = 0
      let b1 = 0
      let b2 = 0
      for (let i = 0; i < noiseLen; i++) {
        const white = Math.random() * 2 - 1
        b0 = 0.997 * b0 + white * 0.029
        b1 = 0.985 * b1 + white * 0.032
        b2 = 0.95 * b2 + white * 0.048
        data[i] = (b0 + b1 + b2) * 0.6
      }

      const breezeSrc = ctx.createBufferSource()
      breezeSrc.buffer = noiseBuf
      breezeSrc.loop = true

      const breezeFilter = ctx.createBiquadFilter()
      breezeFilter.type = "bandpass"
      breezeFilter.frequency.value = 680
      breezeFilter.Q.value = 0.7

      const breezeGain = ctx.createGain()
      breezeGain.gain.value = 0.032

      // Slow organic swell on the breeze
      const breezeLfo = ctx.createOscillator()
      breezeLfo.frequency.value = 0.13
      const breezeLfoGain = ctx.createGain()
      breezeLfoGain.gain.value = 0.014
      breezeLfo.connect(breezeLfoGain).connect(breezeGain.gain)
      breezeLfo.start()

      breezeSrc.connect(breezeFilter).connect(breezeGain).connect(master)
      breezeSrc.start()

      ctxRef.current = ctx
      masterGainRef.current = master
      dryBusRef.current = dryBus
      wetBusRef.current = wetBus
      return ctx
    }

    const createBirdVoice = (ctx: AudioContext, pan: number) => {
      const panner = ctx.createStereoPanner()
      panner.pan.value = Math.max(-0.85, Math.min(0.85, pan))
      if (dryBusRef.current) panner.connect(dryBusRef.current)
      if (wetBusRef.current) panner.connect(wetBusRef.current)
      return panner
    }

    /** 1. Cheerful morning songbird chirp-chirp (upward sweet slurs) */
    const playSongbirdChirp = (ctx: AudioContext, startAt: number, pan: number) => {
      const out = createBirdVoice(ctx, pan)
      const repeats = Math.random() < 0.65 ? 2 : 3
      const base = rand(2350, 3250)

      for (let i = 0; i < repeats; i++) {
        const t = startAt + i * rand(0.11, 0.15)
        const dur = rand(0.075, 0.115)

        const osc = ctx.createOscillator()
        const harm = ctx.createOscillator()
        const vib = ctx.createOscillator()
        const vibGain = ctx.createGain()
        const env = ctx.createGain()
        const harmGain = ctx.createGain()

        osc.type = "sine"
        harm.type = "sine"
        const f0 = base * (1 + i * 0.06)
        const fPeak = f0 * rand(1.28, 1.48)
        const fEnd = f0 * rand(1.08, 1.2)

        osc.frequency.setValueAtTime(f0, t)
        osc.frequency.exponentialRampToValueAtTime(fPeak, t + dur * 0.55)
        osc.frequency.exponentialRampToValueAtTime(fEnd, t + dur)

        harm.frequency.setValueAtTime(f0 * 2, t)
        harm.frequency.exponentialRampToValueAtTime(fPeak * 2, t + dur * 0.55)
        harm.frequency.exponentialRampToValueAtTime(fEnd * 2, t + dur)

        vib.frequency.value = rand(32, 46)
        vibGain.gain.value = rand(45, 95)
        vib.connect(vibGain).connect(osc.frequency)

        harmGain.gain.value = 0.12
        const peak = rand(0.11, 0.17)
        env.gain.setValueAtTime(0.0001, t)
        env.gain.linearRampToValueAtTime(peak, t + 0.014)
        env.gain.exponentialRampToValueAtTime(0.0001, t + dur)

        osc.connect(env)
        harm.connect(harmGain).connect(env)
        env.connect(out)

        osc.start(t)
        harm.start(t)
        vib.start(t)
        osc.stop(t + dur + 0.02)
        harm.stop(t + dur + 0.02)
        vib.stop(t + dur + 0.02)
      }
    }

    /** 2. Joyful tropical whistle melody (bright major-pentatonic phrase) */
    const playJoyfulWhistle = (ctx: AudioContext, startAt: number, pan: number) => {
      const out = createBirdVoice(ctx, pan)
      const root = rand(2100, 2700)
      const patterns = [
        [1, 1.25, 1.5, 1.33],
        [1, 1.125, 1.5, 1.66],
        [1.25, 1.5, 1.25, 1.875],
      ]
      const ratios = pick(patterns)

      let cursor = startAt
      ratios.forEach((ratio, idx) => {
        const dur = idx === ratios.length - 1 ? rand(0.14, 0.2) : rand(0.085, 0.12)
        const osc = ctx.createOscillator()
        const env = ctx.createGain()

        osc.type = "sine"
        const f = root * ratio
        osc.frequency.setValueAtTime(f * 0.94, cursor)
        osc.frequency.exponentialRampToValueAtTime(f * 1.04, cursor + dur * 0.45)
        osc.frequency.exponentialRampToValueAtTime(f * 0.98, cursor + dur)

        const peak = rand(0.1, 0.15)
        env.gain.setValueAtTime(0.0001, cursor)
        env.gain.linearRampToValueAtTime(peak, cursor + 0.016)
        env.gain.exponentialRampToValueAtTime(0.0001, cursor + dur)

        osc.connect(env).connect(out)
        osc.start(cursor)
        osc.stop(cursor + dur + 0.02)
        cursor += dur + rand(0.02, 0.05)
      })
    }

    /** 3. Playful forest warble / trill */
    const playPlayfulTrill = (ctx: AudioContext, startAt: number, pan: number) => {
      const out = createBirdVoice(ctx, pan)
      const dur = rand(0.24, 0.38)
      const osc = ctx.createOscillator()
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      const env = ctx.createGain()

      const base = rand(2900, 3900)
      osc.type = "sine"
      osc.frequency.setValueAtTime(base, startAt)
      osc.frequency.exponentialRampToValueAtTime(base * rand(1.06, 1.18), startAt + dur * 0.7)
      osc.frequency.exponentialRampToValueAtTime(base * 0.96, startAt + dur)

      lfo.type = "sine"
      lfo.frequency.value = rand(18, 28)
      lfoGain.gain.value = rand(220, 380)
      lfo.connect(lfoGain).connect(osc.frequency)

      const peak = rand(0.085, 0.13)
      env.gain.setValueAtTime(0.0001, startAt)
      env.gain.linearRampToValueAtTime(peak, startAt + 0.03)
      env.gain.setValueAtTime(peak * 0.85, startAt + dur * 0.65)
      env.gain.exponentialRampToValueAtTime(0.0001, startAt + dur)

      osc.connect(env).connect(out)
      osc.start(startAt)
      lfo.start(startAt)
      osc.stop(startAt + dur + 0.02)
      lfo.stop(startAt + dur + 0.02)
    }

    /** 4. Gentle distant canopy call for depth */
    const playDistantCall = (ctx: AudioContext, startAt: number, pan: number) => {
      const out = createBirdVoice(ctx, pan)
      const notes = [rand(1450, 1750), rand(1180, 1380)]
      notes.forEach((f, i) => {
        const t = startAt + i * 0.24
        const dur = i === 0 ? 0.16 : 0.24
        const osc = ctx.createOscillator()
        const env = ctx.createGain()
        osc.type = "sine"
        osc.frequency.setValueAtTime(f * 1.03, t)
        osc.frequency.exponentialRampToValueAtTime(f * 0.97, t + dur)

        env.gain.setValueAtTime(0.0001, t)
        env.gain.linearRampToValueAtTime(0.075, t + 0.03)
        env.gain.exponentialRampToValueAtTime(0.0001, t + dur)

        osc.connect(env).connect(out)
        osc.start(t)
        osc.stop(t + dur + 0.02)
      })
    }

    const scheduleNextChirp = (immediate = false) => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current)
        timerRef.current = 0
      }
      if (!activeRef.current) return

      const delayMs = immediate ? rand(120, 320) : rand(420, 1450)
      timerRef.current = window.setTimeout(() => {
        if (!activeRef.current) return
        const ctx = ctxRef.current
        if (!ctx || ctx.state !== "running") return

        const now = ctx.currentTime + 0.03
        const pan = rand(-0.78, 0.78)
        const r = Math.random()

        if (r < 0.42) {
          playSongbirdChirp(ctx, now, pan)
        } else if (r < 0.72) {
          playJoyfulWhistle(ctx, now, pan)
        } else if (r < 0.9) {
          playPlayfulTrill(ctx, now, pan)
        } else {
          playDistantCall(ctx, now, pan)
        }

        // Occasional cheerful call-and-response from another bird across the canopy
        if (Math.random() < 0.36) {
          const replyPan = pan > 0 ? rand(-0.75, -0.15) : rand(0.15, 0.75)
          const replyAt = now + rand(0.28, 0.55)
          if (Math.random() < 0.6) {
            playSongbirdChirp(ctx, replyAt, replyPan)
          } else {
            playPlayfulTrill(ctx, replyAt, replyPan)
          }
        }

        scheduleNextChirp(false)
      }, delayMs)
    }

    const fadeGain = (target: number, durationSec: number) => {
      const ctx = ctxRef.current
      const master = masterGainRef.current
      if (!ctx || !master) return
      const now = ctx.currentTime
      master.gain.cancelScheduledValues(now)
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now)
      master.gain.linearRampToValueAtTime(Math.max(0.0001, target), now + durationSec)
    }

    const isLoaderDone = () => {
      if (loaderDoneRef.current) return true
      try {
        if (sessionStorage.getItem("pdh-2027-entered") === "1") {
          loaderDoneRef.current = true
          return true
        }
      } catch {}
      if (!document.getElementById("neural-loader")) {
        loaderDoneRef.current = true
        return true
      }
      return false
    }

    const startAmbience = () => {
      if (!inZoneRef.current || !isLoaderDone() || userMutedRef.current) return
      const ctx = ensureAudioGraph()
      if (!ctx) return

      const activate = () => {
        if (ctx.state !== "running") return
        if (!inZoneRef.current || !isLoaderDone() || userMutedRef.current) return

        if (!sound.isOn()) {
          syncingSoundRef.current = true
          sound.setOn(true)
          syncingSoundRef.current = false
        }

        const wasActive = activeRef.current
        activeRef.current = true
        fadeGain(TARGET_GAIN, FADE_IN_SEC)
        if (!wasActive) {
          scheduleNextChirp(true)
        }
      }

      if (ctx.state === "running") {
        activate()
      } else {
        void ctx.resume().then(activate).catch(() => {})
      }
    }

    const stopAmbience = () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current)
        timerRef.current = 0
      }
      if (!activeRef.current) return
      activeRef.current = false
      fadeGain(0.0001, FADE_OUT_SEC)
    }

    const checkZone = () => {
      const section = document.getElementById(endSectionId)
      if (!section) return

      const rect = section.getBoundingClientRect()
      const vh = window.innerHeight
      // Active from the top of the page through `endSectionId`; fades out once scrolled past it
      const threshold = inZoneRef.current ? vh * 0.45 : vh * 0.55
      const nextInZone = rect.bottom > threshold

      if (nextInZone === inZoneRef.current && (nextInZone === activeRef.current || userMutedRef.current)) {
        return
      }
      inZoneRef.current = nextInZone

      if (nextInZone && isLoaderDone() && !userMutedRef.current) {
        startAmbience()
      } else {
        stopAmbience()
      }
    }

    const onLoaderDone = () => {
      loaderDoneRef.current = true
      checkZone()
    }

    const onUserGesture = () => {
      if (inZoneRef.current && isLoaderDone() && !userMutedRef.current && !activeRef.current) {
        startAmbience()
      }
    }

    const unsubscribeSound = sound.subscribe((isOn) => {
      if (syncingSoundRef.current) return
      if (!isOn) {
        userMutedRef.current = true
        stopAmbience()
      } else {
        userMutedRef.current = false
        // Unlock AudioContext synchronously during user gesture (e.g. "Enter with sound" click)
        const ctx = ensureAudioGraph()
        if (ctx && ctx.state === "suspended") {
          void ctx.resume()
        }
        if (inZoneRef.current && isLoaderDone()) {
          startAmbience()
        }
      }
    })

    checkZone()
    window.addEventListener("scroll", checkZone, { passive: true })
    window.addEventListener("resize", checkZone, { passive: true })
    window.addEventListener("pdh:loader-done", onLoaderDone)
    window.addEventListener("pointerdown", onUserGesture, { passive: true })
    window.addEventListener("click", onUserGesture, { passive: true })
    window.addEventListener("keydown", onUserGesture, { passive: true })
    window.addEventListener("touchstart", onUserGesture, { passive: true })

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
      activeRef.current = false
      unsubscribeSound()
      window.removeEventListener("scroll", checkZone)
      window.removeEventListener("resize", checkZone)
      window.removeEventListener("pdh:loader-done", onLoaderDone)
      window.removeEventListener("pointerdown", onUserGesture)
      window.removeEventListener("click", onUserGesture)
      window.removeEventListener("keydown", onUserGesture)
      window.removeEventListener("touchstart", onUserGesture)
      if (ctxRef.current) {
        void ctxRef.current.close()
        ctxRef.current = null
      }
      masterGainRef.current = null
      dryBusRef.current = null
      wetBusRef.current = null
    }
  }, [endSectionId])

  return null
}
