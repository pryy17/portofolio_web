"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import type { Post } from "@/content/posts"
import { profile, t, ui } from "@/content/portfolio"
import { useLocale } from "@/components/chrome/locale-context"
import { TopChrome } from "@/components/chrome/top-chrome"

export function ArticleView({ post }: { post: Post }) {
  const { locale } = useLocale()
  const blocks = post.body[locale]

  return (
    <>
      <TopChrome showHomeLink />
      <article data-tone="light" className="min-h-screen bg-[#f4efe8] text-[#14100d] pt-28 md:pt-36 pb-28 px-6 md:px-14">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/#writing"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#5c5147] hover:text-[#14100d] mb-10 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t(ui.backHome, locale)}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[#5c5147] mb-5">
            <span>{post.date}</span>
            <span>·</span>
            <span>
              {post.minutes} {t(ui.minRead, locale)}
            </span>
            <span>·</span>
            <span>{profile.name}</span>
          </div>

          <h1 className="font-serif text-[clamp(2.4rem,5.5vw,4.4rem)] leading-[1.02] tracking-[-0.02em] text-[#14100d]">
            {t(post.title, locale)}
          </h1>

          <p className="mt-5 text-lg md:text-xl text-[#5c5147] leading-relaxed">{t(post.excerpt, locale)}</p>

          <div className="flex flex-wrap gap-2 mt-6">
            {post.tags.map((tag) => (
              <span key={tag} className="px-3 py-1 rounded-full bg-[#eae2d6] font-mono text-[11px] text-[#5c5147]">
                {tag}
              </span>
            ))}
          </div>

          <div className="relative aspect-[16/9] rounded-3xl overflow-hidden bg-[#0b0706] my-12 shadow-xl">
            <Image
              src={post.cover}
              alt={t(post.title, locale)}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>

          <div className="space-y-6 text-base md:text-[18px] leading-[1.78] text-[#14100d]/90">
            {blocks.map((block, i) =>
              block.startsWith("## ") ? (
                <h2 key={i} className="font-serif text-3xl md:text-4xl text-[#14100d] pt-6">
                  {block.replace("## ", "")}
                </h2>
              ) : (
                <p key={i}>{block}</p>
              ),
            )}
          </div>

          <div className="mt-16 pt-8 border-t border-[#14100d]/15 flex items-center justify-between">
            <Link
              href="/#writing"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#14100d] hover:text-[#0b6e80]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t(ui.backHome, locale)}</span>
            </Link>
            <span className="font-mono text-[11px] text-[#5c5147]">PDH · 2027</span>
          </div>
        </div>
      </article>
    </>
  )
}
