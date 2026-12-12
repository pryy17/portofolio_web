"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowDown,
  ArrowUp,
  BadgeCheck,
  CheckCheck,
  ChevronLeft,
  Lock,
  Phone,
  Send,
  Sparkles,
  Video,
} from "lucide-react"
import { sixth, t, type ScriptedDmMessage } from "@/content/portfolio"
import { useLocale } from "@/components/chrome/locale-context"
import { SplitHeadStage } from "@/components/fx/split-head-stage"
import { askTwin } from "@/lib/twin"
import { sound } from "@/lib/sound"

type LiveMsg = {
  id: string
  role: "user" | "twin"
  text: string
  time: string
}

type ScrollBeat = {
  targetCount: number
  isTyping: boolean
  unlocked: boolean
  phase: number
}

const SCRIPT_LEN = sixth.script.length

/**
 * Maps normalized scroll progress (0..1) inside the sticky stage to:
 * - how many scripted DM bubbles should be revealed (0..6), strictly one by one
 * - whether Priandy's typing indicator ("•••") is active right before his next reply
 * - whether the composer is unlocked for free user questions at the end
 */
function getScrollBeat(progress: number): ScrollBeat {
  if (progress < 0.05) return { targetCount: 0, isTyping: false, unlocked: false, phase: 0 }
  if (progress < 0.14) return { targetCount: 1, isTyping: false, unlocked: false, phase: 0 }
  if (progress < 0.21) return { targetCount: 1, isTyping: true, unlocked: false, phase: 0 }
  if (progress < 0.34) return { targetCount: 2, isTyping: false, unlocked: false, phase: 1 }
  if (progress < 0.43) return { targetCount: 3, isTyping: false, unlocked: false, phase: 1 }
  if (progress < 0.5) return { targetCount: 3, isTyping: true, unlocked: false, phase: 2 }
  if (progress < 0.63) return { targetCount: 4, isTyping: false, unlocked: false, phase: 2 }
  if (progress < 0.72) return { targetCount: 5, isTyping: false, unlocked: false, phase: 3 }
  if (progress < 0.79) return { targetCount: 5, isTyping: true, unlocked: false, phase: 3 }
  if (progress < 0.9) return { targetCount: 6, isTyping: false, unlocked: false, phase: 3 }
  return { targetCount: SCRIPT_LEN, isTyping: false, unlocked: true, phase: 4 }
}

function formatNowTime(): string {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
}

const PHASE_STEPS = [
  {
    num: "01",
    en: "Client reaches out to build a website",
    id: "Klien menghubungi untuk membuat website",
  },
  {
    num: "02",
    en: "Discovery & product direction",
    id: "Discovery & arah tampilan produk",
  },
  {
    num: "03",
    en: "Bespoke scope, stack & motion plan",
    id: "Rencana scope, stack & animasi custom",
  },
  {
    num: "04",
    en: "Workflow aligned — live Q&A unlocked",
    id: "Alur jelas — tanya bebas terbuka",
  },
]

export function SixthSenseChapter() {
  const { locale } = useLocale()
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const feedRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const lastCountRef = useRef<number>(0)
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [scrollProgress, setScrollProgress] = useState(0)
  const [displayedCount, setDisplayedCount] = useState(0)
  const [manualUnlock, setManualUnlock] = useState(false)
  const [input, setInput] = useState("")
  const [liveMessages, setLiveMessages] = useState<LiveMsg[]>([])
  const [isTwinReplying, setIsTwinReplying] = useState(false)

  // Direct, live viewport measurement for the sticky DM stage (always accurate with Lenis, images, and resize)
  useEffect(() => {
    let rafId = 0

    const measure = () => {
      rafId = 0
      const stage = stageRef.current
      if (!stage) return
      const rect = stage.getBoundingClientRect()
      const vh = window.innerHeight || 1
      const leadIn = vh * 0.14
      const scrollable = Math.max(1, rect.height - vh + leadIn)
      const raw = (leadIn - rect.top) / scrollable
      const clamped = Math.min(1, Math.max(0, raw))
      setScrollProgress((prev) => (Math.abs(prev - clamped) > 0.002 ? clamped : prev))
    }

    const scheduleMeasure = () => {
      if (!rafId) rafId = requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener("scroll", scheduleMeasure, { passive: true })
    window.addEventListener("resize", scheduleMeasure, { passive: true })

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener("scroll", scheduleMeasure)
      window.removeEventListener("resize", scheduleMeasure)
    }
  }, [])

  // Clean up any pending simulated typing timer on unmount
  useEffect(() => {
    return () => {
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current)
    }
  }, [])

  const beat = useMemo(() => {
    if (manualUnlock || liveMessages.length > 0) {
      return { targetCount: SCRIPT_LEN, isTyping: false, unlocked: true, phase: 4 }
    }
    return getScrollBeat(scrollProgress)
  }, [manualUnlock, liveMessages.length, scrollProgress])

  // Paced one-by-one reveal: even if the user scrolls fast, bubbles cascade in one at a time
  useEffect(() => {
    if (displayedCount === beat.targetCount) return
    const goingForward = displayedCount < beat.targetCount
    const delay = goingForward ? (manualUnlock ? 160 : 240) : 110
    const timer = setTimeout(() => {
      setDisplayedCount((prev) => {
        if (prev < beat.targetCount) return prev + 1
        if (prev > beat.targetCount) return prev - 1
        return prev
      })
    }, delay)
    return () => clearTimeout(timer)
  }, [displayedCount, beat.targetCount, manualUnlock])

  const visibleScript: ScriptedDmMessage[] = useMemo(
    () => sixth.script.slice(0, displayedCount),
    [displayedCount],
  )

  const isCatchingUpToPriandy =
    displayedCount < beat.targetCount && sixth.script[displayedCount]?.sender === "priandy"
  const showTypingBubble =
    isTwinReplying ||
    isCatchingUpToPriandy ||
    (displayedCount === beat.targetCount && beat.isTyping)
  const isUnlocked = beat.unlocked && displayedCount === SCRIPT_LEN

  // Soft sound tick whenever a new scripted message appears
  useEffect(() => {
    if (displayedCount > lastCountRef.current) {
      sound.tick()
    }
    lastCountRef.current = displayedCount
  }, [displayedCount])

  // Auto-scroll the iPhone message thread whenever messages or typing indicator update
  useEffect(() => {
    const feed = feedRef.current
    if (!feed) return
    const raf = requestAnimationFrame(() => {
      feed.scrollTo({
        top: feed.scrollHeight,
        behavior: "smooth",
      })
    })
    return () => cancelAnimationFrame(raf)
  }, [displayedCount, showTypingBubble, isUnlocked, liveMessages.length])

  const jumpToChatEnd = useCallback(() => {
    setManualUnlock(true)
    sound.tick()
    const stage = stageRef.current
    if (stage) {
      const targetY =
        stage.getBoundingClientRect().top + window.scrollY + stage.offsetHeight - window.innerHeight
      if (window.__lenis) {
        window.__lenis.scrollTo(targetY, { duration: 1.0 })
      } else {
        window.scrollTo({ top: targetY, behavior: "smooth" })
      }
    }
    setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true })
    }, 650)
  }, [])

  const replayScrollStory = useCallback(() => {
    setManualUnlock(false)
    setLiveMessages([])
    setIsTwinReplying(false)
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current)
    const stage = stageRef.current
    if (stage) {
      const targetY = stage.getBoundingClientRect().top + window.scrollY
      if (window.__lenis) {
        window.__lenis.scrollTo(targetY, { duration: 1.1 })
      } else {
        window.scrollTo({ top: targetY, behavior: "smooth" })
      }
    }
  }, [])

  const submitQuestion = useCallback(
    (question: string) => {
      const q = question.trim()
      if (!q) return
      setManualUnlock(true)
      setDisplayedCount(SCRIPT_LEN)
      sound.tick()
      const nowTime = formatNowTime()
      const userId = `u-${Date.now()}`
      setLiveMessages((prev) => [...prev, { id: userId, role: "user", text: q, time: nowTime }])
      setInput("")
      setIsTwinReplying(true)

      if (replyTimerRef.current) clearTimeout(replyTimerRef.current)
      replyTimerRef.current = setTimeout(() => {
        const reply = askTwin(q, locale)
        sound.tick()
        setLiveMessages((prev) => [
          ...prev,
          { id: `t-${Date.now()}`, role: "twin", text: reply, time: formatNowTime() },
        ])
        setIsTwinReplying(false)
      }, 420)
    },
    [locale],
  )

  // Allow wheel scrolling inside the iPhone thread once unlocked without trapping page scroll at boundaries
  const handleFeedWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!isUnlocked) return
    const el = feedRef.current
    if (!el) return
    const canScrollUp = el.scrollTop > 0
    const canScrollDown = el.scrollTop + el.clientHeight < el.scrollHeight - 2
    if ((e.deltaY < 0 && canScrollUp) || (e.deltaY > 0 && canScrollDown)) {
      e.stopPropagation()
    }
  }

  const lastVisibleSender =
    liveMessages.length > 0
      ? liveMessages[liveMessages.length - 1].role === "user"
        ? "client"
        : "priandy"
      : visibleScript[visibleScript.length - 1]?.sender ?? "client"

  const glowCyan = isUnlocked || showTypingBubble || lastVisibleSender === "priandy"
  const progressPct = isUnlocked ? 100 : Math.min(100, Math.round((scrollProgress / 0.9) * 100))

  return (
    <section
      id="sixth-sense"
      ref={sectionRef}
      data-tone="dark"
      className="relative bg-[#0b0706] text-[#f5f0e8] pt-28 md:pt-40 pb-20 md:pb-28 px-6 md:px-14"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="max-w-3xl mb-14">
          <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase text-[#a89d91] mb-4">
            <span className="text-[#5ef2ff]">06</span>
            <span className="w-8 h-px bg-white/20" />
            <span>{t(sixth.kicker, locale)}</span>
          </div>
          <h2 className="font-serif text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[0.98] tracking-[-0.02em]">
            {t(sixth.headline, locale)}
          </h2>
          <p className="mt-5 text-base md:text-lg text-[#a89d91] leading-relaxed">{t(sixth.body, locale)}</p>
        </div>

        {/* Split-head living cinema hero stage */}
        <SplitHeadStage locale={locale} />
      </div>

      {/* Scroll-Driven iPhone Direct Message Stage (native sticky — reveals strictly one bubble per scroll beat) */}
      <div ref={stageRef} className="relative max-w-7xl mx-auto h-[480vh] md:h-[540vh]">
        <div className="sticky top-0 min-h-[100svh] flex flex-col justify-center py-5 lg:py-10">
          <div className="grid lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-12 items-center w-full">
            {/* Left Editorial Narrative & Scroll Progress Rail */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-3 lg:space-y-6">
              <div>
                <div className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[10px] tracking-[0.2em] uppercase">
                  <span className="relative flex h-2 w-2">
                    <span
                      className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                        isUnlocked ? "bg-[#5ef2ff]" : "bg-[#ff8a3d]"
                      }`}
                    />
                    <span
                      className={`relative inline-flex rounded-full h-2 w-2 ${
                        isUnlocked ? "bg-[#5ef2ff]" : "bg-[#ff8a3d]"
                      }`}
                    />
                  </span>
                  <span className={isUnlocked ? "text-[#5ef2ff]" : "text-[#f5f0e8]/85"}>
                    {isUnlocked
                      ? locale === "en"
                        ? "LIVE CHAT UNLOCKED"
                        : "CHAT BEBAS TERBUKA"
                      : locale === "en"
                        ? `SCROLL-DRIVEN DM · ${displayedCount}/${SCRIPT_LEN}`
                        : `DM BERBASIS SCROLL · ${displayedCount}/${SCRIPT_LEN}`}
                  </span>
                </div>

                <h3 className="font-serif text-[1.45rem] sm:text-3xl lg:text-[clamp(2.2rem,3.6vw,3.2rem)] leading-[1.06] tracking-[-0.02em] mt-2.5 lg:mt-5 text-[#f5f0e8]">
                  {isUnlocked
                    ? locale === "en"
                      ? "Now the thread is yours — ask anything."
                      : "Sekarang giliranmu — tanya bebas apa saja."
                    : locale === "en"
                      ? "A real client DM, unfolding as you scroll."
                      : "Direct message klien, membalas tiap guliran."}
                </h3>

                <p className="mt-3.5 text-sm md:text-base text-[#a89d91] leading-relaxed hidden lg:block">
                  {isUnlocked
                    ? locale === "en"
                      ? "Type your own question inside the iPhone below or tap a quick prompt. Answers run 100% locally in your browser."
                      : "Ketik pertanyaanmu langsung di layar iPhone atau pilih topik cepat. Semua jawaban berjalan 100% lokal di browser."
                    : locale === "en"
                      ? "Keep scrolling to see each message and reply arrive one by one — at the end, the keyboard unlocks so you can ask freely."
                      : "Terus gulir ke bawah untuk melihat tiap chat dan balasannya muncul satu per satu — di akhir kolom chat terbuka untuk bertanya bebas."}
                </p>
              </div>

              {/* 4-Phase Scroll Progress Steps (Desktop) */}
              <div className="hidden lg:block space-y-3 pt-2">
                <div className="h-[2px] w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#ff8a3d] via-[#5ef2ff] to-[#5ef2ff] transition-[width] duration-200 ease-out"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <ol className="space-y-2.5 pt-2">
                  {PHASE_STEPS.map((step, idx) => {
                    const active = beat.phase >= idx + 1 || (idx === 0 && displayedCount >= 1)
                    const current =
                      (idx === 3 && isUnlocked) ||
                      (!isUnlocked && displayedCount > 0 && beat.phase === idx)
                    return (
                      <li
                        key={step.num}
                        className={`flex items-center gap-3 text-sm transition-all duration-300 ${
                          current
                            ? "text-[#f5f0e8] translate-x-1"
                            : active
                              ? "text-[#f5f0e8]/70"
                              : "text-[#a89d91]/40"
                        }`}
                      >
                        <span
                          className={`font-mono text-[10px] w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                            current
                              ? "border-[#5ef2ff] text-[#5ef2ff] bg-[#5ef2ff]/12"
                              : active
                                ? "border-white/25 text-[#f5f0e8]/80 bg-white/[0.04]"
                                : "border-white/10 text-[#a89d91]/40"
                          }`}
                        >
                          {step.num}
                        </span>
                        <span>{locale === "en" ? step.en : step.id}</span>
                      </li>
                    )
                  })}
                </ol>
              </div>

              {/* Action controls */}
              <div className="hidden lg:flex flex-wrap items-center gap-3 pt-2">
                {!isUnlocked ? (
                  <button
                    type="button"
                    data-interactive="1"
                    onClick={jumpToChatEnd}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] hover:border-[#5ef2ff]/50 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#f5f0e8] transition-colors cursor-pointer"
                  >
                    <span>{t(sixth.skipToChat, locale)}</span>
                    <ArrowDown className="w-3.5 h-3.5 text-[#5ef2ff]" />
                  </button>
                ) : (
                  <button
                    type="button"
                    data-interactive="1"
                    onClick={replayScrollStory}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] hover:border-[#5ef2ff]/50 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#a89d91] hover:text-[#f5f0e8] transition-colors cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5 text-[#5ef2ff]" />
                    <span>{locale === "en" ? "Replay scroll story" : "Ulang animasi scroll"}</span>
                  </button>
                )}
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#a89d91] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#ff8a3d]" />
                  {locale === "en" ? "Instant · Zero API" : "Instan · Tanpa API"}
                </span>
              </div>
            </div>

            {/* Right Column: Realistic iPhone 16 Pro Titanium Mockup */}
            <div className="lg:col-span-7 flex justify-center items-center relative">
              {/* Dynamic ambient aura behind the iPhone */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 rounded-full blur-3xl transition-all duration-700"
                style={{
                  background: glowCyan
                    ? "radial-gradient(circle at 50% 45%, rgba(94,242,255,0.16) 0%, rgba(255,138,61,0.06) 48%, rgba(11,7,6,0) 74%)"
                    : "radial-gradient(circle at 50% 45%, rgba(255,138,61,0.14) 0%, rgba(94,242,255,0.05) 48%, rgba(11,7,6,0) 74%)",
                }}
              />

              {/* iPhone Outer Titanium Frame */}
              <div className="relative w-full max-w-[384px]">
                {/* Left Side Hardware Buttons (Action + Volume Rocker) */}
                <span
                  aria-hidden="true"
                  className="hidden sm:block absolute -left-[3px] top-[112px] w-[3px] h-7 rounded-l-sm bg-gradient-to-b from-[#5a524c] via-[#342e2a] to-[#4a433e]"
                />
                <span
                  aria-hidden="true"
                  className="hidden sm:block absolute -left-[3px] top-[156px] w-[3px] h-12 rounded-l-sm bg-gradient-to-b from-[#5a524c] via-[#342e2a] to-[#4a433e]"
                />
                <span
                  aria-hidden="true"
                  className="hidden sm:block absolute -left-[3px] top-[216px] w-[3px] h-12 rounded-l-sm bg-gradient-to-b from-[#5a524c] via-[#342e2a] to-[#4a433e]"
                />
                {/* Right Side Power Button */}
                <span
                  aria-hidden="true"
                  className="hidden sm:block absolute -right-[3px] top-[174px] w-[3px] h-16 rounded-r-sm bg-gradient-to-b from-[#5a524c] via-[#342e2a] to-[#4a433e]"
                />

                {/* Metallic Bezel Shell */}
                <div className="relative rounded-[52px] p-[9px] bg-gradient-to-b from-[#443d38] via-[#211c19] to-[#322b27] shadow-[0_32px_90px_rgba(0,0,0,0.82),inset_0_1px_1px_rgba(255,255,255,0.32),inset_0_-1px_1px_rgba(0,0,0,0.65)] ring-1 ring-white/15">
                  {/* Inner OLED Screen */}
                  <div className="relative rounded-[43px] bg-[#0a0807] overflow-hidden flex flex-col h-[min(600px,calc(100svh-10.5rem))] min-h-[420px] lg:h-[min(710px,calc(100svh-6rem))] lg:min-h-[520px] border border-black">
                    {/* Subtle OLED screen reflection sheen */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/[0.045] to-transparent z-20"
                    />

                    {/* iOS Status Bar + Dynamic Island */}
                    <div className="relative z-20 flex items-center justify-between px-6 pt-3 pb-2 select-none shrink-0 bg-[#0e0b09]/90 backdrop-blur-md">
                      <span className="font-sans text-[12px] font-semibold tracking-tight text-[#f5f0e8] tabular-nums w-12">
                        9:41
                      </span>

                      {/* Dynamic Island */}
                      <div
                        className={`h-[26px] rounded-full bg-black border border-white/[0.09] flex items-center justify-center gap-1.5 px-3 transition-all duration-500 shadow-inner ${
                          showTypingBubble || isUnlocked ? "w-[126px]" : "w-[96px]"
                        }`}
                      >
                        {showTypingBubble ? (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-[#5ef2ff] animate-pulse" />
                            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5ef2ff]">
                              {locale === "en" ? "Typing" : "Mengetik"}
                            </span>
                          </>
                        ) : isUnlocked ? (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-[#5ef2ff]" />
                            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#f5f0e8]/90">
                              {locale === "en" ? "Live DM" : "DM Aktif"}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="w-2 h-2 rounded-full bg-[#15151a] ring-1 ring-white/10" />
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0e2024]" />
                          </>
                        )}
                      </div>

                      {/* Signal / Battery */}
                      <div className="flex items-center justify-end gap-1.5 text-[#f5f0e8] w-12">
                        <svg width="14" height="10" viewBox="0 0 14 10" fill="currentColor" aria-hidden="true">
                          <rect x="0" y="6.5" width="2.2" height="3.5" rx="0.6" />
                          <rect x="3.4" y="4.5" width="2.2" height="5.5" rx="0.6" />
                          <rect x="6.8" y="2.2" width="2.2" height="7.8" rx="0.6" />
                          <rect x="10.2" y="0" width="2.2" height="10" rx="0.6" />
                        </svg>
                        <div className="flex items-center">
                          <div className="w-[20px] h-[10px] rounded-[3px] border border-white/50 p-[1.5px] flex items-center">
                            <div className="w-[82%] h-full rounded-[1.5px] bg-[#f5f0e8]" />
                          </div>
                          <div className="w-[1.5px] h-[4px] rounded-r-sm bg-white/50 ml-[1px]" />
                        </div>
                      </div>
                    </div>

                    {/* iOS Direct Message Header */}
                    <div className="relative z-20 flex items-center justify-between px-3.5 py-2.5 bg-[#120e0c]/92 backdrop-blur-xl border-b border-white/[0.08] shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[#5ef2ff] flex items-center" aria-hidden="true">
                          <ChevronLeft className="w-5 h-5" />
                        </span>
                        {/* Priandy Avatar */}
                        <div className="relative shrink-0">
                          <div className="w-9 h-9 rounded-full p-[1.5px] bg-gradient-to-tr from-[#ff8a3d] via-[#5ef2ff] to-[#5ef2ff]">
                            <div className="w-full h-full rounded-full bg-[#16110e] flex items-center justify-center font-serif text-sm text-[#f5f0e8]">
                              P
                            </div>
                          </div>
                          <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#34d399] ring-2 ring-[#120e0c]" />
                        </div>
                        <div className="leading-tight">
                          <div className="flex items-center gap-1">
                            <span className="text-[13.5px] font-semibold text-[#f5f0e8]">Priandy</span>
                            <BadgeCheck className="w-3.5 h-3.5 text-[#5ef2ff] fill-[#5ef2ff]/20" />
                          </div>
                          <p
                            className={`text-[10.5px] transition-colors ${
                              showTypingBubble ? "text-[#5ef2ff]" : "text-[#a89d91]"
                            }`}
                          >
                            {showTypingBubble
                              ? locale === "en"
                                ? "typing…"
                                : "sedang mengetik…"
                              : isUnlocked
                                ? locale === "en"
                                  ? "Active now · Ask anything"
                                  : "Aktif sekarang · Tanya bebas"
                                : locale === "en"
                                  ? "Direct Message · Web Engineer"
                                  : "Direct Message · Web Engineer"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 pr-1 text-[#f5f0e8]/55">
                        <Phone className="w-4 h-4" aria-hidden="true" />
                        <Video className="w-4 h-4" aria-hidden="true" />
                      </div>
                    </div>

                    {/* Message Thread Feed */}
                    <div
                      ref={feedRef}
                      onWheel={handleFeedWheel}
                      className={`relative flex-1 px-3.5 py-4 space-y-3 no-scrollbar ${
                        isUnlocked ? "overflow-y-auto" : "overflow-y-hidden"
                      }`}
                      style={{
                        background:
                          "radial-gradient(ellipse 90% 45% at 50% 0%, rgba(94,242,255,0.045) 0%, transparent 70%), linear-gradient(180deg, #0b0807 0%, #0e0a08 100%)",
                      }}
                    >
                      {/* Timestamp divider */}
                      <div className="flex justify-center pb-1">
                        <span className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#a89d91]/75 bg-white/[0.04] border border-white/[0.06] rounded-full px-2.5 py-0.5">
                          {locale === "en" ? "Today · 09:41" : "Hari ini · 09:41"}
                        </span>
                      </div>

                      {/* Initial empty waiting cue before the first scroll step */}
                      {visibleScript.length === 0 && !showTypingBubble && (
                        <div className="h-[68%] flex flex-col items-center justify-center text-center px-6 space-y-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#ff8a3d]/25 to-[#5ef2ff]/25 border border-white/15 flex items-center justify-center font-serif text-xl text-[#f5f0e8]">
                            P
                          </div>
                          <div>
                            <p className="text-[13px] font-medium text-[#f5f0e8]">
                              {locale === "en" ? "Direct Message · Priandy" : "Direct Message · Priandy"}
                            </p>
                            <p className="text-[11px] text-[#a89d91] mt-1 leading-relaxed">
                              {locale === "en"
                                ? "Scroll down to watch the client inquiry & replies appear one by one."
                                : "Gulir ke bawah untuk melihat chat klien & balasan muncul satu per satu."}
                            </p>
                          </div>
                          <div className="pt-1 flex flex-col items-center gap-1.5 text-[#5ef2ff]">
                            <ArrowDown className="w-4 h-4 animate-bounce" />
                            <span className="font-mono text-[9px] uppercase tracking-[0.2em]">
                              {locale === "en" ? "Scroll" : "Gulir"}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Scripted Client ↔ Priandy DM Messages (one by one) */}
                      {visibleScript.map((msg, idx) => {
                        const isClient = msg.sender === "client"
                        const isLatestClient =
                          isClient && idx === visibleScript.length - 1 && liveMessages.length === 0
                        return (
                          <div
                            key={msg.id}
                            className={`dm-bubble-in flex flex-col ${isClient ? "items-end" : "items-start"}`}
                          >
                            <div
                              className={`flex items-end gap-2 max-w-[88%] ${
                                isClient ? "flex-row-reverse" : "flex-row"
                              }`}
                            >
                              {!isClient && (
                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#5ef2ff]/30 to-[#ff8a3d]/30 border border-white/15 flex items-center justify-center font-serif text-[11px] text-[#f5f0e8] shrink-0 mb-0.5">
                                  P
                                </div>
                              )}
                              <div
                                className={`px-3.5 py-2.5 text-[12.5px] leading-[1.48] ${
                                  isClient
                                    ? "rounded-[20px] rounded-br-[6px] bg-gradient-to-br from-[#f5f0e8] to-[#e6dccf] text-[#14100d] shadow-[0_6px_20px_rgba(0,0,0,0.28)]"
                                    : "rounded-[20px] rounded-bl-[6px] bg-white/[0.08] border border-white/[0.11] text-[#f5f0e8]/95 backdrop-blur-md"
                                }`}
                              >
                                <p className="whitespace-pre-line">{t(msg.text, locale)}</p>

                                {/* Optional embedded rich Scope Card */}
                                {msg.card && (
                                  <div className="mt-2.5 rounded-xl bg-[#0b0706]/85 border border-[#5ef2ff]/25 p-2.5 space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-mono text-[8.5px] tracking-[0.18em] uppercase text-[#5ef2ff]">
                                        {t(msg.card.eyebrow, locale)}
                                      </span>
                                      <Sparkles className="w-3 h-3 text-[#ff8a3d]" />
                                    </div>
                                    <div className="font-serif text-[15px] leading-tight text-[#f5f0e8]">
                                      {t(msg.card.title, locale)}
                                    </div>
                                    <div className="font-mono text-[9.5px] text-[#a89d91]">
                                      {t(msg.card.meta, locale)}
                                    </div>
                                    <div className="flex flex-wrap gap-1 pt-0.5">
                                      {msg.card.tags.map((tag) => (
                                        <span
                                          key={tag}
                                          className="font-mono text-[8.5px] px-1.5 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-[#f5f0e8]/80"
                                        >
                                          {tag}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div
                              className={`mt-1 flex items-center gap-1 font-mono text-[9px] text-[#a89d91]/65 ${
                                isClient ? "pr-1" : "pl-8"
                              }`}
                            >
                              <span>{msg.time}</span>
                              {isClient && (
                                <CheckCheck
                                  className={`w-3 h-3 ${
                                    isLatestClient && !showTypingBubble ? "text-[#a89d91]/70" : "text-[#5ef2ff]"
                                  }`}
                                />
                              )}
                            </div>
                          </div>
                        )
                      })}

                      {/* Unlocked Banner Separator once scripted DM finishes */}
                      {isUnlocked && (
                        <div className="dm-bubble-in py-1.5 flex items-center gap-2">
                          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#5ef2ff]/35 to-transparent" />
                          <span className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.14em] uppercase text-[#5ef2ff] px-2.5 py-1 rounded-full bg-[#5ef2ff]/10 border border-[#5ef2ff]/25">
                            <Sparkles className="w-2.5 h-2.5" />
                            {t(sixth.unlockedBanner, locale)}
                          </span>
                          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#5ef2ff]/35 to-transparent" />
                        </div>
                      )}

                      {/* Free-form User ↔ AI Twin Live Messages */}
                      {liveMessages.map((m) => {
                        const isUser = m.role === "user"
                        return (
                          <div
                            key={m.id}
                            className={`dm-bubble-in flex flex-col ${isUser ? "items-end" : "items-start"}`}
                          >
                            <div
                              className={`flex items-end gap-2 max-w-[88%] ${
                                isUser ? "flex-row-reverse" : "flex-row"
                              }`}
                            >
                              {!isUser && (
                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#5ef2ff]/30 to-[#ff8a3d]/30 border border-white/15 flex items-center justify-center font-serif text-[11px] text-[#f5f0e8] shrink-0 mb-0.5">
                                  P
                                </div>
                              )}
                              <div
                                className={`px-3.5 py-2.5 text-[12.5px] leading-[1.48] whitespace-pre-line ${
                                  isUser
                                    ? "rounded-[20px] rounded-br-[6px] bg-gradient-to-br from-[#5ef2ff] to-[#39cbe0] text-[#081214] font-medium shadow-[0_6px_22px_rgba(94,242,255,0.2)]"
                                    : "rounded-[20px] rounded-bl-[6px] bg-white/[0.08] border border-white/[0.11] text-[#f5f0e8]/95 backdrop-blur-md"
                                }`}
                              >
                                {m.text}
                              </div>
                            </div>
                            <div
                              className={`mt-1 flex items-center gap-1 font-mono text-[9px] text-[#a89d91]/65 ${
                                isUser ? "pr-1" : "pl-8"
                              }`}
                            >
                              <span>{m.time}</span>
                              {isUser && <CheckCheck className="w-3 h-3 text-[#5ef2ff]" />}
                            </div>
                          </div>
                        )
                      })}

                      {/* Animated Typing Indicator Bubble */}
                      {showTypingBubble && (
                        <div className="dm-bubble-in flex items-end gap-2">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#5ef2ff]/30 to-[#ff8a3d]/30 border border-white/15 flex items-center justify-center font-serif text-[11px] text-[#f5f0e8] shrink-0">
                            P
                          </div>
                          <div className="rounded-[18px] rounded-bl-[6px] bg-white/[0.08] border border-white/[0.11] px-3.5 py-3 flex items-center gap-1.5">
                            <span className="dm-typing-dot w-1.5 h-1.5 rounded-full bg-[#5ef2ff]" />
                            <span className="dm-typing-dot w-1.5 h-1.5 rounded-full bg-[#5ef2ff]" />
                            <span className="dm-typing-dot w-1.5 h-1.5 rounded-full bg-[#5ef2ff]" />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottom iPhone Composer & Home Indicator */}
                    <div className="relative z-20 px-3 pt-2 pb-2 bg-[#110d0b]/95 backdrop-blur-xl border-t border-white/[0.08] shrink-0">
                      {!isUnlocked ? (
                        /* Scroll-Locked Preview Bar with Progress & Skip */
                        <div className="space-y-2">
                          <div className="h-[2px] w-full rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-[#ff8a3d] to-[#5ef2ff] transition-[width] duration-150"
                              style={{ width: `${progressPct}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between gap-2 rounded-full border border-white/10 bg-white/[0.03] pl-3.5 pr-1.5 py-1.5">
                            <div className="flex items-center gap-2 min-w-0">
                              <Lock className="w-3.5 h-3.5 text-[#a89d91] shrink-0" />
                              <span className="text-[11.5px] text-[#a89d91] truncate">
                                {t(sixth.lockedHint, locale)}
                              </span>
                            </div>
                            <button
                              type="button"
                              data-interactive="1"
                              onClick={jumpToChatEnd}
                              className="shrink-0 rounded-full bg-white/[0.09] hover:bg-[#5ef2ff] text-[#f5f0e8] hover:text-[#0b0706] px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] transition-colors cursor-pointer"
                            >
                              {locale === "en" ? "Ask now" : "Tanya"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* Unlocked Live Free-Chat Composer */
                        <div className="dm-bubble-in space-y-2">
                          {/* Quick suggestion pills */}
                          <div className="flex flex-wrap gap-1.5 pb-0.5">
                            {sixth.suggestions.map((s) => (
                              <button
                                key={s.en}
                                type="button"
                                data-interactive="1"
                                onClick={() => submitQuestion(t(s, locale))}
                                className="shrink-0 px-2.5 py-1 rounded-full border border-white/14 bg-white/[0.04] hover:bg-[#5ef2ff]/15 hover:border-[#5ef2ff]/50 font-mono text-[10px] text-[#f5f0e8]/85 transition-colors cursor-pointer"
                              >
                                {t(s, locale)}
                              </button>
                            ))}
                          </div>

                          {/* Interactive DM Input */}
                          <form
                            onSubmit={(e) => {
                              e.preventDefault()
                              submitQuestion(input)
                            }}
                            className="flex items-center gap-1.5 rounded-full border border-[#5ef2ff]/40 bg-[#0b0706] pl-4 pr-1.5 py-1 shadow-[0_0_24px_rgba(94,242,255,0.1)] focus-within:border-[#5ef2ff]/80 transition-colors"
                          >
                            <input
                              ref={inputRef}
                              type="text"
                              value={input}
                              onChange={(e) => setInput(e.target.value)}
                              placeholder={t(sixth.placeholder, locale)}
                              className="flex-1 min-w-0 bg-transparent text-[12.5px] text-[#f5f0e8] placeholder:text-[#a89d91]/80 focus:outline-none py-1.5"
                            />
                            <button
                              type="submit"
                              data-interactive="1"
                              disabled={!input.trim()}
                              aria-label={locale === "en" ? "Send message" : "Kirim pesan"}
                              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                                input.trim()
                                  ? "bg-[#5ef2ff] text-[#081214] hover:scale-105"
                                  : "bg-white/10 text-white/35 cursor-not-allowed"
                              }`}
                            >
                              <Send className="w-3.5 h-3.5" />
                            </button>
                          </form>
                        </div>
                      )}

                      {/* iOS Home Indicator */}
                      <div className="mt-2.5 mb-0.5 flex justify-center" aria-hidden="true">
                        <span className="w-28 h-1 rounded-full bg-white/25" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
