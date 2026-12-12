"use client"

import { useEffect, useRef } from "react"
import { sound } from "@/lib/sound"

const TARGET_VOLUME = 0.38
const FADE_IN_MS = 1100
const FADE_OUT_MS = 950

type SectionMusicProps = {
  src: string
  startSectionId?: string
}

/**
 * Plays ambient background music starting from `startSectionId` (e.g. `#voice` / The Skill Synth)
 * all the way through the end of the page footer, with smooth fade-in / fade-out transitions
 * when scrolling into or back above that section.
 */
export function SectionMusic({ src, startSectionId = "voice" }: SectionMusicProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const rafRef = useRef<number>(0)
  const inZoneRef = useRef<boolean>(false)
  const userMutedRef = useRef<boolean>(false)
  const pendingUnlockRef = useRef<boolean>(false)
  const syncingSoundRef = useRef<boolean>(false)

  useEffect(() => {
    const audio = new Audio(src)
    audio.loop = true
    audio.preload = "auto"
    audio.volume = 0
    audioRef.current = audio

    const cancelFade = () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = 0
      }
    }

    const fadeTo = (target: number, durationMs: number, pauseOnZero = false) => {
      const el = audioRef.current
      if (!el) return
      cancelFade()

      const from = el.volume
      const delta = target - from
      if (Math.abs(delta) < 0.002) {
        el.volume = target
        if (pauseOnZero && target === 0) el.pause()
        return
      }

      const start = performance.now()
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs)
        // Cubic ease-in-out for smooth, click-free transitions
        const eased =
          progress < 0.5
            ? 4 * progress * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 3) / 2
        const nextVol = Math.min(1, Math.max(0, from + delta * eased))
        el.volume = nextVol

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(step)
        } else {
          rafRef.current = 0
          el.volume = target
          if (pauseOnZero && target === 0) {
            el.pause()
          }
        }
      }

      rafRef.current = requestAnimationFrame(step)
    }

    const startAndFadeIn = async () => {
      const el = audioRef.current
      if (!el || !inZoneRef.current || userMutedRef.current) return

      try {
        if (el.paused) {
          await el.play()
        }
        pendingUnlockRef.current = false

        // Keep the top-right sound equalizer in sync so the user can mute anytime
        if (!sound.isOn()) {
          syncingSoundRef.current = true
          sound.setOn(true)
          syncingSoundRef.current = false
        }

        if (inZoneRef.current && !userMutedRef.current) {
          fadeTo(TARGET_VOLUME, FADE_IN_MS, false)
        }
      } catch {
        // Autoplay blocked until the user interacts with the page
        pendingUnlockRef.current = true
      }
    }

    const checkZone = () => {
      const section = document.getElementById(startSectionId)
      if (!section) return

      const rect = section.getBoundingClientRect()
      const vh = window.innerHeight
      // Small hysteresis band prevents rapid toggling right at the boundary
      const threshold = inZoneRef.current ? vh * 0.65 : vh * 0.55
      const nextInZone = rect.top <= threshold

      if (nextInZone === inZoneRef.current) return
      inZoneRef.current = nextInZone

      if (nextInZone) {
        if (!userMutedRef.current) {
          void startAndFadeIn()
        }
      } else {
        pendingUnlockRef.current = false
        fadeTo(0, FADE_OUT_MS, true)
      }
    }

    // Unlock audio on first user gesture if browser blocked initial autoplay
    const onUserGesture = () => {
      if (pendingUnlockRef.current && inZoneRef.current && !userMutedRef.current) {
        void startAndFadeIn()
      }
    }

    // Sync with global sound toggle in TopChrome
    const unsubscribeSound = sound.subscribe((isOn) => {
      if (syncingSoundRef.current) return
      if (!isOn) {
        userMutedRef.current = true
        pendingUnlockRef.current = false
        fadeTo(0, FADE_OUT_MS, true)
      } else {
        userMutedRef.current = false
        if (inZoneRef.current) {
          void startAndFadeIn()
        }
      }
    })

    checkZone()
    window.addEventListener("scroll", checkZone, { passive: true })
    window.addEventListener("resize", checkZone, { passive: true })
    window.addEventListener("pdh:loader-done", checkZone)
    window.addEventListener("pointerdown", onUserGesture, { passive: true })
    window.addEventListener("keydown", onUserGesture, { passive: true })
    window.addEventListener("touchstart", onUserGesture, { passive: true })

    return () => {
      cancelFade()
      unsubscribeSound()
      window.removeEventListener("scroll", checkZone)
      window.removeEventListener("resize", checkZone)
      window.removeEventListener("pdh:loader-done", checkZone)
      window.removeEventListener("pointerdown", onUserGesture)
      window.removeEventListener("keydown", onUserGesture)
      window.removeEventListener("touchstart", onUserGesture)
      audio.pause()
      audio.src = ""
      audioRef.current = null
    }
  }, [src, startSectionId])

  return null
}
