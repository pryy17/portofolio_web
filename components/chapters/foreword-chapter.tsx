"use client"

import { useEffect, useMemo, useRef } from "react"
import { foreword, t } from "@/content/portfolio"
import { useLocale } from "@/components/chrome/locale-context"
import { gsap, prefersReducedMotion } from "@/lib/motion"

/** Split manifesto into crisp editorial lines so each line gets its own scroll-glint sweep. */
function splitIntoLines(text: string): string[] {
  return text
    .split(/(?<=[.;—])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

export function ForewordChapter() {
  const { locale } = useLocale()
  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const lines = useMemo(() => splitIntoLines(t(foreword.manifesto, locale)), [locale])

  useEffect(() => {
    if (prefersReducedMotion()) return
    const section = sectionRef.current
    if (!section) return

    const ctx = gsap.context(() => {
      // Subtle shimmering sheen across the "Can code feel human?" heading
      if (headingRef.current) {
        gsap.fromTo(
          headingRef.current,
          { backgroundPosition: "100% 50%" },
          {
            backgroundPosition: "0% 50%",
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 80%",
              end: "center 45%",
              scrub: 0.7,
            },
          },
        )
      }

      // Line-by-line luminous glint sweep ("efek silau / menyala tipis per baris")
      const lineEls = gsap.utils.toArray<HTMLElement>("[data-glow-line]")
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 68%",
          end: "bottom 62%",
          scrub: 0.65,
        },
      })

      lineEls.forEach((el, idx) => {
        tl.fromTo(
          el,
          {
            backgroundPosition: "100% 50%",
            filter: "drop-shadow(0 0 0px rgba(94, 242, 255, 0))",
          },
          {
            backgroundPosition: "0% 50%",
            filter: "drop-shadow(0 0 14px rgba(94, 242, 255, 0.22))",
            duration: 1,
            ease: "none",
          },
          idx * 0.72,
        )
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [locale])

  return (
    <section
      id="foreword"
      ref={sectionRef}
      data-tone="dark"
      className="relative z-10 bg-gradient-to-b from-transparent via-[#0b0706]/42 to-[#0b0706]/22 text-[#f5f0e8] py-28 md:py-44 px-6 md:px-14"
    >
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase text-[#a89d91] mb-10">
          <span className="text-[#5ef2ff]">00</span>
          <span className="w-8 h-px bg-white/20" />
          <span>{locale === "en" ? "Foreword · Manifesto" : "Pengantar · Manifesto"}</span>
        </div>

        {/* Heading with subtle warm-amber to luminous-ivory sheen on scroll */}
        <h2
          ref={headingRef}
          className="font-serif italic text-[clamp(2.4rem,6vw,5.2rem)] leading-[1.04] mb-12 bg-clip-text text-transparent"
          style={{
            backgroundImage:
              "linear-gradient(105deg, #ff8a3d 0%, #ff8a3d 34%, #fff3df 48%, #5ef2ff 54%, rgba(255, 138, 61, 0.24) 66%, rgba(255, 138, 61, 0.18) 100%)",
            backgroundSize: "240% 100%",
            backgroundPosition: "0% 50%",
            filter: "drop-shadow(0 0 22px rgba(255, 138, 61, 0.22))",
          }}
        >
          {t(foreword.question, locale)}
        </h2>

        {/* Manifesto lines — each line lights up sequentially with a thin luminous glint */}
        <div className="space-y-4 md:space-y-5 font-serif text-[clamp(1.65rem,3.5vw,3rem)] leading-[1.3] tracking-[-0.01em]">
          {lines.map((line, idx) => (
            <p
              key={`${locale}-${idx}`}
              data-glow-line
              className="bg-clip-text text-transparent will-change-[background-position,filter]"
              style={{
                backgroundImage:
                  "linear-gradient(102deg, #f5f0e8 0%, #f5f0e8 38%, #ffffff 47%, #8ef6ff 51%, rgba(245, 240, 232, 0.16) 59%, rgba(245, 240, 232, 0.14) 100%)",
                backgroundSize: "250% 100%",
                backgroundPosition: "0% 50%",
              }}
            >
              {line}
            </p>
          ))}
        </div>
      </div>
    </section>
  )
}
