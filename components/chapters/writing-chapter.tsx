"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { posts } from "@/content/posts"
import { t, testimonials, ui } from "@/content/portfolio"
import { useLocale } from "@/components/chrome/locale-context"

export function WritingChapter() {
  const { locale } = useLocale()

  return (
    <section
      id="writing"
      data-tone="light"
      className="relative bg-[#f4efe8] text-[#14100d] py-28 md:py-40 px-6 md:px-14"
    >
      <div className="max-w-7xl mx-auto">
        {/* Journal Header */}
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#14100d]/15 pb-8 mb-14">
          <div>
            <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase text-[#5c5147] mb-4">
              <span className="text-[#0b6e80] font-semibold">07</span>
              <span className="w-8 h-px bg-[#14100d]/25" />
              <span>{locale === "en" ? "Chapter 07 · Writing & Voices" : "Bab 07 · Tulisan & Suara"}</span>
            </div>
            <h2 className="font-serif text-[clamp(2.6rem,5.5vw,4.8rem)] leading-[0.98] tracking-[-0.02em]">
              {locale === "en" ? "Field notes & perspectives" : "Catatan lapangan & perspektif"}
            </h2>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5c5147]">
            {posts.length} {locale === "en" ? "Essays" : "Esai"}
          </span>
        </div>

        {/* Blog Essay Grid */}
        <div className="grid md:grid-cols-3 gap-8">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col rounded-2xl overflow-hidden bg-[#fbf8f3] border border-[#14100d]/10 hover:border-[#14100d]/35 transition-all hover:-translate-y-1 shadow-[0_14px_40px_rgba(20,16,13,0.06)]"
            >
              <div className="relative aspect-[16/10] bg-[#0b0706] overflow-hidden">
                <Image
                  src={post.cover}
                  alt={t(post.title, locale)}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#5c5147] mb-3">
                    <span>{post.date}</span>
                    <span>
                      {post.minutes} {t(ui.minRead, locale)}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl md:text-[1.75rem] leading-[1.12] text-[#14100d] group-hover:text-[#0b6e80] transition-colors">
                    {t(post.title, locale)}
                  </h3>
                  <p className="mt-3 text-sm text-[#5c5147] leading-relaxed">{t(post.excerpt, locale)}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#14100d]/10 flex items-center justify-between">
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-full bg-[#eae2d6] font-mono text-[10px] text-[#5c5147]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-1 text-[#14100d]">
                    {t(ui.readMore, locale)}
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Testimonials Pull-Quote Band */}
        <div className="mt-24 pt-16 border-t border-[#14100d]/15">
          <div className="flex items-center justify-between mb-10">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#5c5147]">
              {locale === "en" ? "Notes from collaborators" : "Catatan dari kolaborator"}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 rounded-full bg-[#eae2d6] text-[#5c5147]">
              {locale === "en" ? "Sample quotes · editable in content/portfolio.ts" : "Contoh kutipan · bisa diganti di content/portfolio.ts"}
            </span>
          </div>

          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {testimonials.map((item, idx) => (
              <blockquote
                key={idx}
                className="rounded-2xl bg-[#eae2d6]/65 border border-[#14100d]/10 p-7 flex flex-col justify-between"
              >
                <p className="font-serif italic text-xl md:text-2xl leading-[1.32] text-[#14100d]">
                  “{t(item.quote, locale)}”
                </p>
                <footer className="mt-6 pt-4 border-t border-[#14100d]/10 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-[#14100d]">{item.name}</div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5c5147]">
                      {item.role}
                    </div>
                  </div>
                  {item.placeholder && (
                    <span className="font-mono text-[9px] uppercase tracking-[0.14em] px-2 py-0.5 rounded bg-[#14100d]/10 text-[#5c5147]">
                      {t(ui.sample, locale)}
                    </span>
                  )}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
