"use client"

import { useState } from "react"
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react"
import { contact, principles, profile, services, t } from "@/content/portfolio"
import { useLocale } from "@/components/chrome/locale-context"
import { Magnetic } from "@/components/fx/magnetic"
import { RollText } from "@/components/fx/roll-text"
import { sound } from "@/lib/sound"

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
      className="rounded-3xl p-7 md:p-8 bg-gradient-to-br from-white/[0.09] via-white/[0.03] to-transparent border border-white/15 backdrop-blur-md transition-transform duration-200 ease-out will-change-transform flex flex-col justify-between min-h-[240px]"
    >
      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-[#5ef2ff]">
        <span>0{index + 1}</span>
        <span className="w-8 h-8 rounded-lg border border-white/20 bg-white/[0.05] flex items-center justify-center text-[#ff8a3d]">
          ◇
        </span>
      </div>
      <div className="mt-10">
        <h3 className="font-serif text-3xl text-[#f5f0e8]">{title}</h3>
        <p className="mt-3 text-sm text-[#a89d91] leading-relaxed">{body}</p>
      </div>
    </div>
  )
}

export function NextChapter() {
  const { locale } = useLocale()
  const [copied, setCopied] = useState(false)
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: "", email: "", message: "" })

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
      data-tone="dark"
      className="relative bg-[#0b0706] text-[#f5f0e8] pt-28 md:pt-40 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-14">
        {/* Services */}
        <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase text-[#a89d91] mb-4">
          <span className="text-[#5ef2ff]">08</span>
          <span className="w-8 h-px bg-white/20" />
          <span>{t(contact.kicker, locale)}</span>
        </div>

        <h2 className="font-serif text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[0.98] tracking-[-0.02em] mb-12">
          {locale === "en" ? "How we can work together" : "Bagaimana kita bisa bekerja sama"}
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          {services.map((s, idx) => (
            <GlassTiltCard key={s.title.en} index={idx} title={t(s.title, locale)} body={t(s.body, locale)} />
          ))}
        </div>

        {/* Design Principles */}
        <div className="mt-28 pt-16 border-t border-white/10">
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#a89d91] mb-8">
            {locale === "en" ? "Principles for the next five years" : "Prinsip untuk lima tahun ke depan"}
          </div>
          <div className="divide-y divide-white/10">
            {principles.map((p, idx) => (
              <div
                key={p.en}
                className="group py-7 md:py-9 flex flex-wrap items-baseline justify-between gap-4 transition-colors"
              >
                <span className="font-mono text-xs text-[#5ef2ff]">0{idx + 1}</span>
                <p className="font-serif text-[clamp(2rem,4.8vw,4.2rem)] leading-none text-[#f5f0e8] group-hover:text-[#ff8a3d] transition-colors flex-1 md:ml-10">
                  {t(p, locale)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Stage */}
        <div className="mt-28 pt-16 border-t border-white/10 grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6">
            <h3 className="font-serif text-[clamp(3rem,6.5vw,5.8rem)] leading-[0.95] tracking-[-0.02em]">
              {t(contact.headline, locale)}
            </h3>
            <p className="mt-6 text-base md:text-lg text-[#a89d91] max-w-md leading-relaxed">
              {t(contact.body, locale)}
            </p>

            {/* Email copy + direct links */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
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

              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 px-5 rounded-full border border-white/20 hover:border-white/50 font-mono text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.36 9.36 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.81 0 .27.18.6.69.49A10.26 10.26 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z" />
                </svg>
                <span>GitHub</span>
              </a>

              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 px-5 rounded-full border border-white/20 hover:border-white/50 font-mono text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2"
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
            onSubmit={handleSubmit}
            className="lg:col-span-6 rounded-3xl border border-white/12 bg-[#140e0c] p-6 sm:p-8 space-y-4"
          >
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5ef2ff] mb-2 flex items-center gap-2">
              <Mail className="w-3.5 h-3.5" />
              <span>{t(contact.cta, locale)}</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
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
              required
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder={locale === "en" ? "Tell me about your project or role…" : "Ceritakan proyek atau posisi yang Anda tawarkan…"}
              className="w-full p-4 rounded-xl bg-[#0b0706] border border-white/15 text-sm text-[#f5f0e8] placeholder:text-[#a89d91] focus:outline-none focus:border-[#5ef2ff] resize-none"
            />
            <div className="flex items-center justify-between gap-4 pt-1">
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
      <footer className="mt-28 border-t border-white/10 py-8">
        <div className="overflow-hidden py-4">
          <div className="marquee-track font-serif italic text-[clamp(2.2rem,5vw,4.4rem)] text-[#f5f0e8]/20 select-none">
            {Array.from({ length: 4 }).map((_, i) => (
              <span key={i} className="mx-8 whitespace-nowrap">
                The Age of Authored Intelligence · {profile.name} · 2027 ·
              </span>
            ))}
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 md:px-14 pt-4 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#a89d91]">
          <span>© 2027 {profile.name}</span>
          <span>Next.js · GSAP · Lenis · Web Audio</span>
        </div>
      </footer>
    </section>
  )
}
