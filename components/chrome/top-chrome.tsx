"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, VolumeX } from "lucide-react"
import { profile, t, ui } from "@/content/portfolio"
import { useLocale } from "./locale-context"
import { RollText } from "@/components/fx/roll-text"
import { sound } from "@/lib/sound"

export function TopChrome({ showHomeLink = false }: { showHomeLink?: boolean }) {
  const { locale, toggle } = useLocale()
  const [soundOn, setSoundOn] = useState(false)

  useEffect(() => {
    setSoundOn(sound.isOn())
    return sound.subscribe(setSoundOn)
  }, [])

  // Observe sections with [data-tone] to adapt top bar colors between dark & light chapters
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-tone]"))
    if (!sections.length) return

    const update = () => {
      const y = 44 // sample point under the top bar
      for (const el of sections) {
        const r = el.getBoundingClientRect()
        if (r.top <= y && r.bottom >= y) {
          const tone = el.dataset.tone || "dark"
          if (document.documentElement.dataset.tone !== tone) {
            document.documentElement.dataset.tone = tone
          }
          break
        }
      }
    }

    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update, { passive: true })
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  const scrollTop = (e: React.MouseEvent) => {
    if (showHomeLink) return
    e.preventDefault()
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { duration: 1.4 })
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  return (
    <>
      {/* Mobile subtle top blur backdrop for legibility */}
      <div
        aria-hidden="true"
        className="md:hidden fixed top-0 inset-x-0 h-20 z-40 pointer-events-none bg-gradient-to-b from-black/35 to-transparent"
      />

      <header className="fixed top-4 md:top-7 inset-x-4 md:inset-x-10 z-50 flex items-center justify-between pointer-events-none">
        {/* Brand monogram */}
        <Link
          href="/"
          onClick={scrollTop}
          aria-label={t(ui.backTop, locale)}
          className="pointer-events-auto tone-ink flex items-center gap-2.5 font-mono text-xs tracking-[0.22em] uppercase group"
        >
          <span className="font-semibold text-sm">{profile.initials}</span>
          <span className="opacity-35">/</span>
          <span className="opacity-70 group-hover:opacity-100 transition-opacity">2027</span>
        </Link>

        {/* Right glass controls */}
        <div className="pointer-events-auto flex items-center gap-2 md:gap-2.5">
          {/* Bilingual EN / ID toggle */}
          <button
            type="button"
            onClick={() => {
              sound.tick()
              toggle()
            }}
            aria-label="Switch language"
            className="glass-pill h-9 md:h-10 px-3 rounded-full font-mono text-[11px] tracking-[0.14em] uppercase flex items-center gap-1 cursor-pointer"
          >
            <span className={locale === "en" ? "opacity-100 font-semibold" : "opacity-45"}>EN</span>
            <span className="opacity-30">/</span>
            <span className={locale === "id" ? "opacity-100 font-semibold" : "opacity-45"}>ID</span>
          </button>

          {/* Sound equalizer toggle */}
          <button
            type="button"
            onClick={() => sound.toggle()}
            aria-label={t(ui.sound, locale)}
            aria-pressed={soundOn}
            className="glass-pill w-9 h-9 md:w-10 md:h-10 rounded-full inline-flex items-center justify-center gap-[3px] cursor-pointer"
          >
            {soundOn ? (
              <>
                <span className="eq-bar" />
                <span className="eq-bar" />
                <span className="eq-bar" />
                <span className="eq-bar" />
              </>
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          {/* Download CV button */}
          <a
            href={profile.resume}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t(ui.downloadCv, locale)}
            className="roll-trigger glass-pill h-9 md:h-10 px-3.5 md:px-4 rounded-full inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] uppercase"
          >
            <RollText text={t(ui.downloadCv, locale)} className="hidden sm:inline-flex" />
            <span className="sm:hidden">CV</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </header>
    </>
  )
}
