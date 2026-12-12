"use client"

import { useEffect, useRef } from "react"

const HOT_SELECTOR =
  'a[href], button, [role="button"], input, textarea, select, label, summary, [data-drag], [data-interactive]'

export function SpringCursor() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    const wrap = wrapRef.current
    const ring = ringRef.current
    if (!wrap || !ring) return

    const root = document.documentElement
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const LERP = 0.18
    const MAX_GAP = 120
    const MAX_STRETCH = 0.55
    const MAX_SQUISH = 0.3

    let mx = 0
    let my = 0
    let x = 0
    let y = 0
    let seen = false
    let raf = 0

    const tick = () => {
      x += (mx - x) * LERP
      y += (my - y) * LERP
      wrap.style.transform = `translate3d(${x}px, ${y}px, 0)`
      const dx = mx - x
      const dy = my - y
      const gap = Math.hypot(dx, dy)
      const t = Math.min(gap / MAX_GAP, 1)
      if (!still) {
        ring.style.transform = `rotate(${Math.atan2(dy, dx)}rad) scale(${1 + t * MAX_STRETCH}, ${1 - t * MAX_SQUISH})`
      }
      raf = gap > 0.12 ? requestAnimationFrame(tick) : 0
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      mx = e.clientX
      my = e.clientY
      if (!seen) {
        seen = true
        x = mx
        y = my
        root.classList.add("zc-on")
      }
      root.classList.remove("zc-hide")
      const target = e.target as HTMLElement | null
      ring.classList.toggle("is-over", Boolean(target?.closest?.(HOT_SELECTOR)))
      if (!raf) raf = requestAnimationFrame(tick)
    }

    const onHide = () => root.classList.add("zc-hide")

    window.addEventListener("pointermove", onMove, { passive: true })
    document.addEventListener("mouseleave", onHide)
    window.addEventListener("blur", onHide)

    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", onMove)
      document.removeEventListener("mouseleave", onHide)
      window.removeEventListener("blur", onHide)
      root.classList.remove("zc-on", "zc-hide")
    }
  }, [])

  return (
    <div ref={wrapRef} className="zc-wrap" aria-hidden="true">
      <div ref={ringRef} className="zc-ring" />
    </div>
  )
}
