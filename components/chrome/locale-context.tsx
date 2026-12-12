"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import type { Locale } from "@/content/portfolio"

type Ctx = {
  locale: Locale
  setLocale: (l: Locale) => void
  toggle: () => void
}

const LocaleContext = createContext<Ctx>({
  locale: "en",
  setLocale: () => {},
  toggle: () => {},
})

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en")

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const q = params.get("lang")
      if (q === "id" || q === "en") {
        setLocaleState(q)
        document.documentElement.lang = q
        return
      }
      const saved = window.localStorage.getItem("pdh-locale")
      if (saved === "id" || saved === "en") {
        setLocaleState(saved)
        document.documentElement.lang = saved
      }
    } catch {}
  }, [])

  const setLocale = (l: Locale) => {
    setLocaleState(l)
    document.documentElement.lang = l
    try {
      window.localStorage.setItem("pdh-locale", l)
    } catch {}
  }

  const toggle = () => setLocale(locale === "en" ? "id" : "en")

  return <LocaleContext.Provider value={{ locale, setLocale, toggle }}>{children}</LocaleContext.Provider>
}

export const useLocale = () => useContext(LocaleContext)
