import type { Metadata, Viewport } from "next"
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { LocaleProvider } from "@/components/chrome/locale-context"
import { SmoothScroll } from "@/components/chrome/smooth-scroll"
import { SpringCursor } from "@/components/chrome/spring-cursor"
import { GlobalRain } from "@/components/chrome/global-rain"

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
})

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Priandy Dwi Handika — Portfolio Report 2027",
  description:
    "The Age of Authored Intelligence. Interactive 2027 editorial portfolio of Priandy Dwi Handika, Creative Technologist & Front-End Engineer.",
  keywords: ["Priandy Dwi Handika", "Front-End Engineer", "Creative Technologist", "Next.js", "Portfolio 2027"],
  authors: [{ name: "Priandy Dwi Handika" }],
  openGraph: {
    title: "Priandy Dwi Handika — Portfolio Report 2027",
    description: "Inventing tomorrow's web, one line of code at a time.",
    type: "website",
  },
}

export const viewport: Viewport = {
  themeColor: "#0b0706",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-tone="dark" suppressHydrationWarning>
      <body
        className={`${instrumentSerif.variable} ${inter.variable} ${jetbrainsMono.variable} antialiased selection:bg-cyan-300/30`}
      >
        <LocaleProvider>
          <SmoothScroll>
            <GlobalRain />
            <div className="film-grain" aria-hidden="true" />
            <SpringCursor />
            {children}
          </SmoothScroll>
        </LocaleProvider>
      </body>
    </html>
  )
}
