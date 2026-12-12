"use client"

import { useEffect, useRef, useState } from "react"
import { prefersReducedMotion } from "@/lib/motion"

interface ScrambleStatProps {
  /** Target stat string, e.g. "4+", "6", "15+" */
  value: string
  /** Stagger index so multiple stats lock in sequentially */
  index?: number
  className?: string
}

function parseStat(value: string) {
  const match = value.match(/^(\d+)(.*)$/)
  if (!match) return { numStr: value, suffix: "", digits: 1, isNumeric: false }
  return {
    numStr: match[1],
    suffix: match[2] ?? "",
    digits: match[1].length,
    isNumeric: true,
  }
}

function randomDigits(digits: number, avoid?: string): string {
  const min = digits === 1 ? 1 : Math.pow(10, digits - 1)
  const max = Math.pow(10, digits) - 1
  let next = String(Math.floor(Math.random() * (max - min + 1)) + min)
  if (avoid && next === avoid) {
    next = String(min + ((Number(next) - min + 1) % (max - min + 1)))
  }
  return next
}

/**
 * Displays shifting random digits before locking smoothly onto the final stat value
 * when scrolled into view. Re-arms when scrolled completely out of view.
 */
export function ScrambleStat({ value, index = 0, className = "" }: ScrambleStatProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [display, setDisplay] = useState(value)
  const [locked, setLocked] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const { numStr, suffix, digits, isNumeric } = parseStat(value)
    if (!isNumeric || prefersReducedMotion()) {
      setDisplay(value)
      setLocked(true)
      return
    }

    let raf = 0
    let idleInterval: ReturnType<typeof setInterval> | null = null
    let state: "idle" | "locking" | "locked" = "idle"
    let lastShown = ""

    const stopTimers = () => {
      if (raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
      if (idleInterval) {
        clearInterval(idleInterval)
        idleInterval = null
      }
    }

    const startIdleScramble = () => {
      stopTimers()
      state = "idle"
      setLocked(false)
      lastShown = randomDigits(digits, numStr)
      setDisplay(lastShown + suffix)
      idleInterval = setInterval(() => {
        lastShown = randomDigits(digits, lastShown)
        setDisplay(lastShown + suffix)
      }, 95)
    }

    const startLockSequence = () => {
      if (state === "locking" || state === "locked") return
      stopTimers()
      state = "locking"
      setLocked(false)

      const duration = 820 + index * 190
      const startTime = performance.now()
      let lastTick = 0

      const step = (now: number) => {
        const elapsed = now - startTime
        const progress = Math.min(1, elapsed / duration)

        if (progress >= 1) {
          state = "locked"
          setDisplay(value)
          setLocked(true)
          raf = 0
          return
        }

        // Decelerate tick interval from 38ms -> 135ms for a crisp mechanical lock-in feel
        const interval = 38 + Math.pow(progress, 2.2) * 97
        if (now - lastTick >= interval) {
          lastTick = now
          lastShown = randomDigits(digits, lastShown)
          setDisplay(lastShown + suffix)
        }

        raf = requestAnimationFrame(step)
      }

      raf = requestAnimationFrame(step)
    }

    // Initialize to random state before scrolling into view
    lastShown = randomDigits(digits, numStr)
    setDisplay(lastShown + suffix)
    setLocked(false)

    // Trigger lock-in when comfortably scrolled into view; reset when completely out of view
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return

        if (entry.intersectionRatio >= 0.45) {
          startLockSequence()
        } else if (entry.isIntersecting && state === "idle" && !idleInterval) {
          startIdleScramble()
        } else if (!entry.isIntersecting) {
          stopTimers()
          state = "idle"
          lastShown = randomDigits(digits, numStr)
          setDisplay(lastShown + suffix)
          setLocked(false)
        }
      },
      { threshold: [0, 0.45] },
    )

    io.observe(el)

    return () => {
      io.disconnect()
      stopTimers()
    }
  }, [value, index])

  return (
    <div
      ref={ref}
      aria-label={value}
      className={`tabular-nums transition-colors duration-300 ${
        locked ? "text-[#f5f0e8]" : "text-[#5ef2ff]/85"
      } ${className}`}
    >
      <span aria-hidden="true">{display}</span>
    </div>
  )
}
