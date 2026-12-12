"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { ArrowUpRight, Code2, LayoutGrid, RotateCcw, Sparkles, X } from "lucide-react"
import { projects, t, ui, type Project } from "@/content/portfolio"
import { useLocale } from "@/components/chrome/locale-context"
import { sound } from "@/lib/sound"
import { gsap, prefersReducedMotion } from "@/lib/motion"

type Offset = { x: number; y: number; rot: number; z: number }

const INITIAL_OFFSETS: Offset[] = [
  { x: -18, y: 8, rot: -4.5, z: 1 },
  { x: 10, y: -12, rot: 3.2, z: 2 },
  { x: -8, y: 14, rot: -2.4, z: 3 },
  { x: 14, y: 6, rot: 4.1, z: 4 },
  { x: -12, y: -10, rot: -3.6, z: 5 },
  { x: 8, y: 12, rot: 2.5, z: 6 },
]

export function TouchChapter() {
  const { locale } = useLocale()
  const [mode, setMode] = useState<"desk" | "grid">("desk")
  const [offsets, setOffsets] = useState<Offset[]>(INITIAL_OFFSETS)
  const [selected, setSelected] = useState<Project | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const topZ = useRef(10)

  const dragRef = useRef<{
    idx: number
    startX: number
    startY: number
    origX: number
    origY: number
    moved: boolean
  } | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  // Scroll-driven "dealt / tossed from the right" animation — starts once the full section is in view
  useEffect(() => {
    if (prefersReducedMotion()) return
    const section = sectionRef.current
    const stage = stageRef.current
    if (!section || !stage) return

    const mm = gsap.matchMedia()

    // Desktop: sticky full-screen stage; cards only start dealing once the section hits top of viewport
    mm.add("(min-width: 1024px)", () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-deal-card]", section)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.4,
          invalidateOnRefresh: true,
        },
      })

      cards.forEach((card, i) => {
        tl.fromTo(
          card,
          {
            x: () => Math.min(window.innerWidth * 0.72, 760) + (i % 3) * 100,
            y: -60 + (i % 2) * 36,
            rotation: 22 + (i % 3) * 6,
            scale: 0.84,
            opacity: 0,
          },
          {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            opacity: 1,
            duration: 1.1,
            ease: "power2.out",
          },
          0.08 + i * 0.42,
        )
      })
    })

    // Mobile / tablet: non-sticky gentle toss-in when each card enters view
    mm.add("(max-width: 1023.98px)", () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-deal-card]", section)
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { x: 180, rotation: 14, scale: 0.9, opacity: 0 },
          {
            x: 0,
            rotation: 0,
            scale: 1,
            opacity: 1,
            duration: 0.9,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: "top 75%",
              end: "top 35%",
              scrub: 1.1,
            },
          },
        )
      })
    })

    return () => mm.revert()
  }, [])

  const onPointerDown = (idx: number, e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== "desk") return
    ;(e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId)
    topZ.current += 1
    const nextZ = topZ.current
    setOffsets((prev) => prev.map((o, i) => (i === idx ? { ...o, z: nextZ } : o)))
    dragRef.current = {
      idx,
      startX: e.clientX,
      startY: e.clientY,
      origX: offsets[idx].x,
      origY: offsets[idx].y,
      moved: false,
    }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d) return
    const dx = e.clientX - d.startX
    const dy = e.clientY - d.startY
    if (Math.hypot(dx, dy) > 6) d.moved = true
    if (!d.moved) return
    setOffsets((prev) =>
      prev.map((o, i) => (i === d.idx ? { ...o, x: d.origX + dx, y: d.origY + dy } : o)),
    )
  }

  const onPointerUp = (project: Project) => {
    const d = dragRef.current
    dragRef.current = null
    if (!d || !d.moved) {
      sound.tick()
      setSelected(project)
    }
  }

  const resetDesk = () => {
    sound.tick()
    setOffsets(INITIAL_OFFSETS)
  }

  return (
    <section
      id="touch"
      ref={sectionRef}
      data-tone="light"
      className="relative bg-[#f4efe8] text-[#14100d] lg:h-[260vh]"
    >
      <div className="relative lg:sticky lg:top-0 lg:min-h-[100svh] overflow-hidden py-24 lg:py-16 px-6 md:px-14 flex flex-col justify-center">
        <div className="max-w-7xl mx-auto w-full">
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#14100d]/15 pb-6 mb-8 lg:mb-10">
          <div>
            <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase text-[#5c5147] mb-4">
              <span className="text-[#0b6e80] font-semibold">03</span>
              <span className="w-8 h-px bg-[#14100d]/25" />
              <span>{locale === "en" ? "Chapter 03 · Touch" : "Bab 03 · Sentuhan"}</span>
            </div>
            <h2 className="font-serif text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[0.98] tracking-[-0.02em]">
              {locale === "en" ? "Work that feels crafted" : "Karya yang terasa dibuat dengan tangan"}
            </h2>
            <p className="mt-3 text-sm md:text-base text-[#5c5147] max-w-xl">
              {t(ui.dragHint, locale)}
            </p>
          </div>

          {/* Desk / Grid switcher */}
          <div className="flex items-center gap-2">
            {mode === "desk" && (
              <button
                type="button"
                onClick={resetDesk}
                className="h-10 px-3.5 rounded-full border border-[#14100d]/20 hover:bg-[#14100d]/5 font-mono text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{locale === "en" ? "Reset" : "Atur ulang"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                sound.tick()
                setMode(mode === "desk" ? "grid" : "desk")
              }}
              className="h-10 px-4 rounded-full bg-[#14100d] text-[#f4efe8] font-mono text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-2 cursor-pointer"
            >
              {mode === "desk" ? <LayoutGrid className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>
                {mode === "desk"
                  ? locale === "en"
                    ? "Tidy Grid"
                    : "Mode Grid"
                  : locale === "en"
                    ? "Craft Desk"
                    : "Meja Bebas"}
              </span>
            </button>
          </div>
        </div>

        {/* Collage / Grid stage */}
        <div ref={stageRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 py-2">
          {projects.map((p, idx) => {
            const off = offsets[idx] ?? { x: 0, y: 0, rot: 0, z: idx + 1 }
            const deskStyle =
              mode === "desk"
                ? {
                    transform: `translate3d(${off.x}px, ${off.y}px, 0) rotate(${off.rot}deg)`,
                  }
                : undefined

            return (
              <div
                key={p.slug}
                data-deal-card
                style={{ zIndex: mode === "desk" ? off.z : undefined }}
                className="relative will-change-transform"
              >
                <div
                  data-drag={mode === "desk" ? "1" : undefined}
                  onPointerDown={(e) => onPointerDown(idx, e)}
                  onPointerMove={onPointerMove}
                  onPointerUp={() => onPointerUp(p)}
                  onClick={mode === "grid" ? () => { sound.tick(); setSelected(p) } : undefined}
                  style={deskStyle}
                  className={`group relative rounded-2xl bg-[#fbf8f3] p-3 pb-5 shadow-[0_20px_50px_rgba(20,16,13,0.12)] border border-[#14100d]/10 select-none ${
                    mode === "desk" ? "cursor-grab active:cursor-grabbing touch-none" : "cursor-pointer hover:-translate-y-1.5 transition-transform duration-300"
                  }`}
                >
                {/* Decorative translucent tape strip in desk mode */}
                {mode === "desk" && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-5 bg-[#e6dac6]/80 backdrop-blur-xs border border-[#14100d]/10 rotate-[-2deg] z-10"
                  />
                )}

                <div className="relative aspect-[3/4] lg:aspect-[5/4] rounded-xl overflow-hidden bg-[#0b0706]">
                  <Image
                    src={p.cover}
                    alt={p.name}
                    fill
                    draggable={false}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105 pointer-events-none"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[#f5f0e8] font-mono text-[10px] tracking-[0.14em] uppercase">
                    {p.year}
                  </div>
                  <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#f4efe8] text-[#14100d] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>

                <div className="mt-4 px-1 flex items-baseline justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-2xl text-[#14100d] leading-tight">{p.name}</h3>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5c5147] mt-0.5">
                      {p.category}
                    </p>
                  </div>
                  <span className="font-mono text-[10px] text-[#0b6e80]">0{idx + 1}</span>
                </div>
                </div>
              </div>
            )
          })}
        </div>
        </div>
      </div>

      {/* Editorial Project Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.name}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-md flex items-center justify-center p-4 md:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full rounded-3xl bg-[#140e0c] text-[#f5f0e8] border border-white/15 overflow-hidden grid md:grid-cols-12 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label={t(ui.close, locale)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/60 border border-white/20 text-[#f5f0e8] flex items-center justify-center hover:bg-white hover:text-[#14100d] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative md:col-span-5 aspect-[3/4] md:aspect-auto min-h-[260px] bg-[#0b0706]">
              <Image
                src={selected.cover}
                alt={selected.name}
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
              />
            </div>

            <div className="md:col-span-7 p-7 md:p-9 flex flex-col justify-between">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5ef2ff]">
                  {selected.category} · {selected.year}
                </div>
                <h3 className="font-serif text-4xl md:text-5xl mt-2">{selected.name}</h3>
                <p className="mt-5 text-sm md:text-base text-[#f5f0e8]/80 leading-relaxed">
                  {t(selected.description, locale)}
                </p>

                <div className="flex flex-wrap gap-2 mt-6">
                  {selected.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 rounded-full bg-white/[0.08] border border-white/10 font-mono text-[11px] text-[#f5f0e8]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 mt-8 pt-6 border-t border-white/10">
                {selected.demo && (
                  <a
                    href={selected.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 px-5 rounded-full bg-[#f5f0e8] text-[#14100d] font-mono text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2 hover:bg-[#5ef2ff] transition-colors"
                  >
                    <span>{t(ui.viewLive, locale)}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
                {selected.github && (
                  <a
                    href={selected.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 px-5 rounded-full border border-white/25 text-[#f5f0e8] font-mono text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2 hover:bg-white/10 transition-colors"
                  >
                    <Code2 className="w-4 h-4" />
                    <span>{t(ui.viewCode, locale)}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
