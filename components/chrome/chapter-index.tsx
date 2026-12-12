"use client"

import { useEffect, useState } from "react"
import { chapters, t } from "@/content/portfolio"
import { useLocale } from "./locale-context"
import { sound } from "@/lib/sound"

export function ChapterIndex() {
  const { locale } = useLocale()
  const [active, setActive] = useState<string>(chapters[0].id)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0)

      const mid = window.innerHeight * 0.42
      for (let i = chapters.length - 1; i >= 0; i--) {
        const el = document.getElementById(chapters[i].id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= mid) {
          setActive(chapters[i].id)
          break
        }
      }
    }

    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const jump = (id: string) => {
    sound.tick()
    const el = document.getElementById(id)
    if (!el) return
    if (window.__lenis) {
      window.__lenis.scrollTo(el, { duration: 1.3 })
    } else {
      el.scrollIntoView({ behavior: "smooth" })
    }
  }

  return (
    <nav
      aria-label="Chapters"
      className="hidden lg:flex fixed right-6 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-1.5 tone-ink"
    >
      {/* Hairline progress rail */}
      <div className="w-[2px] h-12 bg-current/15 rounded-full overflow-hidden mb-2 mr-1">
        <div
          className="w-full bg-current origin-top transition-transform duration-100"
          style={{ height: "100%", transform: `scaleY(${progress})` }}
        />
      </div>

      {chapters.map((ch) => {
        const isCurrent = active === ch.id
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => jump(ch.id)}
            className="group flex items-center gap-2.5 py-1 cursor-pointer text-right"
            aria-current={isCurrent ? "location" : undefined}
          >
            <span
              className={`font-mono text-[10px] tracking-[0.14em] uppercase transition-all duration-300 ${
                isCurrent
                  ? "opacity-90 translate-x-0"
                  : "opacity-0 translate-x-2 group-hover:opacity-75 group-hover:translate-x-0"
              }`}
            >
              {t(ch.title, locale)}
            </span>
            <span
              className={`font-mono text-[10px] tabular-nums transition-opacity ${
                isCurrent ? "opacity-100 font-semibold" : "opacity-35 group-hover:opacity-80"
              }`}
            >
              {ch.num}
            </span>
            <span
              className={`block h-[2px] rounded-full bg-current transition-all duration-300 ${
                isCurrent ? "w-5 opacity-100" : "w-2 opacity-30 group-hover:w-3.5 group-hover:opacity-70"
              }`}
            />
          </button>
        )
      })}
    </nav>
  )
}
