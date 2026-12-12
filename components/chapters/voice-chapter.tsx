"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { skills, t, ui } from "@/content/portfolio"
import { useLocale } from "@/components/chrome/locale-context"
import { sound } from "@/lib/sound"
import { prefersReducedMotion } from "@/lib/motion"

// Luminous major-pentatonic / Lydian frequencies (Hz) for the 12 glass keys
const FREQS = [261.63, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 739.99, 783.99]
const KEYS = ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'", "\\"]
const KEY_LABELS = ["A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "\\"]

interface FloatProfile {
  x: number
  y: number
  rot: number
  scale: number
  ampX: number
  ampY: number
  ampRot: number
  freq: number
  phase: number
  delay: number
}

// Deterministic zero-gravity float choreography for the 12 glass synth cards
const CARD_FLOAT_PROFILES: FloatProfile[] = [
  { x: -42, y: -58, rot: -11, scale: 0.9, ampX: 9, ampY: 15, ampRot: 3.2, freq: 1.05, phase: 0.2, delay: 0.0 },
  { x: -18, y: 46, rot: 8.5, scale: 0.92, ampX: 7, ampY: 13, ampRot: 2.8, freq: 0.92, phase: 1.4, delay: 0.04 },
  { x: 14, y: -66, rot: -7.5, scale: 0.89, ampX: 10, ampY: 16, ampRot: 3.5, freq: 1.18, phase: 2.5, delay: 0.08 },
  { x: -12, y: 54, rot: 12, scale: 0.91, ampX: 8, ampY: 14, ampRot: 3.0, freq: 0.88, phase: 3.7, delay: 0.12 },
  { x: 26, y: -48, rot: -9.5, scale: 0.9, ampX: 9, ampY: 15, ampRot: 3.4, freq: 1.12, phase: 4.9, delay: 0.16 },
  { x: 44, y: 42, rot: 10.5, scale: 0.92, ampX: 8, ampY: 13, ampRot: 2.9, freq: 0.96, phase: 5.8, delay: 0.2 },
  { x: -46, y: 52, rot: 9.5, scale: 0.91, ampX: 10, ampY: 14, ampRot: 3.1, freq: 1.08, phase: 0.9, delay: 0.06 },
  { x: -16, y: -52, rot: -12.5, scale: 0.89, ampX: 8, ampY: 16, ampRot: 3.6, freq: 0.94, phase: 2.1, delay: 0.1 },
  { x: 16, y: 62, rot: 7.8, scale: 0.92, ampX: 9, ampY: 13, ampRot: 2.7, freq: 1.22, phase: 3.2, delay: 0.14 },
  { x: -10, y: -60, rot: -8.8, scale: 0.9, ampX: 7, ampY: 15, ampRot: 3.3, freq: 0.9, phase: 4.4, delay: 0.18 },
  { x: 24, y: 48, rot: 11.2, scale: 0.91, ampX: 9, ampY: 14, ampRot: 3.0, freq: 1.15, phase: 5.3, delay: 0.22 },
  { x: 46, y: -54, rot: -10.2, scale: 0.89, ampX: 8, ampY: 16, ampRot: 3.4, freq: 1.02, phase: 1.8, delay: 0.26 },
]

const FIGURE_FLOAT_PROFILE: FloatProfile = {
  x: -14,
  y: -24,
  rot: -2.4,
  scale: 0.96,
  ampX: 5,
  ampY: 10,
  ampRot: 1.1,
  freq: 0.78,
  phase: 0.6,
  delay: 0.02,
}

export function VoiceChapter() {
  const { locale } = useLocale()
  const [active, setActive] = useState<number>(0)
  const [pulse, setPulse] = useState<number>(0)
  const sectionRef = useRef<HTMLElement>(null)
  const deckRef = useRef<HTMLDivElement>(null)
  const figureCardRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])

  const play = useCallback((idx: number) => {
    setActive(idx)
    setPulse((p) => p + 1)
    sound.note(FREQS[idx % FREQS.length], true, 1.5)
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Ignore while typing in inputs/textareas
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return
      const idx = KEYS.indexOf(e.key.toLowerCase())
      if (idx !== -1 && idx < skills.length) {
        play(idx)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [play])

  // Smooth zero-gravity floating cards when out of full view, gliding cleanly into the synth grid in full view
  useEffect(() => {
    if (prefersReducedMotion()) return
    const section = sectionRef.current
    const deck = deckRef.current
    if (!section || !deck) return

    const evaluateFullView = (currentlyFull: boolean) => {
      const vh = window.innerHeight
      const sRect = section.getBoundingClientRect()
      const dRect = deck.getBoundingClientRect()

      const visibleSection = Math.max(0, Math.min(sRect.bottom, vh) - Math.max(sRect.top, 0))
      const sectionCoverage = visibleSection / Math.max(1, Math.min(vh, sRect.height))

      const visibleDeck = Math.max(0, Math.min(dRect.bottom, vh) - Math.max(dRect.top, 0))
      const deckCoverage = visibleDeck / Math.max(1, Math.min(vh, dRect.height))

      const pad = currentlyFull ? -24 : 16
      const deckFitsViewport = dRect.height <= vh - 32
      const deckInFrame = deckFitsViewport
        ? dRect.top >= pad && dRect.bottom <= vh - pad
        : deckCoverage >= (currentlyFull ? 0.72 : 0.85)

      const minSectionCoverage = currentlyFull ? 0.48 : 0.65
      return deckInFrame && sectionCoverage >= minSectionCoverage
    }

    type CardState = {
      x: number
      y: number
      rot: number
      scaleX: number
      scaleY: number
      opacity: number
      settling: boolean
      settled: boolean
      settleTime: number
      startX: number
      startY: number
      startRot: number
      startScaleX: number
      startScaleY: number
      startOpacity: number
    }

    const FULL_VIEW_SETTLE_DELAY = 0 // seconds to keep floating in full view before settling neatly
    const CARD_STAGGER = 0.22 // seconds between each card settling 1-by-1
    const FLIGHT_DURATION = 0.34 // seconds for each card to glide into its slot
    const BOUNCE_DURATION = 0.62 // seconds for the rubber bounce upon landing
    const count = skills.length
    let isFullView = evaluateFullView(false)
    let fullViewElapsed = 0
    let allSettled = false
    let nearViewport = false
    let raf = 0
    let time = 0
    let lastNow = performance.now()
    let disposed = false

    const getSpreadScale = () => (window.innerWidth < 640 ? 0.48 : window.innerWidth < 1024 ? 0.72 : 1)

    const makeInitialState = (profile: FloatProfile, spread: number): CardState => ({
      x: profile.x * spread,
      y: profile.y * spread,
      rot: profile.rot,
      scaleX: profile.scale,
      scaleY: profile.scale,
      opacity: 0.82,
      settling: false,
      settled: false,
      settleTime: 0,
      startX: 0,
      startY: 0,
      startRot: 0,
      startScaleX: 1,
      startScaleY: 1,
      startOpacity: 1,
    })

    const initialSpread = getSpreadScale()
    const cardStates: CardState[] = Array.from({ length: count }, (_, i) =>
      makeInitialState(CARD_FLOAT_PROFILES[i % CARD_FLOAT_PROFILES.length], initialSpread),
    )
    const figureState: CardState = makeInitialState(FIGURE_FLOAT_PROFILE, initialSpread)

    const applyTransform = (el: HTMLElement | null, s: CardState, settled: boolean) => {
      if (!el) return
      if (settled) {
        el.style.transform = ""
        el.style.opacity = ""
        el.style.willChange = ""
        return
      }
      el.style.willChange = "transform, opacity"
      el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotate(${s.rot.toFixed(2)}deg) scale(${s.scaleX.toFixed(4)}, ${s.scaleY.toFixed(4)})`
      el.style.opacity = s.opacity.toFixed(3)
    }

    // Apply initial floating pose immediately so there is no flash of settled cards
    for (let i = 0; i < count; i++) {
      applyTransform(cardRefs.current[i], cardStates[i], false)
    }
    applyTransform(figureCardRef.current, figureState, false)

    const stepItem = (
      el: HTMLElement | null,
      state: CardState,
      profile: FloatProfile,
      spread: number,
      dt: number,
      floatAlpha: number,
      cardShouldSettle: boolean,
      useRubberBounce: boolean,
    ): boolean => {
      if (!cardShouldSettle) {
        state.settling = false
        state.settled = false
        state.settleTime = 0

        const driftX = Math.sin(time * profile.freq + profile.phase) * profile.ampX * spread
        const driftY = Math.cos(time * profile.freq * 0.82 + profile.phase * 1.25) * profile.ampY * spread
        const driftRot = Math.sin(time * profile.freq * 0.68 + profile.phase * 0.9) * profile.ampRot

        const goalX = profile.x * spread + driftX
        const goalY = profile.y * spread + driftY
        const goalRot = profile.rot + driftRot

        state.x += (goalX - state.x) * floatAlpha
        state.y += (goalY - state.y) * floatAlpha
        state.rot += (goalRot - state.rot) * floatAlpha
        state.scaleX += (profile.scale - state.scaleX) * floatAlpha
        state.scaleY += (profile.scale - state.scaleY) * floatAlpha
        state.opacity += (0.82 - state.opacity) * floatAlpha

        applyTransform(el, state, false)
        return false
      }

      if (state.settled) {
        return true
      }

      // Capture exact live floating pose when this card's 1-by-1 turn begins (zero jump)
      if (!state.settling) {
        state.settling = true
        state.settleTime = 0
        state.startX = state.x
        state.startY = state.y
        state.startRot = state.rot
        state.startScaleX = state.scaleX
        state.startScaleY = state.scaleY
        state.startOpacity = state.opacity
      }

      state.settleTime += dt
      const totalDuration = useRubberBounce ? FLIGHT_DURATION + BOUNCE_DURATION : FLIGHT_DURATION + 0.12

      if (state.settleTime >= totalDuration) {
        state.x = 0
        state.y = 0
        state.rot = 0
        state.scaleX = 1
        state.scaleY = 1
        state.opacity = 1
        state.settled = true
        applyTransform(el, state, true)
        return true
      }

      // Smooth cubic glide from floating pose into the exact grid slot
      const flightT = Math.min(1, state.settleTime / FLIGHT_DURATION)
      const eased = 1 - Math.pow(1 - flightT, 3)

      const baseX = state.startX * (1 - eased)
      const baseY = state.startY * (1 - eased)
      const baseRot = state.startRot * (1 - eased)
      const baseScaleX = state.startScaleX + (1 - state.startScaleX) * eased
      const baseScaleY = state.startScaleY + (1 - state.startScaleY) * eased
      state.opacity = state.startOpacity + (1 - state.startOpacity) * eased

      // Tactile rubber squash-and-stretch bounce right as the card lands in its slot
      const bounceStart = FLIGHT_DURATION * 0.78
      if (useRubberBounce && state.settleTime >= bounceStart) {
        const bt = state.settleTime - bounceStart
        const decay = Math.exp(-6.2 * bt)
        const squash = Math.sin(bt * Math.PI * 4.2)

        state.x = baseX
        state.y = baseY + 6.5 * decay * squash
        state.rot = baseRot + 2.2 * decay * Math.sin(bt * Math.PI * 3.4)
        state.scaleX = baseScaleX + 0.14 * decay * squash
        state.scaleY = baseScaleY - 0.13 * decay * squash
      } else {
        state.x = baseX
        state.y = baseY
        state.rot = baseRot
        state.scaleX = baseScaleX
        state.scaleY = baseScaleY
      }

      applyTransform(el, state, false)
      return false
    }

    const tick = (now: number) => {
      if (disposed || !nearViewport) {
        raf = 0
        return
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000))
      lastNow = now
      time += dt

      isFullView = evaluateFullView(isFullView)
      if (isFullView) {
        fullViewElapsed += dt
      } else {
        fullViewElapsed = 0
      }

      const settleClock = isFullView ? fullViewElapsed - FULL_VIEW_SETTLE_DELAY : -1
      const floatAlpha = 1 - Math.exp(-4.2 * dt)
      const spread = getSpreadScale()

      let allRested = stepItem(
        figureCardRef.current,
        figureState,
        FIGURE_FLOAT_PROFILE,
        spread,
        dt,
        floatAlpha,
        settleClock >= 0,
        false,
      )
      for (let i = 0; i < count; i++) {
        const cardTurnReady = settleClock >= i * CARD_STAGGER
        const rested = stepItem(
          cardRefs.current[i],
          cardStates[i],
          CARD_FLOAT_PROFILES[i % CARD_FLOAT_PROFILES.length],
          spread,
          dt,
          floatAlpha,
          cardTurnReady,
          true,
        )
        if (!rested) allRested = false
      }

      allSettled = allRested

      // Pause rAF loop once all cards have settled cleanly in full view (0% idle CPU)
      if (allRested) {
        raf = 0
        return
      }

      raf = requestAnimationFrame(tick)
    }

    const wake = () => {
      if (disposed || !nearViewport || raf) return
      const nextFull = evaluateFullView(isFullView)
      if (!nextFull) {
        fullViewElapsed = 0
        allSettled = false
      }
      if (nextFull !== isFullView || !nextFull || !allSettled) {
        isFullView = nextFull
        lastNow = performance.now()
        raf = requestAnimationFrame(tick)
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        nearViewport = entries[0]?.isIntersecting ?? false
        if (nearViewport) {
          wake()
        } else if (raf) {
          cancelAnimationFrame(raf)
          raf = 0
        }
      },
      { rootMargin: "240px" },
    )
    io.observe(section)

    window.addEventListener("scroll", wake, { passive: true })
    window.addEventListener("resize", wake, { passive: true })

    return () => {
      disposed = true
      if (raf) cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener("scroll", wake)
      window.removeEventListener("resize", wake)
      // Clean up inline styles on unmount
      applyTransform(figureCardRef.current, figureState, true)
      for (let i = 0; i < count; i++) {
        applyTransform(cardRefs.current[i], cardStates[i], true)
      }
    }
  }, [])

  const current = skills[active] ?? skills[0]

  return (
    <section
      id="voice"
      ref={sectionRef}
      data-tone="dark"
      className="relative bg-[#0b0706] text-[#f5f0e8] py-28 md:py-40 px-6 md:px-14 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-8 mb-14">
          <div>
            <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase text-[#a89d91] mb-4">
              <span className="text-[#5ef2ff]">04</span>
              <span className="w-8 h-px bg-white/20" />
              <span>{locale === "en" ? "Chapter 04 · Voice" : "Bab 04 · Suara"}</span>
            </div>
            <h2 className="font-serif text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[0.98] tracking-[-0.02em]">
              {locale === "en" ? "The Skill Synth" : "Instrumen Keahlian"}
            </h2>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#a89d91]">
            {t(ui.synthHint, locale)}
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Iridescent Glass Figure visual */}
          <div className="lg:col-span-5 relative">
            <div
              ref={figureCardRef}
              className="relative aspect-[3/4] max-w-md mx-auto rounded-3xl overflow-hidden bg-[#140e0c] border border-white/10"
            >
              <Image
                src="/images/glass-figure.jpg"
                alt="Iridescent glass figure reaching toward a glowing pearl orb"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover transition-transform duration-700"
                style={{ transform: `scale(${1 + (pulse % 2) * 0.015})` }}
              />
              {/* Sound wave aura reacting on note strike */}
              <div
                key={pulse}
                className="pointer-events-none absolute inset-0 rounded-3xl border border-[#5ef2ff]/40 animate-ping"
                style={{ animationIterationCount: 1, animationDuration: "700ms" }}
              />
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
                <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#5ef2ff]">
                  {current.group} · {Math.round(FREQS[active])} Hz
                </div>
                <div className="font-serif text-3xl mt-1">{current.name}</div>
                <p className="text-sm text-[#f5f0e8]/80 mt-2 leading-relaxed">{t(current.note, locale)}</p>
              </div>
            </div>
          </div>

          {/* 12-key Iridescent Glass Piano */}
          <div className="lg:col-span-7" ref={deckRef}>
            <div className="rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-4 sm:p-6 backdrop-blur-xl shadow-2xl overflow-visible">
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 sm:gap-3">
                {skills.map((skill, idx) => {
                  const isActive = idx === active
                  return (
                    <div
                      key={skill.name}
                      ref={(el) => {
                        cardRefs.current[idx] = el
                      }}
                      className="relative"
                    >
                      <button
                        type="button"
                        data-interactive="1"
                        onClick={() => play(idx)}
                        className={`group relative w-full h-36 sm:h-44 rounded-2xl p-3 flex flex-col justify-between text-left transition-all duration-200 cursor-pointer border overflow-hidden active:scale-[0.97] ${isActive
                          ? "bg-gradient-to-b from-[#5ef2ff]/25 via-white/15 to-[#ff8a3d]/20 border-[#5ef2ff]/70 shadow-[0_0_28px_rgba(94,242,255,0.22)] -translate-y-1"
                          : "bg-gradient-to-b from-white/[0.09] to-white/[0.02] border-white/12 hover:border-white/35 hover:from-white/[0.14]"
                          }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-mono text-[10px] text-[#a89d91] tabular-nums">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span
                            className={`font-mono text-[10px] px-1.5 py-0.5 rounded border ${isActive
                              ? "border-[#5ef2ff]/60 text-[#5ef2ff]"
                              : "border-white/15 text-white/40 group-hover:text-white/80"
                              }`}
                          >
                            {KEY_LABELS[idx]}
                          </span>
                        </div>

                        <div>
                          <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-[#a89d91]">
                            {skill.group}
                          </div>
                          <div className="font-serif text-xl sm:text-2xl text-[#f5f0e8] leading-tight mt-0.5">
                            {skill.name}
                          </div>
                        </div>
                      </button>
                    </div>
                  )
                })}
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-[#a89d91]">
                <span>
                  {locale === "en"
                    ? "Synthesised live via Web Audio API · 0 KB audio downloads"
                    : "Disintesis langsung via Web Audio API · 0 KB unduhan audio"}
                </span>
                <span className="text-[#5ef2ff] tabular-nums">{Math.round(FREQS[active])} Hz</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
