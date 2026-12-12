"use client"

import { useEffect, useRef, useState } from "react"
import { prefersReducedMotion } from "@/lib/motion"

interface TypewriterTextProps {
  text: string
  /** Whether typing should be active (e.g. section is in full view) */
  active: boolean
  /** Delay in ms before starting to type once active */
  delayMs?: number
  /** Characters per second (default: 120 for crisp fast typing) */
  cps?: number
  /** Optional callback fired once typing completes */
  onComplete?: () => void
  className?: string
}

/**
 * Fast, layout-shift-free editorial typewriter text.
 * Reserves exact final height with an invisible ghost layer so surrounding layout never jumps.
 */
export function TypewriterText({
  text,
  active,
  delayMs = 0,
  cps = 120,
  onComplete,
  className = "",
}: TypewriterTextProps) {
  const [count, setCount] = useState(0)
  const [typing, setTyping] = useState(false)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    if (prefersReducedMotion()) {
      setCount(text.length)
      setTyping(false)
      return
    }

    if (!active) {
      setCount(0)
      setTyping(false)
      return
    }

    let raf = 0
    let timeoutId: ReturnType<typeof setTimeout> | null = null
    let cancelled = false

    const startTyping = () => {
      if (cancelled) return
      setTyping(true)
      const startTime = performance.now()
      const total = text.length

      const tick = (now: number) => {
        if (cancelled) return
        const elapsedSec = (now - startTime) / 1000
        const nextCount = Math.min(total, Math.floor(elapsedSec * cps))
        setCount(nextCount)

        if (nextCount >= total) {
          setTyping(false)
          onCompleteRef.current?.()
          return
        }
        raf = requestAnimationFrame(tick)
      }

      raf = requestAnimationFrame(tick)
    }

    setCount(0)
    if (delayMs > 0) {
      timeoutId = setTimeout(startTyping, delayMs)
    } else {
      startTyping()
    }

    return () => {
      cancelled = true
      if (timeoutId) clearTimeout(timeoutId)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [text, active, delayMs, cps])

  return (
    <p className={`relative ${className}`} aria-label={text}>
      {/* Invisible ghost reserves exact final line-breaks & height to prevent layout shift */}
      <span aria-hidden="true" className="invisible select-none">
        {text}
      </span>

      {/* Live typed overlay */}
      <span aria-hidden="true" className="absolute inset-0">
        {text.slice(0, count)}
        {typing && (
          <span className="inline-block w-[2px] h-[0.92em] bg-[#5ef2ff] align-[-0.1em] ml-[2px] animate-pulse" />
        )}
      </span>
    </p>
  )
}
