"use client"
/** Shared client utilities: GSAP registration, lite-mode and reduced-motion flags. */
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

export { gsap, ScrollTrigger }

/** Phones / touch tablets under 1100px: fewer frames, frozen canvases. */
export const isLite = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: coarse) and (max-width: 1099.98px)").matches

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
