import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { posts } from "@/content/posts"
import { ArticleView } from "@/components/blog/article-view"

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = posts.find((p) => p.slug === slug)
  if (!post) return {}
  return {
    title: `${post.title.en} — Priandy Dwi Handika`,
    description: post.excerpt.en,
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = posts.find((p) => p.slug === slug)
  if (!post) notFound()
  return <ArticleView post={post} />
}
