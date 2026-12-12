import { experience, learning, profile, projects, services, skills, type Locale } from "@/content/portfolio"

/**
 * "AI twin" — a tiny on-device retrieval engine. No network, no model:
 * scores intents by keyword overlap and answers from portfolio facts.
 */
type Intent = { keys: string[]; answer: (l: Locale) => string }

const list = (a: string[]) => a.join(", ")

const intents: Intent[] = [
  {
    keys: ["who", "siapa", "about", "tentang", "do", "kerja", "pekerjaan", "profesi", "role", "kamu", "you", "introduce", "perkenalkan"],
    answer: (l) =>
      l === "en"
        ? `I'm ${profile.name}, a ${profile.role.en} based in ${profile.location}. I bridge design and engineering to build web experiences that are fast, accessible and memorable.`
        : `Saya ${profile.name}, ${profile.role.id} dari ${profile.location}. Saya menjembatani desain dan engineering untuk membangun pengalaman web yang cepat, aksesibel, dan berkesan.`,
  },
  {
    keys: ["bank", "banking", "perbankan", "mitra", "micro", "frontend", "federation", "current", "sekarang", "latest", "terakhir"],
    answer: (l) => {
      const e = experience[0]
      return l === "en"
        ? `Most recently I was a ${e.title} at ${e.company} (${e.year}), working on large-scale banking apps: micro-frontend migration with ${list(e.technologies.slice(0, 4))}, plus performance work like code-splitting and lazy loading.`
        : `Terakhir saya menjadi ${e.title} di ${e.company} (${e.year}), mengerjakan aplikasi perbankan berskala besar: migrasi micro-frontend dengan ${list(e.technologies.slice(0, 4))}, serta optimasi performa seperti code-splitting dan lazy loading.`
    },
  },
  {
    keys: ["experience", "pengalaman", "career", "karier", "karir", "work", "companies", "perusahaan", "job", "telkom", "ajaib", "alterra", "laju"],
    answer: (l) => {
      const lines = experience.map((e) => `• ${e.year} — ${e.title}, ${e.company}`).join("\n")
      return (l === "en" ? "Here's my path so far:\n" : "Ini perjalanan saya sejauh ini:\n") + lines
    },
  },
  {
    keys: ["project", "projects", "proyek", "portfolio", "portofolio", "build", "built", "bikin", "buat", "karya", "show", "tunjukkan"],
    answer: (l) => {
      const lines = projects.map((p) => `• ${p.name} — ${p.category}`).join("\n")
      return (l === "en" ? "A few things I've built (open them in Chapter 03):\n" : "Beberapa yang pernah saya bangun (buka di Bab 03):\n") + lines
    },
  },
  {
    keys: ["skill", "skills", "stack", "tech", "teknologi", "keahlian", "bisa", "react", "next", "vue", "typescript", "language", "bahasa"],
    answer: (l) =>
      l === "en"
        ? `My core stack: ${list(skills.map((s) => s.name))}. React and Next.js with TypeScript are my daily instruments.`
        : `Stack utama saya: ${list(skills.map((s) => s.name))}. React dan Next.js dengan TypeScript adalah instrumen harian saya.`,
  },
  {
    keys: ["learn", "learning", "belajar", "golang", "go", "ai", "blockchain", "future", "next", "masa", "depan"],
    answer: (l) => {
      const lines = learning.map((x) => `• ${x.name} — ${x.value}%`).join("\n")
      return (l === "en" ? "Currently practising:\n" : "Sedang saya latih:\n") + lines
    },
  },
  {
    keys: ["price", "pricing", "cost", "budget", "harga", "biaya", "tarif", "estimasi", "rate", "bayar", "paket"],
    answer: (l) =>
      l === "en"
        ? `Pricing depends on scope and interactivity:\n• Landing page / Company profile: fixed milestone quote after a quick discovery call\n• Custom web app / interactive showcase: scoped per module & sprint\nShare a brief idea via ${profile.email} and I'll reply with a clear breakdown.`
        : `Biaya menyesuaikan scope dan tingkat interaktivitas:\n• Landing page / Company profile: estimasi tetap per milestone setelah sesi discovery singkat\n• Web app custom / showcase interaktif: dihitung transparan per modul & sprint\nKirim gambaran singkat ke ${profile.email}, nanti aku balas dengan rincian jelasnya.`,
  },
  {
    keys: ["timeline", "duration", "long", "weeks", "days", "lama", "waktu", "durasi", "minggu", "hari", "cepat", "deadline", "selesai"],
    answer: (l) =>
      l === "en"
        ? "Typical timelines:\n• High-craft landing page: 1–2 weeks\n• Multi-page brand / company site with CMS: 2–4 weeks\n• Custom web app / dashboard: 4–8 weeks in weekly reviewable sprints."
        : "Estimasi pengerjaan umumnya:\n• Landing page premium: 1–2 minggu\n• Website brand / company profile + CMS: 2–4 minggu\n• Web app / dashboard custom: 4–8 minggu dengan demo progres tiap minggu.",
  },
  {
    keys: ["process", "workflow", "alur", "cara", "mulai", "start", "step", "tahap", "langkah", "revisi", "revision"],
    answer: (l) =>
      l === "en"
        ? `How we start:\n1. Discovery — align on goals, audience & references\n2. Interactive Prototype — test layout & motion early\n3. Engineering & Polish — responsive, fast, SEO-ready build\n4. Launch & Handover — clean repo + post-launch support.\nDrop a note at ${profile.email} whenever you're ready!`
        : `Alur memulainya simpel:\n1. Discovery — samakan tujuan, target audiens & referensi\n2. Prototype Interaktif — lihat alur & animasi lebih awal\n3. Engineering & Polish — responsif, cepat, dan siap SEO\n4. Launch & Handover — kode rapi + dukungan pasca-rilis.\nKirim pesan ke ${profile.email} kapan pun siap mulai!`,
  },
  {
    keys: ["website", "web", "landing", "company", "profile", "ecommerce", "toko", "online", "redesign", "seo", "mobile", "responsive", "cms", "strapi"],
    answer: (l) =>
      l === "en"
        ? "Yes! I build custom websites — from brand landing pages and company profiles to CMS-powered sites (Strapi) and web apps. Every build is mobile-first, SEO-structured, and tuned for crisp 60fps motion."
        : "Bisa banget! Aku bangun website custom — mulai dari landing page brand, company profile, website dengan CMS (Strapi), hingga web app. Semuanya mobile-first, rapi untuk SEO, dan dioptimalkan supaya animasinya tetap mulus 60fps.",
  },
  {
    keys: ["service", "services", "layanan", "hire", "freelance", "rekrut", "jasa", "help", "bantu"],
    answer: (l) => {
      const lines = services.map((s) => `• ${s.title[l]}`).join("\n")
      return (
        (l === "en" ? "I can help with:\n" : "Saya bisa membantu:\n") +
        lines +
        (l === "en" ? `\nWrite to ${profile.email} to start.` : `\nKirim email ke ${profile.email} untuk memulai.`)
      )
    },
  },
  {
    keys: ["contact", "kontak", "hubungi", "email", "mail", "reach", "linkedin", "github", "cv", "resume", "talk"],
    answer: (l) =>
      l === "en"
        ? `Email ${profile.email}, or find me on GitHub (pryy17) and LinkedIn. My CV is one click away in the top bar.`
        : `Email ke ${profile.email}, atau temukan saya di GitHub (pryy17) dan LinkedIn. CV saya bisa diunduh dari tombol di atas.`,
  },
  {
    keys: ["hello", "hi", "hey", "halo", "hai", "pagi", "siang", "malam"],
    answer: (l) =>
      l === "en" ? "Hello! Ask me about my experience, projects, skills or how to work together." : "Halo! Tanya saya soal pengalaman, proyek, skill, atau cara bekerja sama.",
  },
]

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9\u00C0-\u024f\s]/g, " ").split(/\s+/).filter(Boolean)

export function askTwin(question: string, locale: Locale): string {
  const words = normalize(question)
  // project-specific question?
  const p = projects.find((x) => words.some((w) => x.name.toLowerCase().includes(w) && w.length > 3))
  if (p) {
    return `${p.name} (${p.year}) — ${p.description[locale]}\nStack: ${list(p.technologies)}${p.demo ? `\n${p.demo}` : ""}`
  }
  let best: Intent | null = null
  let score = 0
  for (const it of intents) {
    const s = words.reduce((acc, w) => acc + (it.keys.includes(w) ? 1 : it.keys.some((k) => k.length > 4 && w.startsWith(k)) ? 0.5 : 0), 0)
    if (s > score) {
      score = s
      best = it
    }
  }
  if (best) return best.answer(locale)
  return locale === "en"
    ? "I'm Priandy's on-device twin — try asking about website builds, pricing, timelines, process, tech stack, projects, or how to contact him."
    : "Aku AI twin lokal milik Priandy — coba tanya soal pembuatan website, estimasi biaya, lama pengerjaan, alur kerja, stack, proyek, atau kontak."
}
