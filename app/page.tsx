import Image from "next/image"
import { NeuralLoader } from "@/components/chrome/neural-loader"
import { TopChrome } from "@/components/chrome/top-chrome"
import { ChapterIndex } from "@/components/chrome/chapter-index"
import { ForestAmbience } from "@/components/chrome/forest-ambience"
import { SectionMusic } from "@/components/chrome/section-music"
import { IntroChapter } from "@/components/chapters/intro-chapter"
import { ForewordChapter } from "@/components/chapters/foreword-chapter"
import { SightChapter } from "@/components/chapters/sight-chapter"
import { MotionChapter } from "@/components/chapters/motion-chapter"
import { TouchChapter } from "@/components/chapters/touch-chapter"
import { VoiceChapter } from "@/components/chapters/voice-chapter"
import { MemoryChapter } from "@/components/chapters/memory-chapter"
import { SixthSenseChapter } from "@/components/chapters/sixth-sense-chapter"
import { WritingChapter } from "@/components/chapters/writing-chapter"
import { FlockTransition } from "@/components/fx/flock-transition"
import { NextChapter } from "@/components/chapters/next-chapter"

export default function HomePage() {
  return (
    <>
      <NeuralLoader />
      <TopChrome />
      <ChapterIndex />
      <ForestAmbience endSectionId="foreword" />
      <SectionMusic src="/audio/sunflower.mp3" startSectionId="voice" />
      <main>
        {/* Continuous misty rainforest backdrop spanning Section 1 (#intro), Section 2 (#foreword) & Section 3 (#sight) */}
        <div className="relative bg-[#0b0706]">
          <div
            aria-hidden="true"
            className="pointer-events-none sticky top-0 h-[100svh] w-full -mb-[100svh] overflow-hidden z-0"
          >
            <Image
              src="/images/forest-bg.jpg"
              alt="Misty tropical rainforest canopy"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center scale-[1.04]"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 68% 58% at 50% 42%, rgba(11,7,6,0.24) 0%, rgba(11,7,6,0.7) 100%)",
              }}
            />
          </div>
          <IntroChapter />
          <ForewordChapter />
          <SightChapter />
        </div>
        <MotionChapter />
        <TouchChapter />
        <FlockTransition targetSectionId="voice" hiddenTone="light" />
        <VoiceChapter />
        <MemoryChapter />
        <SixthSenseChapter />
        <WritingChapter />
        <FlockTransition targetSectionId="next" hiddenTone="light" />
        <NextChapter />
      </main>
    </>
  )
}
