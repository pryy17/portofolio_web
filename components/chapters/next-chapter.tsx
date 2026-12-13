"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react"
import { contact, principles, profile, services, t } from "@/content/portfolio"
import { useLocale } from "@/components/chrome/locale-context"
import { Magnetic } from "@/components/fx/magnetic"
import { RollText } from "@/components/fx/roll-text"
import { sound } from "@/lib/sound"
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/motion"

function GlassTiltCard({ index, title, body }: { index: number; title: string; body: string }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    setTilt({ rx: -py * 12, ry: px * 12 })
  }

  return (
    <div
      onPointerMove={onMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      className="relative overflow-hidden h-full rounded-3xl p-7 md:p-8 bg-gradient-to-br from-white/[0.09] via-white/[0.03] to-transparent border border-white/15 hover:border-white/30 backdrop-blur-md transition-[transform,border-color] duration-200 ease-out will-change-transform flex flex-col justify-between min-h-[240px]"
    >
      {/* Prismatic sheen sweep on entrance */}
      <span
        data-service-sheen
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 z-20 -skew-x-12 opacity-0 bg-gradient-to-r from-transparent via-[#5ef2ff]/25 to-transparent"
      />

      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-[#5ef2ff]">
        <span data-service-inner>0{index + 1}</span>
        <span
          data-service-glyph
          className="w-8 h-8 rounded-lg border border-white/20 bg-white/[0.05] flex items-center justify-center text-[#ff8a3d]"
        >
          ◇
        </span>
      </div>
      <div className="mt-10">
        <h3 data-service-inner className="font-serif text-3xl text-[#f5f0e8]">
          {title}
        </h3>
        <p data-service-inner className="mt-3 text-sm text-[#a89d91] leading-relaxed">
          {body}
        </p>
      </div>
    </div>
  )
}

export function NextChapter() {
  const { locale } = useLocale()
  const sectionRef = useRef<HTMLElement>(null)
  const [copied, setCopied] = useState(false)
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: "", email: "", message: "" })

  useEffect(() => {
    if (prefersReducedMotion()) return
    const section = sectionRef.current
    if (!section) return

    const mm = gsap.matchMedia()
    let playHeroBand: (() => void) | null = null
    let resetHeroBand: (() => void) | null = null

    const buildServiceCardTl = (card: HTMLElement, idx: number, isDesktop: boolean) => {
      const sheen = card.querySelector<HTMLElement>("[data-service-sheen]")
      const glyph = card.querySelector<HTMLElement>("[data-service-glyph]")
      const inner = card.querySelectorAll<HTMLElement>("[data-service-inner]")
      const colOffset = isDesktop ? (idx % 3) - 1 : 0

      const tl = gsap.timeline({ paused: true })

      // 3D prismatic fan-in
      tl.fromTo(
        card,
        {
          y: isDesktop ? 92 + Math.abs(colOffset) * 18 : 64,
          x: isDesktop ? colOffset * 28 : 0,
          rotateX: 18,
          rotateY: isDesktop ? colOffset * -10 : 0,
          rotateZ: isDesktop ? colOffset * 2.4 : 0,
          scale: 0.88,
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

      // Crystalline diamond spin
      if (glyph) {
        tl.fromTo(
          glyph,
          { rotation: -90, scale: 0.55, opacity: 0 },
          {
            rotation: 0,
            scale: 1,
            opacity: 1,
            duration: 0.85,
            ease: "back.out(1.6)",
            clearProps: "transform",
          },
          0.22,
        )
      }

      // Specular cyan sheen sweep
      if (sheen) {
        tl.fromTo(
          sheen,
          { xPercent: -140, opacity: 0.95 },
          { xPercent: 210, opacity: 0, duration: 1.05, ease: "power2.inOut" },
          0.2,
        )
      }

      // Typography cascade inside card
      if (inner.length) {
        tl.fromTo(
          inner,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.72, stagger: 0.08, ease: "power3.out" },
          0.26,
        )
      }

      return tl
    }

    const ctx = gsap.context(() => {
      // 1. Services Header ("How we can work together")
      const servicesHeader = section.querySelector<HTMLElement>("[data-next-header]")
      const headerLine = section.querySelector<HTMLElement>("[data-next-kicker-line]")
      const headerTl = gsap.timeline({ paused: true })

      if (servicesHeader) {
        headerTl.fromTo(
          servicesHeader.querySelectorAll("[data-next-head-item]"),
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, stagger: 0.1, ease: "expo.out" },
          0,
        )
        if (headerLine) {
          headerTl.fromTo(
            headerLine,
            { scaleX: 0, transformOrigin: "left center" },
            { scaleX: 1, duration: 0.7, ease: "power3.out" },
            0.12,
          )
        }
      }

      // 2. Design Principles ("Principles for the next five years")
      const principlesWrap = section.querySelector<HTMLElement>("[data-principles-wrap]")
      const principlesRule = section.querySelector<HTMLElement>("[data-principles-rule]")
      const principlesKicker = section.querySelector<HTMLElement>("[data-principles-kicker]")
      const principleRows = gsap.utils.toArray<HTMLElement>("[data-principle-row]", section)

      if (principlesWrap) {
        const pHeadTl = gsap.timeline({ paused: true })
        if (principlesRule) {
          pHeadTl.fromTo(
            principlesRule,
            { scaleX: 0, transformOrigin: "left center" },
            { scaleX: 1, duration: 0.95, ease: "expo.out" },
            0,
          )
        }
        if (principlesKicker) {
          pHeadTl.fromTo(
            principlesKicker,
            { y: 22, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" },
            0.08,
          )
        }

        ScrollTrigger.create({
          trigger: principlesWrap,
          start: "top 86%",
          onEnter: () => pHeadTl.play(),
          onEnterBack: () => pHeadTl.play(),
        })
        ScrollTrigger.create({
          trigger: principlesWrap,
          start: "top bottom",
          onLeaveBack: () => pHeadTl.pause(0),
        })

        principleRows.forEach((row) => {
          const idxEl = row.querySelector<HTMLElement>("[data-principle-idx]")
          const textEl = row.querySelector<HTMLElement>("[data-principle-text]")
          const rowRule = row.querySelector<HTMLElement>("[data-principle-rule]")

          const rowTl = gsap.timeline({ paused: true })
          if (idxEl) {
            rowTl.fromTo(
              idxEl,
              { x: -18, opacity: 0 },
              { x: 0, opacity: 1, duration: 0.65, ease: "power3.out" },
              0,
            )
          }
          if (textEl) {
            rowTl.fromTo(
              textEl,
              { yPercent: 108, skewY: 2.2, opacity: 0 },
              {
                yPercent: 0,
                skewY: 0,
                opacity: 1,
                duration: 0.95,
                ease: "expo.out",
                clearProps: "transform",
              },
              0.06,
            )
          }
          if (rowRule) {
            rowTl.fromTo(
              rowRule,
              { scaleX: 0, transformOrigin: "left center" },
              { scaleX: 1, duration: 0.9, ease: "expo.out" },
              0.14,
            )
          }

          ScrollTrigger.create({
            trigger: row,
            start: "top 88%",
            onEnter: () => rowTl.play(),
            onEnterBack: () => rowTl.play(),
          })
          ScrollTrigger.create({
            trigger: row,
            start: "top bottom",
            onLeaveBack: () => rowTl.pause(0),
          })
        })
      }

      // 3. Contact Stage (Headline + CTA + Direct Note Form)
      const contactStage = section.querySelector<HTMLElement>("[data-contact-stage]")
      if (contactStage) {
        const contactRule = contactStage.querySelector<HTMLElement>("[data-contact-rule]")
        const contactCopy = contactStage.querySelectorAll<HTMLElement>("[data-contact-copy]")
        const contactActions = contactStage.querySelectorAll<HTMLElement>("[data-contact-action]")
        const contactForm = contactStage.querySelector<HTMLElement>("[data-contact-form]")
        const contactFormSheen = contactStage.querySelector<HTMLElement>("[data-contact-sheen]")
        const contactFormItems = contactStage.querySelectorAll<HTMLElement>("[data-contact-field]")

        const contactTl = gsap.timeline({ paused: true })

        if (contactRule) {
          contactTl.fromTo(
            contactRule,
            { scaleX: 0, transformOrigin: "left center" },
            { scaleX: 1, duration: 1.0, ease: "expo.out" },
            0,
          )
        }
        if (contactCopy.length) {
          contactTl.fromTo(
            contactCopy,
            { y: 44, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.9, stagger: 0.12, ease: "expo.out" },
            0.08,
          )
        }
        if (contactActions.length) {
          contactTl.fromTo(
            contactActions,
            { y: 24, scale: 0.92, opacity: 0 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.72,
              stagger: 0.08,
              ease: "back.out(1.4)",
              clearProps: "transform",
            },
            0.34,
          )
        }
        if (contactForm) {
          contactTl.fromTo(
            contactForm,
            {
              y: 72,
              rotateX: 11,
              scale: 0.94,
              opacity: 0,
              transformOrigin: "50% 85%",
            },
            {
              y: 0,
              rotateX: 0,
              scale: 1,
              opacity: 1,
              duration: 1.05,
              ease: "expo.out",
              clearProps: "transform",
            },
            0.18,
          )
        }
        if (contactFormSheen) {
          contactTl.fromTo(
            contactFormSheen,
            { xPercent: -140, opacity: 0.85 },
            { xPercent: 210, opacity: 0, duration: 1.1, ease: "power2.inOut" },
            0.38,
          )
        }
        if (contactFormItems.length) {
          contactTl.fromTo(
            contactFormItems,
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.68, stagger: 0.075, ease: "power3.out" },
            0.38,
          )
        }

        ScrollTrigger.create({
          trigger: contactStage,
          start: "top 82%",
          onEnter: () => contactTl.play(),
          onEnterBack: () => contactTl.play(),
        })
        ScrollTrigger.create({
          trigger: contactStage,
          start: "top bottom",
          onLeaveBack: () => contactTl.pause(0),
        })
      }

      // 4. Editorial Marquee Footer
      const footerEl = section.querySelector<HTMLElement>("[data-next-footer]")
      if (footerEl) {
        const footerRule = footerEl.querySelector<HTMLElement>("[data-footer-rule]")
        const footerMarquee = footerEl.querySelector<HTMLElement>("[data-footer-marquee]")
        const footerMeta = footerEl.querySelectorAll<HTMLElement>("[data-footer-meta]")

        const footerTl = gsap.timeline({ paused: true })
        if (footerRule) {
          footerTl.fromTo(
            footerRule,
            { scaleX: 0, transformOrigin: "left center" },
            { scaleX: 1, duration: 0.95, ease: "expo.out" },
            0,
          )
        }
        if (footerMarquee) {
          footerTl.fromTo(
            footerMarquee,
            { y: 36, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.9, ease: "power3.out" },
            0.12,
          )
        }
        if (footerMeta.length) {
          footerTl.fromTo(
            footerMeta,
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: "power3.out" },
            0.26,
          )
        }

        ScrollTrigger.create({
          trigger: footerEl,
          start: "top 92%",
          onEnter: () => footerTl.play(),
          onEnterBack: () => footerTl.play(),
        })
        ScrollTrigger.create({
          trigger: footerEl,
          start: "top bottom",
          onLeaveBack: () => footerTl.pause(0),
        })
      }

      // Expose header timeline to flock-aware hero runner
      playHeroBand = () => headerTl.play()
      resetHeroBand = () => headerTl.pause(0)
    }, section)

    // Desktop: keep "How we can work together" hidden until FlockTransition reveals #next
    mm.add("(min-width: 768px)", () => {
      const grid = section.querySelector<HTMLElement>("[data-service-grid]")
      const cards = gsap.utils.toArray<HTMLElement>("[data-service-card]", section)
      if (!grid || !cards.length) return

      const cardsMaster = gsap.timeline({ paused: true })
      cards.forEach((card, idx) => {
        const cardTl = buildServiceCardTl(card, idx, true)
        cardTl.paused(false)
        cardsMaster.add(cardTl, idx * 0.14)
      })

      const resetAll = () => {
        resetHeroBand?.()
        cardsMaster.pause(0)
      }

      const playAll = () => {
        if (section.hasAttribute("data-flock-hidden")) return
        playHeroBand?.()
        cardsMaster.play()
      }

      // Start hidden
      resetAll()

      // If page loaded already at/past #next without flock hiding it, reveal immediately
      if (!section.hasAttribute("data-flock-hidden") && section.getBoundingClientRect().top < window.innerHeight * 0.85) {
        playAll()
      }

      // Reveal right when FlockTransition parts the birds over #next
      const onFlockReveal = (e: Event) => {
        const detail = (e as CustomEvent<{ targetSectionId?: string }>).detail
        if (detail?.targetSectionId !== "next") return
        playAll()
      }
      window.addEventListener("flock:reveal", onFlockReveal)

      // Re-hide whenever FlockTransition hides #next again on scroll back up
      const observer = new MutationObserver(() => {
        if (section.hasAttribute("data-flock-hidden")) {
          resetAll()
        }
      })
      observer.observe(section, { attributes: true, attributeFilter: ["data-flock-hidden"] })

      return () => {
        window.removeEventListener("flock:reveal", onFlockReveal)
        observer.disconnect()
      }
    })

    // Mobile: keep hidden until FlockTransition reveals #next, then reveal visible & scroll-in cards
    mm.add("(max-width: 767.98px)", () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-service-card]", section)
      const cardTls = cards.map((card, idx) => buildServiceCardTl(card, idx, false))
      let unlocked = !section.hasAttribute("data-flock-hidden") && section.getBoundingClientRect().top < window.innerHeight * 0.85

      const resetAll = () => {
        unlocked = false
        resetHeroBand?.()
        cardTls.forEach((tl) => tl.pause(0))
      }

      const playVisible = () => {
        if (section.hasAttribute("data-flock-hidden")) return
        unlocked = true
        playHeroBand?.()
        cards.forEach((card, idx) => {
          const r = card.getBoundingClientRect()
          if (r.top < window.innerHeight * 0.92) {
            cardTls[idx].play()
          }
        })
      }

      resetAll()
      if (!section.hasAttribute("data-flock-hidden") && section.getBoundingClientRect().top < window.innerHeight * 0.85) {
        playVisible()
      }

      cards.forEach((card, idx) => {
        const tl = cardTls[idx]
        const playCard = () => {
          if (!unlocked || section.hasAttribute("data-flock-hidden")) return
          tl.play()
        }
        ScrollTrigger.create({
          trigger: card,
          start: "top 88%",
          onEnter: playCard,
          onEnterBack: playCard,
        })
        ScrollTrigger.create({
          trigger: card,
          start: "top bottom",
          onLeaveBack: () => tl.pause(0),
        })
      })

      const onFlockReveal = (e: Event) => {
        const detail = (e as CustomEvent<{ targetSectionId?: string }>).detail
        if (detail?.targetSectionId !== "next") return
        playVisible()
      }
      window.addEventListener("flock:reveal", onFlockReveal)

      const observer = new MutationObserver(() => {
        if (section.hasAttribute("data-flock-hidden")) {
          resetAll()
        }
      })
      observer.observe(section, { attributes: true, attributeFilter: ["data-flock-hidden"] })

      return () => {
        window.removeEventListener("flock:reveal", onFlockReveal)
        observer.disconnect()
      }
    })

    return () => {
      ctx.revert()
      mm.revert()
    }
  }, [])

  const copyEmail = async () => {
    sound.tick()
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sound.tick()
    const subject = encodeURIComponent(`Portfolio Inquiry from ${form.name || "Visitor"}`)
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`)
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
    setSent(true)
    setForm({ name: "", email: "", message: "" })
  }

  return (
    <section
      id="next"
      ref={sectionRef}
      data-tone="dark"
      className="relative bg-[#0b0706] text-[#f5f0e8] pt-28 md:pt-40 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-14">
        {/* Services */}
        <div data-next-header>
          <div
            data-next-head-item
            className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase text-[#a89d91] mb-4"
          >
            <span className="text-[#5ef2ff]">08</span>
            <span data-next-kicker-line className="w-8 h-px bg-white/20" />
            <span>{t(contact.kicker, locale)}</span>
          </div>

          <h2
            data-next-head-item
            className="font-serif text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[0.98] tracking-[-0.02em] mb-12"
          >
            {locale === "en" ? "How we can work together" : "Bagaimana kita bisa bekerja sama"}
          </h2>
        </div>

        <div
          data-service-grid
          className="grid md:grid-cols-3 gap-6 [perspective:1400px]"
        >
          {services.map((s, idx) => (
            <div
              key={s.title.en}
              data-service-card
              className="will-change-transform [transform-style:preserve-3d]"
            >
              <GlassTiltCard index={idx} title={t(s.title, locale)} body={t(s.body, locale)} />
            </div>
          ))}
        </div>

        {/* Design Principles */}
        <div data-principles-wrap className="relative mt-28 pt-16">
          <span
            data-principles-rule
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-white/10"
          />
          <div
            data-principles-kicker
            className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#a89d91] mb-8"
          >
            {locale === "en" ? "Principles for the next five years" : "Prinsip untuk lima tahun ke depan"}
          </div>
          <div>
            {principles.map((p, idx) => (
              <div
                key={p.en}
                data-principle-row
                className="group relative py-7 md:py-9 flex flex-wrap items-baseline justify-between gap-4 transition-colors"
              >
                <span data-principle-idx className="font-mono text-xs text-[#5ef2ff]">
                  0{idx + 1}
                </span>
                <div className="flex-1 md:ml-10 overflow-hidden py-1">
                  <p
                    data-principle-text
                    className="font-serif text-[clamp(2rem,4.8vw,4.2rem)] leading-none text-[#f5f0e8] group-hover:text-[#ff8a3d] transition-colors will-change-transform"
                  >
                    {t(p, locale)}
                  </p>
                </div>
                {idx < principles.length - 1 && (
                  <span
                    data-principle-rule
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px bg-white/10"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Contact Stage */}
        <div
          data-contact-stage
          className="relative mt-28 pt-16 grid lg:grid-cols-12 gap-12 items-start [perspective:1400px]"
        >
          <span
            data-contact-rule
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-white/10"
          />
          <div className="lg:col-span-6">
            <h3
              data-contact-copy
              className="font-serif text-[clamp(3rem,6.5vw,5.8rem)] leading-[0.95] tracking-[-0.02em]"
            >
              {t(contact.headline, locale)}
            </h3>
            <p
              data-contact-copy
              className="mt-6 text-base md:text-lg text-[#a89d91] max-w-md leading-relaxed"
            >
              {t(contact.body, locale)}
            </p>

            {/* Email copy + direct links */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <div data-contact-action>
                <Magnetic>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="roll-trigger h-12 px-6 rounded-full bg-[#f5f0e8] text-[#14100d] hover:bg-[#5ef2ff] font-mono text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <RollText text={copied ? (locale === "en" ? "Copied!" : "Tersalin!") : profile.email} />
                  </button>
                </Magnetic>
              </div>

              <a
                data-contact-action
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 px-5 rounded-full border border-white/20 hover:border-white/50 font-mono text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.36 9.36 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.81 0 .27.18.6.69.49A10.26 10.26 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z" />
                </svg>
                <span>GitHub</span>
              </a>

              <a
                data-contact-action
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 px-5 rounded-full border border-white/20 hover:border-white/50 font-mono text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                </svg>
                <span>LinkedIn</span>
              </a>
            </div>
          </div>

          {/* Minimal Direct Note Form */}
          <form
            data-contact-form
            onSubmit={handleSubmit}
            className="relative overflow-hidden lg:col-span-6 rounded-3xl border border-white/12 bg-[#140e0c] p-6 sm:p-8 space-y-4 will-change-transform"
          >
            <span
              data-contact-sheen
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 z-10 -skew-x-12 opacity-0 bg-gradient-to-r from-transparent via-[#5ef2ff]/18 to-transparent"
            />
            <div
              data-contact-field
              className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5ef2ff] mb-2 flex items-center gap-2"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{t(contact.cta, locale)}</span>
            </div>
            <div data-contact-field className="grid sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder={locale === "en" ? "Your name" : "Nama Anda"}
                className="h-12 px-4 rounded-xl bg-[#0b0706] border border-white/15 text-sm text-[#f5f0e8] placeholder:text-[#a89d91] focus:outline-none focus:border-[#5ef2ff]"
              />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Email"
                className="h-12 px-4 rounded-xl bg-[#0b0706] border border-white/15 text-sm text-[#f5f0e8] placeholder:text-[#a89d91] focus:outline-none focus:border-[#5ef2ff]"
              />
            </div>
            <textarea
              data-contact-field
              required
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder={locale === "en" ? "Tell me about your project or role…" : "Ceritakan proyek atau posisi yang Anda tawarkan…"}
              className="w-full p-4 rounded-xl bg-[#0b0706] border border-white/15 text-sm text-[#f5f0e8] placeholder:text-[#a89d91] focus:outline-none focus:border-[#5ef2ff] resize-none"
            />
            <div data-contact-field className="flex items-center justify-between gap-4 pt-1">
              <button
                type="submit"
                className="roll-trigger h-11 px-6 rounded-full bg-[#f5f0e8] text-[#14100d] hover:bg-[#5ef2ff] font-mono text-xs uppercase tracking-[0.15em] inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <RollText text={locale === "en" ? "Send via email" : "Kirim lewat email"} />
                <ArrowUpRight className="w-4 h-4" />
              </button>
              {sent && (
                <span className="font-mono text-xs text-[#5ef2ff]">
                  {locale === "en" ? "Email client opened ✓" : "Aplikasi email terbuka ✓"}
                </span>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Editorial Marquee Footer */}
      <footer data-next-footer className="relative mt-28 py-8">
        <span
          data-footer-rule
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px bg-white/10"
        />
        <div data-footer-marquee className="overflow-hidden py-4">
          <div className="marquee-track font-serif italic text-[clamp(2.2rem,5vw,4.4rem)] text-[#f5f0e8]/20 select-none">
            {Array.from({ length: 4 }).map((_, i) => (
              <span key={i} className="mx-8 whitespace-nowrap">
                The Age of Authored Intelligence · {profile.name} · 2027 ·
              </span>
            ))}
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 md:px-14 pt-4 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#a89d91]">
          <span data-footer-meta>© 2027 {profile.name}</span>
          <span data-footer-meta>Next.js · GSAP · Lenis · Web Audio</span>
        </div>
      </footer>
    </section>
  )
}
