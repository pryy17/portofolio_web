"use client"

import { useEffect, useRef, useState } from "react"
import { about, t } from "@/content/portfolio"
import { useLocale } from "@/components/chrome/locale-context"
import { ParticleName } from "@/components/fx/particle-name"
import { ScrambleStat } from "@/components/fx/scramble-stat"
import { NeuralOrbStage } from "@/components/fx/neural-orb-stage"
import { TypewriterText } from "@/components/fx/typewriter-text"
import { DewyWindowGlass } from "@/components/fx/dewy-window-glass"

export function SightChapter() {
  const { locale } = useLocale()
  const sectionRef = useRef<HTMLElement>(null)
  const descRef = useRef<HTMLDivElement>(null)
  const [descInView, setDescInView] = useState(false)
  const [leadDone, setLeadDone] = useState(false)

  useEffect(() => {
    setLeadDone(false)
  }, [locale])

  useEffect(() => {
    const el = descRef.current
    if (!el) return

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        if (entry.intersectionRatio >= 0.65) {
          setDescInView(true)
        } else if (!entry.isIntersecting) {
          setDescInView(false)
          setLeadDone(false)
        }
      },
      { threshold: [0, 0.65] },
    )

    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section
      id="sight"
      ref={sectionRef}
      data-tone="dark"
      className="relative z-10 bg-transparent text-[#f5f0e8] py-28 md:py-40 px-6 md:px-14 overflow-hidden"
    >
      {/* Thin, fresh morning-dew window glass over the shared misty rainforest backdrop (0ms scroll cost) */}
      <DewyWindowGlass />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Chapter header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-6 mb-14">
          <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase text-[#d8cfc4]/80">
            <span className="text-[#5ef2ff] font-semibold">01</span>
            <span className="w-8 h-px bg-white/20" />
            <span>{t(about.kicker, locale)}</span>
          </div>
          <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#d8cfc4]/75">
            {locale === "en" ? "Identity & Craft" : "Identitas & Karya"}
          </span>
        </div>

        {/* Kinetic Particle Specimen — disperses when out of full view, coalesces into PRIANDY in full view */}
        <ParticleName text="PRIANDY" sectionRef={sectionRef} locale={locale} />

        {/* Editorial 2-column spread */}
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-7">
            <h2 className="font-serif text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[0.98] tracking-[-0.02em] mb-8 text-[#f5f0e8] drop-shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
              {t(about.headline, locale)}
            </h2>
            <div ref={descRef}>
              <TypewriterText
                text={t(about.lead, locale)}
                active={descInView}
                cps={115}
                onComplete={() => setLeadDone(true)}
                className="text-xl md:text-2xl leading-relaxed text-[#f5f0e8]/95 font-normal mb-6 drop-shadow-[0_4px_18px_rgba(0,0,0,0.4)]"
              />
              <TypewriterText
                text={t(about.body, locale)}
                active={descInView && leadDone}
                cps={155}
                className="text-base md:text-lg leading-relaxed text-[#d8cfc4]/85 max-w-2xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]"
              />
            </div>

            {/* Editorial stats row */}
            <div className="grid grid-cols-3 gap-6 mt-12 pt-10 border-t border-white/15">
              {about.stats.map((s, idx) => (
                <div key={s.value}>
                  <ScrambleStat
                    value={s.value}
                    index={idx}
                    className="font-serif text-[clamp(2.4rem,4.5vw,4rem)] leading-none"
                  />
                  <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#d8cfc4]/75">
                    {t(s.label, locale)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right editorial living motion artwork plate */}
          <div className="lg:col-span-5">
            <NeuralOrbStage locale={locale} />
          </div>
        </div>
      </div>
    </section>
  )
}
