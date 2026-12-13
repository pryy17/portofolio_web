"use client"

import { useEffect, useRef, useState } from "react"
import { experience, t } from "@/content/portfolio"
import { useLocale } from "@/components/chrome/locale-context"
import { AsciiField } from "@/components/fx/ascii-field"
import { gsap, isLite, prefersReducedMotion } from "@/lib/motion"
import { sound } from "@/lib/sound"

export function MotionChapter() {
  const { locale } = useLocale()
  const sectionRef = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const lastIdxRef = useRef(0)
  const [activeIdx, setActiveIdx] = useState(0)

  useEffect(() => {
    if (prefersReducedMotion() || isLite()) return
    const section = sectionRef.current
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!section || !viewport || !track) return

    const mm = gsap.matchMedia()
    mm.add("(min-width: 1024px)", () => {
      const getDistance = () => {
        const trackWidth = track.scrollWidth
        const visibleWidth = viewport.clientWidth - 112 // account for px-14 horizontal padding
        return Math.max(0, trackWidth - visibleWidth)
      }

      const TEETH_PER_CARD = 8
      const TOTAL_TEETH = experience.length * TEETH_PER_CARD
      const MIN_CLICK_GAP_MS = 26
      let lastTooth: number | null = null
      let lastProgress: number | null = null
      let lastTime = 0
      let lastClickTime = 0

      const tl = gsap.timeline({
        onUpdate: () => {
          const p = tl.progress()
          const now = performance.now()
          const tooth = Math.floor(p * TOTAL_TEETH)

          if (lastTooth === null || lastProgress === null) {
            lastTooth = tooth
            lastProgress = p
            lastTime = now
            return
          }

          if (tooth !== lastTooth) {
            const deltaP = p - lastProgress
            const dtSec = Math.max(0.008, (now - lastTime) / 1000)
            const velocity = Math.min(1, (Math.abs(deltaP) / dtSec) * 1.6)
            const direction: 1 | -1 = deltaP >= 0 ? 1 : -1
            const crossedDetent =
              Math.floor(tooth / TEETH_PER_CARD) !== Math.floor(lastTooth / TEETH_PER_CARD)

            if (now - lastClickTime >= MIN_CLICK_GAP_MS || crossedDetent) {
              sound.gearClick({ velocity, direction, detent: crossedDetent })
              lastClickTime = now
            }
            lastTooth = tooth
          }

          lastProgress = p
          lastTime = now
        },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.55,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            lastTooth = Math.floor(self.progress * TOTAL_TEETH)
            lastProgress = self.progress
            lastTime = performance.now()
          },
          onUpdate: (self) => {
            const idx = Math.min(experience.length - 1, Math.floor(self.progress * experience.length))
            if (idx !== lastIdxRef.current) {
              lastIdxRef.current = idx
              setActiveIdx(idx)
            }
          },
        },
      })

      tl.to(track, { x: () => -getDistance(), ease: "none" }, 0)
      if (barRef.current) {
        tl.fromTo(barRef.current, { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0)
      }
    })

    return () => mm.revert()
  }, [])

  return (
    <section
      id="motion"
      ref={sectionRef}
      data-tone="dark"
      className="relative bg-[#0b0706] text-[#f5f0e8] lg:h-[360vh]"
    >
      {/* Native CSS sticky viewport — zero GSAP pin-spacer jumps when scrolling past step 6 or back up */}
      <div
        ref={viewportRef}
        className="relative lg:sticky lg:top-0 lg:h-[100svh] overflow-hidden flex flex-col justify-between py-24 md:py-28"
      >
        {/* Generative ASCII jellyfish background */}
        <div className="absolute inset-0 opacity-70 pointer-events-none">
          <AsciiField />
        </div>

        {/* Header */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 md:px-14 flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase text-[#a89d91] mb-4">
              <span className="text-[#5ef2ff]">02</span>
              <span className="w-8 h-px bg-white/20" />
              <span>{locale === "en" ? "Chapter 02 · Motion" : "Bab 02 · Gerak"}</span>
            </div>
            <h2 className="font-serif text-[clamp(2.5rem,5.5vw,4.8rem)] leading-[0.98] tracking-[-0.02em]">
              {locale === "en" ? "Career in motion" : "Perjalanan yang bergerak"}
            </h2>
          </div>

          <div className="hidden lg:flex items-baseline gap-4 font-serif">
            <span className="text-5xl text-[#5ef2ff] tabular-nums">0{activeIdx + 1}</span>
            <span className="text-xl text-[#a89d91]">/ 0{experience.length}</span>
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#ff8a3d] ml-2">
              {experience[activeIdx]?.year}
            </span>
          </div>
        </div>

        {/* Horizontal track on desktop, vertical stack on mobile */}
        <div className="relative z-10 mt-10 lg:mt-8 px-6 md:px-14">
          <div
            ref={trackRef}
            className="flex flex-col lg:flex-row gap-6 lg:gap-8 lg:w-max will-change-transform"
          >
            {experience.map((item, idx) => (
              <article
                key={item.company + item.year}
                className="w-full lg:w-[460px] shrink-0 rounded-2xl border border-white/12 bg-[#140e0c]/85 backdrop-blur-md p-7 md:p-8 flex flex-col justify-between hover:border-[#5ef2ff]/40 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em] uppercase text-[#a89d91] mb-5">
                    <span className="text-[#ff8a3d]">{item.year}</span>
                    <span>
                      0{idx + 1} · {item.location}
                    </span>
                  </div>

                  <h3 className="font-serif text-3xl md:text-4xl leading-[1.05] text-[#f5f0e8]">
                    {item.company}
                  </h3>
                  <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#5ef2ff] mt-2">
                    {item.title}
                  </p>

                  <p className="mt-5 text-sm md:text-[15px] leading-relaxed text-[#f5f0e8]/75">
                    {t(item.description, locale)}
                  </p>

                  <ul className="mt-5 space-y-2 text-xs md:text-sm text-[#a89d91]">
                    {item.achievements.map((a, i) => (
                      <li key={i} className="flex gap-2.5 leading-snug">
                        <span className="text-[#5ef2ff] mt-0.5">—</span>
                        <span>{t(a, locale)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-7 pt-5 border-t border-white/10">
                  {item.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 font-mono text-[10px] tracking-wider text-[#f5f0e8]/85"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Footer hint + smooth desktop progress bar */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 md:px-14 mt-8">
          <div className="hidden lg:block h-[2px] w-full bg-white/10 rounded-full overflow-hidden mb-4">
            <div ref={barRef} className="h-full w-full bg-gradient-to-r from-[#5ef2ff] to-[#ff8a3d] origin-left scale-x-0" />
          </div>
          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em] uppercase text-[#a89d91]">
            <span>
              {locale === "en"
                ? "Generative ASCII field · reactive to pointer"
                : "Medan ASCII generatif · bereaksi pada kursor"}
            </span>
            <span className="hidden lg:inline">
              {locale === "en" ? "Keep scrolling →" : "Terus gulir →"}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
