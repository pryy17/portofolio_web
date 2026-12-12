"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { intro, profile, t, ui } from "@/content/portfolio"
import { useLocale } from "@/components/chrome/locale-context"
import { ForestFoliage } from "@/components/fx/forest-foliage"
import { gsap, prefersReducedMotion } from "@/lib/motion"

const FLOCK = [
  { left: "8%", top: "14%", w: 165, opacity: 0.9, blur: "", delay: "0s", dx: "58vw", dy: "-14vh", sc: 1.15, rot: 4 },
  { left: "24%", top: "22%", w: 112, opacity: 0.72, blur: "blur-[0.6px]", delay: "-1.3s", dx: "46vw", dy: "-10vh", sc: 1.05, rot: -3 },
  { left: "52%", top: "11%", w: 84, opacity: 0.56, blur: "blur-[1px]", delay: "-2.6s", dx: "36vw", dy: "-8vh", sc: 0.95, rot: 6 },
  { left: "16%", top: "36%", w: 96, opacity: 0.65, blur: "blur-[0.8px]", delay: "-0.8s", dx: "52vw", dy: "-18vh", sc: 1.1, rot: -5 },
  { left: "66%", top: "24%", w: 72, opacity: 0.48, blur: "blur-[1.2px]", delay: "-3.4s", dx: "28vw", dy: "-12vh", sc: 0.9, rot: 3 },
  { left: "38%", top: "17%", w: 132, opacity: 0.82, blur: "", delay: "-2.1s", dx: "48vw", dy: "-15vh", sc: 1.12, rot: 2 },
]

export function IntroChapter() {
  const { locale } = useLocale()
  const sectionRef = useRef<HTMLElement>(null)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (prefersReducedMotion()) return
    const section = sectionRef.current
    if (!section) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.85,
        },
      })

      // 1. Flock of birds gliding across the misty forest canopy at staggered depths & speeds
      FLOCK.forEach((b, i) => {
        tl.to(
          `[data-flock='${i}']`,
          {
            x: b.dx,
            y: b.dy,
            scale: b.sc,
            rotation: b.rot,
            opacity: 0,
            ease: "power1.inOut",
          },
          i * 0.03,
        )
      })

      // 2. Midground real frond leaves tuck away outward 1:1 with scroll
      tl.to(
        "[data-leaf='mid-left']",
        { xPercent: -125, yPercent: -25, rotation: -28, scale: 0.88, opacity: 0, duration: 0.65, ease: "none" },
        0,
      )
      tl.to(
        "[data-leaf='mid-right']",
        { xPercent: 125, yPercent: -25, rotation: 28, scale: 0.88, opacity: 0, duration: 0.65, ease: "none" },
        0,
      )

      // 3. Foreground giant real broad leaves tuck completely off-screen left & right with scroll
      tl.to(
        "[data-leaf='front-left']",
        { xPercent: -135, yPercent: 35, rotation: -38, scale: 0.9, opacity: 0, duration: 0.6, ease: "none" },
        0,
      )
      tl.to(
        "[data-leaf='front-right']",
        { xPercent: 135, yPercent: 35, rotation: 38, scale: 0.9, opacity: 0, duration: 0.6, ease: "none" },
        0,
      )

      // 5. Editorial title rises & fades as the giant transition bird approaches
      tl.to("[data-forest='title']", { yPercent: -22, scale: 0.94, opacity: 0, ease: "power1.in" }, 0.22)

      // 6. GIANT TRANSITION BIRD: stays 100% solid, swoops cleanly from off-screen left all the way past off-screen right
      tl.fromTo(
        "[data-forest='giant-bird']",
        { x: "-115vw", y: "18vh", scale: 0.7, rotation: -12 },
        { x: "125vw", y: "-14vh", scale: 4.4, rotation: 8, duration: 0.62, ease: "none" },
        0.34,
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="intro"
      ref={sectionRef}
      data-tone="dark"
      className="relative z-10 h-[210svh] w-full bg-transparent text-[#f5f0e8]"
    >
      {/* Sticky full-viewport forest parallax stage (backdrop shared continuously with #foreword) */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col justify-between px-6 md:px-14 pt-28 pb-12">
        {/* LAYER 2: Flock of real flying birds soaring at multiple depths */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {FLOCK.map((b, i) => (
            <div
              key={i}
              data-flock={i}
              style={{ left: b.left, top: b.top, width: b.w, opacity: b.opacity }}
              className="absolute will-change-transform"
            >
              <div className="bird-glide" style={{ animationDelay: b.delay }}>
                <Image
                  src="/images/forest-bird.png"
                  alt=""
                  width={382}
                  height={542}
                  priority={i === 0}
                  sizes="180px"
                  className={`w-full h-auto brightness-[1.18] drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)] ${b.blur}`}
                />
              </div>
            </div>
          ))}
        </div>

        {/* LAYER 3: Real photographic broad leaves on left & right */}
        <ForestFoliage />

        {/* Top meta row */}
        <div className="relative z-30 flex items-center justify-between max-w-7xl mx-auto w-full font-mono text-[11px] tracking-[0.2em] uppercase text-[#d8cfc4]/80">
          <span>{t(intro.kicker, locale)}</span>
          <span className="hidden sm:inline">{profile.location} · 06°S 106°E</span>
        </div>

        {/* Center editorial display title */}
        <div
          data-forest="title"
          className="relative z-30 max-w-5xl mx-auto text-center my-auto py-8 will-change-transform"
        >
          <p className="font-mono text-xs tracking-[0.26em] uppercase text-[#5ef2ff] mb-5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            {profile.name}
          </p>
          <h1 className="font-serif font-normal text-[clamp(3.2rem,9vw,8.4rem)] leading-[0.94] tracking-[-0.025em] text-[#f5f0e8] drop-shadow-[0_14px_45px_rgba(0,0,0,0.85)]">
            {t(intro.title, locale)}
          </h1>
          <p className="mt-7 max-w-xl mx-auto text-sm md:text-base text-[#f5f0e8]/90 leading-relaxed drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]">
            {t(intro.sub, locale)}
          </p>
        </div>

        {/* Bottom bar + scroll comet */}
        <div className="relative z-30 max-w-7xl mx-auto w-full flex items-end justify-between">
          <div className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#d8cfc4]/80 max-w-xs">
            {t(profile.role, locale)}
          </div>

          <div
            className={`flex flex-col items-center gap-2 transition-opacity duration-500 ${scrolled ? "opacity-0" : "opacity-100"
              }`}
          >
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#d8cfc4]/85">
              {t(ui.scroll, locale)}
            </span>
            <div className="w-px h-10 bg-[#f5f0e8]/25 overflow-hidden relative">
              <span className="scroll-comet block w-px h-4 bg-[#5ef2ff]" />
            </div>
          </div>

          <div className="hidden sm:block font-mono text-[11px] tracking-[0.16em] uppercase text-[#d8cfc4]/80 text-right">
            00 — 08
          </div>
        </div>

        {/* GIANT TRANSITION BIRD: solid, sweeps all the way across & exits off-screen right */}
        <div
          data-forest="giant-bird"
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-40 w-[55vw] max-w-[640px] will-change-transform"
          style={{ transform: "translate3d(-115vw, 18vh, 0)" }}
        >
          <Image
            src="/images/forest-bird.png"
            alt=""
            width={382}
            height={542}
            priority
            sizes="65vw"
            className="w-full h-auto brightness-[1.22] contrast-[1.05] drop-shadow-[0_30px_80px_rgba(0,0,0,0.85)]"
          />
        </div>
      </div>
    </section>
  )
}
