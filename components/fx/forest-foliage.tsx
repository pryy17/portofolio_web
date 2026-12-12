"use client"

import Image from "next/image"

/**
 * Real photographic broad tropical leaves (elephant-ear taro, giant broad leaf, compound frond)
 * layered at midground and foreground depths on the left and right edges.
 * Scrubbed wide open on scroll by GSAP in IntroChapter.
 */
export function ForestFoliage() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-20 select-none">
      {/* MIDGROUND UPPER-LEFT: real lush compound frond (flips cleanly inward from left edge) */}
      <div
        data-leaf="mid-left"
        className="absolute -left-[5%] top-[6%] w-[26vw] max-w-[320px] min-w-[140px] origin-left will-change-transform opacity-85"
      >
        <div className="leaf-sway-slow">
          <Image
            src="/images/leaf-frond.png"
            alt=""
            width={1100}
            height={759}
            priority
            sizes="(max-width: 768px) 55vw, 540px"
            className="w-full h-auto scale-x-[-1] rotate-[12deg] blur-[1px] drop-shadow-[0_24px_45px_rgba(0,0,0,0.75)]"
          />
        </div>
      </div>

      {/* MIDGROUND UPPER-RIGHT: real lush compound frond */}
      <div
        data-leaf="mid-right"
        className="absolute -right-[5%] top-[8%] w-[26vw] max-w-[320px] min-w-[140px] origin-right will-change-transform opacity-85"
      >
        <div className="leaf-sway-slow-alt">
          <Image
            src="/images/leaf-frond.png"
            alt=""
            width={1100}
            height={759}
            priority
            sizes="(max-width: 768px) 55vw, 540px"
            className="w-full h-auto -rotate-[12deg] blur-[1px] drop-shadow-[0_24px_45px_rgba(0,0,0,0.75)]"
          />
        </div>
      </div>

      {/* FOREGROUND LOWER-LEFT: giant real tropical elephant-ear taro + broad leaf cluster */}
      <div
        data-leaf="front-left"
        className="absolute -left-[6%] -bottom-[8%] w-[28vw] max-w-[350px] min-w-[160px] origin-bottom-left will-change-transform"
      >
        <div className="relative leaf-sway">
          <Image
            src="/images/leaf-taro.png"
            alt=""
            width={737}
            height={1100}
            priority
            sizes="(max-width: 768px) 60vw, 600px"
            className="w-[78%] h-auto rotate-[34deg] brightness-[0.82] drop-shadow-[0_32px_60px_rgba(0,0,0,0.92)]"
          />
          <Image
            src="/images/leaf-broad.png"
            alt=""
            width={1000}
            height={802}
            priority
            sizes="(max-width: 768px) 55vw, 480px"
            className="w-[74%] h-auto absolute -bottom-[8%] -left-[6%] rotate-[22deg] brightness-[0.7] blur-[0.5px] drop-shadow-[0_30px_55px_rgba(0,0,0,0.95)]"
          />
        </div>
      </div>

      {/* FOREGROUND LOWER-RIGHT: giant real tropical broad leaf + taro leaf cluster */}
      <div
        data-leaf="front-right"
        className="absolute -right-[6%] -bottom-[8%] w-[28vw] max-w-[350px] min-w-[160px] origin-bottom-right will-change-transform"
      >
        <div className="relative leaf-sway-alt flex justify-end">
          <Image
            src="/images/leaf-taro.png"
            alt=""
            width={737}
            height={1100}
            priority
            sizes="(max-width: 768px) 60vw, 600px"
            className="w-[78%] h-auto scale-x-[-1] -rotate-[34deg] brightness-[0.82] drop-shadow-[0_32px_60px_rgba(0,0,0,0.92)]"
          />
          <Image
            src="/images/leaf-broad.png"
            alt=""
            width={1000}
            height={802}
            priority
            sizes="(max-width: 768px) 55vw, 480px"
            className="w-[74%] h-auto absolute -bottom-[8%] -right-[6%] scale-x-[-1] -rotate-[22deg] brightness-[0.7] blur-[0.5px] drop-shadow-[0_30px_55px_rgba(0,0,0,0.95)]"
          />
        </div>
      </div>
    </div>
  )
}
