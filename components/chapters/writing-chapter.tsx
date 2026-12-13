"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { posts } from "@/content/posts"
import { t, testimonials, ui } from "@/content/portfolio"
import { useLocale } from "@/components/chrome/locale-context"
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/motion"

export function WritingChapter() {
  const { locale } = useLocale()
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const section = sectionRef.current
    if (!section) return

    const mm = gsap.matchMedia()

    const animateCard = (card: HTMLElement, idx: number, isDesktop: boolean) => {
      const media = card.querySelector<HTMLElement>("[data-essay-media]")
      const imgWrap = card.querySelector<HTMLElement>("[data-essay-img-wrap]")
      const sheen = card.querySelector<HTMLElement>("[data-essay-sheen]")
      const badge = card.querySelector<HTMLElement>("[data-essay-badge]")
      const items = card.querySelectorAll<HTMLElement>("[data-essay-stagger]")
      const divider = card.querySelector<HTMLElement>("[data-essay-divider]")

      const colOffset = isDesktop ? (idx % 3) - 1 : 0 // -1 (left), 0 (center), 1 (right)

      const tl = gsap.timeline({ paused: true })

      // 1. 3D editorial card unfold & rise into place
      tl.fromTo(
        card,
        {
          y: isDesktop ? 92 + Math.abs(colOffset) * 18 : 64,
          x: isDesktop ? colOffset * 24 : 0,
          rotateX: 16,
          rotateY: isDesktop ? colOffset * -8 : 0,
          rotateZ: isDesktop ? colOffset * 2.2 : 0,
          scale: 0.9,
          opacity: 0,
          transformOrigin: "50% 85%",
        },
        {
          y: 0,
          x: 0,
          rotateX: 0,
          rotateY: 0,
          rotateZ: 0,
          scale: 1,
          opacity: 1,
          duration: 1.05,
          ease: "expo.out",
          clearProps: "transform",
        },
        0,
      )

      // 2. Darkroom curtain reveal on the cover frame
      if (media) {
        tl.fromTo(
          media,
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.95,
            ease: "power4.out",
            clearProps: "clipPath",
          },
          0.12,
        )
      }

      // 3. Cover image settles from zoomed-in parallax state
      if (imgWrap) {
        tl.fromTo(
          imgWrap,
          { scale: 1.24, y: -16 },
          {
            scale: 1,
            y: 0,
            duration: 1.25,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.12,
        )
      }

      // 4. Editorial plate number badge slips in
      if (badge) {
        tl.fromTo(
          badge,
          { y: -12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" },
          0.42,
        )
      }

      // 5. Specular paper sheen sweep across the card
      if (sheen) {
        tl.fromTo(
          sheen,
          { xPercent: -140, opacity: 0.9 },
          { xPercent: 180, opacity: 0, duration: 1.05, ease: "power2.inOut" },
          0.22,
        )
      }

      // 6. Typography & metadata cascade
      if (items.length) {
        tl.fromTo(
          items,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.065,
            ease: "power3.out",
          },
          0.3,
        )
      }

      // 7. Footer hairline draws across
      if (divider) {
        tl.fromTo(
          divider,
          { scaleX: 0, transformOrigin: "left center" },
          { scaleX: 1, duration: 0.7, ease: "power3.out" },
          0.46,
        )
      }

      return tl
    }

    // Header & divider entrance
    const ctx = gsap.context(() => {
      const headerEl = section.querySelector<HTMLElement>("[data-writing-header]")
      const headerRule = section.querySelector<HTMLElement>("[data-writing-rule]")

      if (headerEl) {
        const headerTl = gsap.timeline({ paused: true })
        headerTl.fromTo(
          headerEl.querySelectorAll("[data-writing-head-item]"),
          { y: 34, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, stagger: 0.08, ease: "power3.out" },
          0,
        )
        if (headerRule) {
          headerTl.fromTo(
            headerRule,
            { scaleX: 0, transformOrigin: "left center" },
            { scaleX: 1, duration: 1.0, ease: "expo.out" },
            0.12,
          )
        }

        ScrollTrigger.create({
          trigger: headerEl,
          start: "top 86%",
          onEnter: () => headerTl.play(),
          onEnterBack: () => headerTl.play(),
        })
        ScrollTrigger.create({
          trigger: headerEl,
          start: "top bottom",
          onLeaveBack: () => headerTl.pause(0),
        })
      }

      // Testimonials cards entrance
      const quoteGrid = section.querySelector<HTMLElement>("[data-quote-grid]")
      const quoteCards = gsap.utils.toArray<HTMLElement>("[data-quote-card]", section)
      if (quoteGrid && quoteCards.length) {
        const quoteTl = gsap.timeline({ paused: true })
        quoteTl.fromTo(
          quoteCards,
          { y: 54, rotateX: 10, scale: 0.95, opacity: 0, transformOrigin: "50% 85%" },
          {
            y: 0,
            rotateX: 0,
            scale: 1,
            opacity: 1,
            duration: 0.9,
            stagger: 0.12,
            ease: "expo.out",
            clearProps: "transform",
          },
        )
        ScrollTrigger.create({
          trigger: quoteGrid,
          start: "top 86%",
          onEnter: () => quoteTl.play(),
          onEnterBack: () => quoteTl.play(),
        })
        ScrollTrigger.create({
          trigger: quoteGrid,
          start: "top bottom",
          onLeaveBack: () => quoteTl.pause(0),
        })
      }
    }, section)

    // Desktop: choreographed 3-column wave with per-card 3D fold & curtain reveal
    mm.add("(min-width: 768px)", () => {
      const grid = section.querySelector<HTMLElement>("[data-essay-grid]")
      const cards = gsap.utils.toArray<HTMLElement>("[data-essay-card]", section)
      if (!grid || !cards.length) return

      const master = gsap.timeline({ paused: true })
      cards.forEach((card, idx) => {
        const cardTl = animateCard(card, idx, true)
        cardTl.paused(false)
        master.add(cardTl, idx * 0.14)
      })

      ScrollTrigger.create({
        trigger: grid,
        start: "top 82%",
        onEnter: () => master.play(),
        onEnterBack: () => master.play(),
      })

      ScrollTrigger.create({
        trigger: grid,
        start: "top bottom",
        onLeaveBack: () => master.pause(0),
      })
    })

    // Mobile: individual card reveal as each enters the viewport
    mm.add("(max-width: 767.98px)", () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-essay-card]", section)
      cards.forEach((card, idx) => {
        const cardTl = animateCard(card, idx, false)

        ScrollTrigger.create({
          trigger: card,
          start: "top 88%",
          onEnter: () => cardTl.play(),
          onEnterBack: () => cardTl.play(),
        })

        ScrollTrigger.create({
          trigger: card,
          start: "top bottom",
          onLeaveBack: () => cardTl.pause(0),
        })
      })
    })

    return () => {
      ctx.revert()
      mm.revert()
    }
  }, [])

  return (
    <section
      id="writing"
      ref={sectionRef}
      data-tone="light"
      className="relative bg-[#f4efe8] text-[#14100d] py-28 md:py-40 px-6 md:px-14"
    >
      <div className="max-w-7xl mx-auto">
        {/* Journal Header */}
        <div
          data-writing-header
          className="relative flex flex-wrap items-end justify-between gap-6 pb-8 mb-14"
        >
          <div>
            <div
              data-writing-head-item
              className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase text-[#5c5147] mb-4"
            >
              <span className="text-[#0b6e80] font-semibold">07</span>
              <span className="w-8 h-px bg-[#14100d]/25" />
              <span>{locale === "en" ? "Chapter 07 · Writing & Voices" : "Bab 07 · Tulisan & Suara"}</span>
            </div>
            <h2
              data-writing-head-item
              className="font-serif text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[0.98] tracking-[-0.02em]"
            >
              {locale === "en" ? "Field notes & perspectives" : "Catatan lapangan & perspektif"}
            </h2>
          </div>
          <span
            data-writing-head-item
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5c5147]"
          >
            {posts.length} {locale === "en" ? "Essays" : "Esai"}
          </span>
          <span
            data-writing-rule
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-px bg-[#14100d]/15"
          />
        </div>

        {/* Blog Essay Grid */}
        <div
          data-essay-grid
          className="grid md:grid-cols-3 gap-8 [perspective:1400px]"
        >
          {posts.map((post, idx) => (
            <div
              key={post.slug}
              data-essay-card
              className="will-change-transform [transform-style:preserve-3d]"
            >
              <Link
                href={`/blog/${post.slug}`}
                className="group relative h-full flex flex-col rounded-2xl overflow-hidden bg-[#fbf8f3] border border-[#14100d]/10 hover:border-[#14100d]/35 transition-[border-color,box-shadow,transform] duration-500 ease-out hover:-translate-y-1.5 shadow-[0_14px_40px_rgba(20,16,13,0.06)] hover:shadow-[0_26px_60px_rgba(20,16,13,0.12)]"
              >
                {/* Specular paper sheen sweep on entrance */}
                <span
                  data-essay-sheen
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 z-20 -skew-x-12 opacity-0 bg-gradient-to-r from-transparent via-white/55 to-transparent"
                />

                <div
                  data-essay-media
                  className="relative aspect-[16/10] bg-[#0b0706] overflow-hidden"
                >
                  <div data-essay-img-wrap className="absolute inset-0 will-change-transform">
                    <Image
                      src={post.cover}
                      alt={t(post.title, locale)}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <span
                    data-essay-badge
                    className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-[#14100d]/65 backdrop-blur-md border border-white/15 font-mono text-[10px] tracking-[0.18em] text-[#f5f0e8]"
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div
                      data-essay-stagger
                      className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#5c5147] mb-3"
                    >
                      <span>{post.date}</span>
                      <span>
                        {post.minutes} {t(ui.minRead, locale)}
                      </span>
                    </div>
                    <h3
                      data-essay-stagger
                      className="font-serif text-2xl md:text-[1.75rem] leading-[1.12] text-[#14100d] group-hover:text-[#0b6e80] transition-colors"
                    >
                      {t(post.title, locale)}
                    </h3>
                    <p
                      data-essay-stagger
                      className="mt-3 text-sm text-[#5c5147] leading-relaxed"
                    >
                      {t(post.excerpt, locale)}
                    </p>
                  </div>

                  <div className="relative mt-6 pt-4 flex items-center justify-between">
                    <span
                      data-essay-divider
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-px bg-[#14100d]/10"
                    />
                    <div data-essay-stagger className="flex flex-wrap gap-1.5">
                      {post.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-full bg-[#eae2d6] font-mono text-[10px] text-[#5c5147]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span
                      data-essay-stagger
                      className="font-mono text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-1 text-[#14100d]"
                    >
                      {t(ui.readMore, locale)}
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>

        {/* Testimonials Pull-Quote Band */}
        <div className="mt-24 pt-16 border-t border-[#14100d]/15">
          <div className="flex items-center justify-between mb-10">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#5c5147]">
              {locale === "en" ? "Notes from collaborators" : "Catatan dari kolaborator"}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 rounded-full bg-[#eae2d6] text-[#5c5147]">
              {locale === "en" ? "Sample quotes · editable in content/portfolio.ts" : "Contoh kutipan · bisa diganti di content/portfolio.ts"}
            </span>
          </div>

          <div
            data-quote-grid
            className="grid md:grid-cols-3 gap-6 md:gap-8 [perspective:1200px]"
          >
            {testimonials.map((item, idx) => (
              <blockquote
                key={idx}
                data-quote-card
                className="rounded-2xl bg-[#eae2d6]/65 border border-[#14100d]/10 p-7 flex flex-col justify-between will-change-transform"
              >
                <p className="font-serif italic text-xl md:text-2xl leading-[1.32] text-[#14100d]">
                  “{t(item.quote, locale)}”
                </p>
                <footer className="mt-6 pt-4 border-t border-[#14100d]/10 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-[#14100d]">{item.name}</div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5c5147]">
                      {item.role}
                    </div>
                  </div>
                  {item.placeholder && (
                    <span className="font-mono text-[9px] uppercase tracking-[0.14em] px-2 py-0.5 rounded bg-[#14100d]/10 text-[#5c5147]">
                      {t(ui.sample, locale)}
                    </span>
                  )}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
