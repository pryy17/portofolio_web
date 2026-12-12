"use client"

import { useRef, useState } from "react"
import { RotateCcw } from "lucide-react"
import { learning, memory, t, ui } from "@/content/portfolio"
import { useLocale } from "@/components/chrome/locale-context"
import { WaterSurface } from "@/components/fx/water-surface"
import { sound } from "@/lib/sound"

export function MemoryChapter() {
  const { locale } = useLocale()
  const sectionRef = useRef<HTMLElement>(null)
  const [values, setValues] = useState<number[]>(() => learning.map((l) => l.value))
  const dragRef = useRef<{ idx: number; startY: number; startVal: number } | null>(null)

  const onDown = (idx: number, e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = { idx, startY: e.clientY, startVal: values[idx] }
  }

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d) return
    const delta = Math.round((d.startY - e.clientY) * 0.65)
    const next = Math.max(0, Math.min(100, d.startVal + delta))
    setValues((prev) => {
      if (prev[d.idx] === next) return prev
      if (Math.abs(prev[d.idx] - next) >= 5) sound.tick()
      return prev.map((v, i) => (i === d.idx ? next : v))
    })
  }

  const onUp = () => {
    dragRef.current = null
  }

  const reset = () => {
    sound.tick()
    setValues(learning.map((l) => l.value))
  }

  return (
    <section
      id="memory"
      ref={sectionRef}
      data-tone="dark"
      className="relative overflow-hidden bg-[#0ea5e9] text-white py-28 md:py-40 px-6 md:px-14"
    >
      {/* Realistic interactive bright ocean blue water surface with cursor finger-wake ripples */}
      <WaterSurface targetRef={sectionRef} className="z-0" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/25 pb-8 mb-14">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase text-white/85 mb-4 drop-shadow-[0_1px_6px_rgba(3,48,92,0.35)]">
              <span className="text-[#c8fbff] font-semibold">05</span>
              <span className="w-8 h-px bg-white/40" />
              <span>{t(memory.kicker, locale)}</span>
            </div>
            <h2 className="font-serif text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[0.98] tracking-[-0.02em] text-white drop-shadow-[0_4px_20px_rgba(3,48,92,0.32)]">
              {t(memory.headline, locale)}
            </h2>
            <p className="mt-4 text-base text-white/90 leading-relaxed drop-shadow-[0_1px_8px_rgba(3,48,92,0.28)]">
              {t(memory.body, locale)}
            </p>
          </div>

          <button
            type="button"
            onClick={reset}
            className="h-10 px-4 rounded-full border border-white/35 bg-white/15 backdrop-blur-md text-white hover:bg-white hover:text-[#074d7d] font-mono text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors cursor-pointer shadow-[0_6px_20px_rgba(3,48,92,0.18)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{locale === "en" ? "Reset to actual" : "Kembalikan asli"}</span>
          </button>
        </div>

        {/* Transparent Glass-Framed Control Board over Bright Ocean Water */}
        <div className="rounded-[2rem] p-6 sm:p-10 bg-transparent border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_24px_60px_rgba(3,44,86,0.22)]">
          {/* Top plate strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-8 border-b border-white/25 font-mono text-[10px] uppercase tracking-[0.22em] text-white/85 drop-shadow-[0_1px_6px_rgba(3,48,92,0.3)]">
            <span>PDH-MEM-27 // LEARNING CONSOLE</span>
            <span>{t(ui.knobHint, locale)}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {learning.map((item, idx) => {
              const val = values[idx]
              const angle = -135 + (val / 100) * 270
              return (
                <div
                  key={item.name}
                  className="rounded-2xl bg-[#05233d]/45 backdrop-blur-[6px] text-[#f5f0e8] p-6 flex flex-col items-center justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_18px_40px_rgba(3,40,76,0.25)] border border-white/30"
                >
                  <div className="w-full flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase text-[#f5f0e8]/75">
                    <span>CH 0{idx + 1}</span>
                    <span className="text-[#ff8a3d] tabular-nums">{val}%</span>
                  </div>

                  {/* Interactive Rotary Aluminum Knob */}
                  <div
                    role="slider"
                    tabIndex={0}
                    aria-label={item.name}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={val}
                    data-drag="1"
                    onPointerDown={(e) => onDown(idx, e)}
                    onPointerMove={onMove}
                    onPointerUp={onUp}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowUp" || e.key === "ArrowRight") {
                        e.preventDefault()
                        setValues((prev) => prev.map((v, i) => (i === idx ? Math.min(100, v + 5) : v)))
                      } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
                        e.preventDefault()
                        setValues((prev) => prev.map((v, i) => (i === idx ? Math.max(0, v - 5) : v)))
                      }
                    }}
                    className="relative my-7 w-28 h-28 rounded-full flex items-center justify-center cursor-ns-resize touch-none select-none"
                    style={{
                      background: `conic-gradient(from 225deg, #ff8a3d 0deg, #5ef2ff ${(val / 100) * 270}deg, rgba(255,255,255,0.08) ${(val / 100) * 270}deg 270deg, transparent 270deg)`,
                    }}
                  >
                    <div className="w-[92px] h-[92px] rounded-full bg-[#14100d] flex items-center justify-center">
                      <div
                        className="w-[74px] h-[74px] rounded-full bg-gradient-to-br from-[#4d453e] via-[#26201c] to-[#14100d] shadow-[0_6px_14px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.28)] relative transition-transform duration-75"
                        style={{ transform: `rotate(${angle}deg)` }}
                      >
                        <span className="absolute top-2 left-1/2 -translate-x-1/2 w-1 h-4 rounded-full bg-[#ff8a3d] shadow-[0_0_8px_#ff8a3d]" />
                      </div>
                    </div>
                  </div>

                  {/* Label + VU bar */}
                  <div className="w-full text-center">
                    <div className="font-serif text-2xl text-[#f5f0e8]">{item.name}</div>
                    <div className="mt-3 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#ff8a3d] to-[#5ef2ff] transition-all duration-100"
                        style={{ width: `${val}%` }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Embossed tape note */}
          <div className="mt-8 pt-6 border-t border-white/25 flex flex-wrap items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded bg-[#05233d]/60 backdrop-blur-sm border border-white/20 text-white font-mono text-[11px] tracking-[0.12em]">
              <span className="w-2 h-2 rounded-full bg-[#5ef2ff]" />
              {t(memory.next, locale)}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/85 drop-shadow-[0_1px_6px_rgba(3,48,92,0.3)]">
              TACTILE UI · NEWTRO 2027
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
