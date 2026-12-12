/**
 * Single source of truth for every word on the site.
 * Each translatable string is { en, id }. Pick with t(value, locale).
 */
export type Locale = "en" | "id"
export const locales: Locale[] = ["en", "id"]
export type L = { en: string; id: string }
export const t = (v: L, locale: Locale) => v[locale]

export const profile = {
  name: "Priandy Dwi Handika",
  short: "Priandy",
  initials: "PDH",
  role: { en: "Creative Technologist & Front-End Engineer", id: "Creative Technologist & Front-End Engineer" },
  location: "Indonesia",
  email: "priandy170501@gmail.com",
  github: "https://github.com/pryy17",
  linkedin: "https://www.linkedin.com/in/priandy-dwi-handika/",
  resume: "/resume.pdf",
  tagline: {
    en: "Inventing tomorrow's web, one line of code at a time.",
    id: "Menciptakan web masa depan, satu baris kode setiap kali.",
  },
}

export const ui = {
  loading: { en: "Loading", id: "Memuat" },
  enterSound: { en: "Enter with sound", id: "Masuk dengan suara" },
  enterSilent: { en: "Enter without sound", id: "Masuk tanpa suara" },
  downloadCv: { en: "Download CV", id: "Unduh CV" },
  scroll: { en: "Scroll", id: "Gulir" },
  chapter: { en: "Chapter", id: "Bab" },
  backTop: { en: "Back to top", id: "Kembali ke atas" },
  sound: { en: "Sound", id: "Suara" },
  readMore: { en: "Read", id: "Baca" },
  viewLive: { en: "Live demo", id: "Demo" },
  viewCode: { en: "Source", id: "Kode" },
  close: { en: "Close", id: "Tutup" },
  dragHint: { en: "Drag the pieces · click to open", id: "Geser kepingannya · klik untuk membuka" },
  synthHint: { en: "Click a key or press A–L on your keyboard", id: "Klik tuts atau tekan A–L di keyboard" },
  knobHint: { en: "Drag a knob to turn it", id: "Geser knob untuk memutarnya" },
  minRead: { en: "min read", id: "menit baca" },
  allPosts: { en: "All writing", id: "Semua tulisan" },
  backHome: { en: "Back to the report", id: "Kembali ke laporan" },
  sample: { en: "Sample", id: "Contoh" },
}

/** Chapter index — id is the DOM anchor. */
export const chapters: { id: string; num: string; title: L; tone: "dark" | "light" }[] = [
  { id: "foreword", num: "00", title: { en: "Foreword", id: "Pengantar" }, tone: "dark" },
  { id: "sight", num: "01", title: { en: "Sight", id: "Penglihatan" }, tone: "dark" },
  { id: "motion", num: "02", title: { en: "Motion", id: "Gerak" }, tone: "dark" },
  { id: "touch", num: "03", title: { en: "Touch", id: "Sentuhan" }, tone: "light" },
  { id: "voice", num: "04", title: { en: "Voice", id: "Suara" }, tone: "dark" },
  { id: "memory", num: "05", title: { en: "Memory", id: "Memori" }, tone: "light" },
  { id: "sixth-sense", num: "06", title: { en: "Sixth Sense", id: "Indra Keenam" }, tone: "dark" },
  { id: "writing", num: "07", title: { en: "Writing", id: "Tulisan" }, tone: "light" },
  { id: "next", num: "08", title: { en: "What Comes Next", id: "Selanjutnya" }, tone: "dark" },
]

export const intro = {
  kicker: { en: "Portfolio Report · 2027", id: "Laporan Portofolio · 2027" },
  title: { en: "The Age of Authored Intelligence", id: "Era Kecerdasan yang Dikarang" },
  sub: {
    en: "A front-end engineer's field notes on building the web people actually remember.",
    id: "Catatan lapangan seorang front-end engineer tentang membangun web yang benar-benar diingat orang.",
  },
}

export const foreword = {
  question: { en: "Can code feel human?", id: "Bisakah kode terasa manusiawi?" },
  manifesto: {
    en: "Generative tools can now produce a polished interface in seconds. Competence is everywhere; recognition is rare. I believe the strongest experiences are authored — built with intention, structure and a deep respect for the people on the other side of the screen. This report is a record of how I work: six senses of a developer, one interface at a time.",
    id: "Alat generatif kini bisa menghasilkan antarmuka yang rapi dalam hitungan detik. Kemampuan ada di mana-mana; yang langka adalah dikenali. Saya percaya pengalaman terkuat itu dikarang — dibangun dengan niat, struktur, dan rasa hormat pada orang di balik layar. Laporan ini adalah catatan cara saya bekerja: enam indra seorang developer, satu antarmuka setiap kali.",
  },
}

export const about = {
  kicker: { en: "Chapter 01 · Sight", id: "Bab 01 · Penglihatan" },
  headline: { en: "What captures attention", id: "Apa yang menangkap perhatian" },
  lead: {
    en: "I'm a web developer who bridges design and development — crafting modern, scalable digital experiences that push the boundaries of the web.",
    id: "Saya web developer yang menjembatani desain dan pengembangan — merancang pengalaman digital modern dan skalabel yang mendorong batas web.",
  },
  body: {
    en: "From banking platforms serving millions to public-service dashboards and playful side projects, I care about the moment a user stops scrolling and actually notices. Typography, motion and performance are not decoration to me — they are how an interface earns trust.",
    id: "Dari platform perbankan untuk jutaan pengguna hingga dasbor layanan publik dan proyek sampingan yang playful, saya peduli pada momen ketika pengguna berhenti menggulir dan benar-benar memperhatikan. Tipografi, gerak, dan performa bukan hiasan bagi saya — itulah cara antarmuka mendapatkan kepercayaan.",
  },
  stats: [
    { value: "4+", label: { en: "Years shipping front-end", id: "Tahun membangun front-end" } },
    { value: "6", label: { en: "Teams & companies", id: "Tim & perusahaan" } },
    { value: "15+", label: { en: "Projects delivered", id: "Proyek selesai" } },
  ],
}

export type Experience = {
  year: string
  title: string
  company: string
  location: string
  description: L
  technologies: string[]
  achievements: L[]
}

export const experience: Experience[] = [
  {
    year: "2024 — 2025",
    title: "Front-End Web Developer",
    company: "Mitra Integrasi Informatika",
    location: "Indonesia",
    description: {
      en: "Developed and maintained large-scale banking web applications with high reliability, focusing on performance, clean architecture and micro-frontend adoption.",
      id: "Mengembangkan dan memelihara aplikasi web perbankan berskala besar dengan keandalan tinggi, berfokus pada performa, arsitektur bersih, dan adopsi micro-frontend.",
    },
    technologies: ["React", "Next.js", "TypeScript", "Module Federation", "Tailwind CSS", "React Query", "Zustand"],
    achievements: [
      { en: "Contributed to the migration from a monolith to a micro-frontend architecture", id: "Berkontribusi pada migrasi dari monolit ke arsitektur micro-frontend" },
      { en: "Improved performance through code-splitting, lazy loading and bundle optimisation", id: "Meningkatkan performa lewat code-splitting, lazy loading, dan optimasi bundle" },
      { en: "Integrated REST APIs with consistent data contracts alongside backend teams", id: "Mengintegrasikan REST API dengan kontrak data yang konsisten bersama tim backend" },
      { en: "Resolved production bugs to keep releases stable in a banking environment", id: "Menyelesaikan bug produksi agar rilis tetap stabil di lingkungan perbankan" },
    ],
  },
  {
    year: "2024",
    title: "Front-End Web Engineer Intern",
    company: "Ajaib",
    location: "Indonesia",
    description: {
      en: "Maintained and enhanced internal web platforms and mobile web views with React in an agile team.",
      id: "Memelihara dan mengembangkan platform web internal serta web view mobile dengan React dalam tim agile.",
    },
    technologies: ["React", "JavaScript", "Design System", "Unit Testing"],
    achievements: [
      { en: "Shipped features for internal company websites", id: "Merilis fitur untuk website internal perusahaan" },
      { en: "Maintained React web views embedded in mobile apps", id: "Memelihara web view React yang tertanam di aplikasi mobile" },
      { en: "Applied design-system and unit-testing practices", id: "Menerapkan praktik design system dan unit testing" },
    ],
  },
  {
    year: "2023 — 2024",
    title: "Front-End Web Developer",
    company: "Laju Omega Digital",
    location: "Indonesia",
    description: {
      en: "Built public-facing web apps focused on data visualisation, user interaction and client-driven features.",
      id: "Membangun aplikasi web publik yang berfokus pada visualisasi data, interaksi pengguna, dan fitur sesuai kebutuhan klien.",
    },
    technologies: ["Vue.js", "Vuetify", "ApexCharts", "Axios", "Laravel"],
    achievements: [
      { en: "Built public-complaint monitoring dashboards with charts", id: "Membangun dasbor pemantauan pengaduan publik dengan grafik" },
      { en: "Implemented PDF and Excel export", id: "Mengimplementasikan ekspor PDF dan Excel" },
      { en: "Delivered ticket-submission flows on REST APIs", id: "Membangun alur pengajuan tiket di atas REST API" },
    ],
  },
  {
    year: "2022",
    title: "Front-End Web Developer Intern",
    company: "Telkom Indonesia",
    location: "Indonesia",
    description: {
      en: "Built and enhanced the Ideabox web platform with React alongside cross-functional Scrum teams.",
      id: "Membangun dan mengembangkan platform web Ideabox dengan React bersama tim Scrum lintas fungsi.",
    },
    technologies: ["React", "JavaScript", "Linux", "REST API"],
    achievements: [
      { en: "Implemented login and registration with validation", id: "Mengimplementasikan login dan registrasi dengan validasi" },
      { en: "Translated UI/UX designs into production code", id: "Menerjemahkan desain UI/UX menjadi kode produksi" },
    ],
  },
  {
    year: "2022",
    title: "React Front-End Engineer",
    company: "Alterra · Kampus Merdeka",
    location: "Indonesia",
    description: {
      en: "Built strong React foundations through real-world individual and team projects.",
      id: "Membangun fondasi React yang kuat lewat proyek nyata individu maupun tim.",
    },
    technologies: ["React", "Next.js", "Redux Toolkit", "GraphQL", "Apollo", "Tailwind CSS"],
    achievements: [
      { en: "Built Foodys, a food-ordering app with GraphQL and Redux Toolkit", id: "Membangun Foodys, aplikasi pemesanan makanan dengan GraphQL dan Redux Toolkit" },
      { en: "Contributed to Edutiv, a learning management system in Next.js", id: "Berkontribusi pada Edutiv, learning management system dengan Next.js" },
    ],
  },
  {
    year: "Ongoing",
    title: "Full-Stack / Backend Developer",
    company: "Personal Projects",
    location: "Remote",
    description: {
      en: "Designing RESTful backends that power scalable front-end applications.",
      id: "Merancang backend RESTful yang menggerakkan aplikasi front-end yang skalabel.",
    },
    technologies: ["Node.js", "Strapi", "PostgreSQL", "MySQL", "Prisma"],
    achievements: [
      { en: "Built e-commerce APIs with authentication and RBAC", id: "Membangun API e-commerce dengan autentikasi dan RBAC" },
      { en: "Designed relational schemas for cart, order and user management", id: "Merancang skema relasional untuk keranjang, pesanan, dan manajemen pengguna" },
    ],
  },
]

export type Project = {
  slug: string
  name: string
  category: string
  year: string
  description: L
  technologies: string[]
  github?: string
  demo?: string
  cover: string
}

export const projects: Project[] = [
  {
    slug: "edutiv",
    name: "Edutiv",
    category: "Learning Platform",
    year: "2022",
    description: {
      en: "A learning management system where students stream courses, rate classes, track completed videos and claim certificates — with authentication throughout.",
      id: "Learning management system tempat siswa menonton kursus, memberi rating, melacak video yang selesai, dan mengklaim sertifikat — lengkap dengan autentikasi.",
    },
    technologies: ["React", "Redux", "Tailwind CSS"],
    github: "https://github.com/edutiv/frontend-web",
    demo: "https://edutiv-web.vercel.app/",
    cover: "/images/cover-edutiv.jpg",
  },
  {
    slug: "ai-commerce",
    name: "AI-Commerce",
    category: "E-commerce · AI",
    year: "2025",
    description: {
      en: "A modern e-commerce platform with advanced filtering, payment integration and an AI shopping assistant.",
      id: "Platform e-commerce modern dengan filter lanjutan, integrasi pembayaran, dan asisten belanja AI.",
    },
    technologies: ["Next.js", "Strapi", "OpenAI", "PostgreSQL", "Vercel AI SDK"],
    github: "https://github.com/pryy17/AI-commerce",
    cover: "/images/cover-aicommerce.jpg",
  },
  {
    slug: "foodys",
    name: "Foodys",
    category: "Food Ordering",
    year: "2022",
    description: {
      en: "A food-ordering app with login, menu browsing, detail pages, a cart and simulated payment, powered by GraphQL.",
      id: "Aplikasi pemesanan makanan dengan login, daftar menu, halaman detail, keranjang, dan simulasi pembayaran, didukung GraphQL.",
    },
    technologies: ["React", "GraphQL", "Redux Toolkit"],
    github: "https://github.com/pryy17/React_mini-project",
    demo: "https://react-mini-project-p9oc.vercel.app/",
    cover: "/images/cover-foodys.jpg",
  },
  {
    slug: "spbe",
    name: "SPBE Guide",
    category: "Gov-Tech",
    year: "2023",
    description: {
      en: "A prototype that guides internal assessors through evaluating electronic-government systems (SPBE) in regional institutions.",
      id: "Prototipe yang memandu asesor internal dalam mengevaluasi Sistem Pemerintahan Berbasis Elektronik (SPBE) di lembaga daerah.",
    },
    technologies: ["React", "TypeScript", "Strapi"],
    demo: "https://panduan-spbe.vercel.app/",
    cover: "/images/cover-spbe.jpg",
  },
  {
    slug: "movies",
    name: "Movies List",
    category: "Entertainment",
    year: "2024",
    description: {
      en: "A movie discovery app on a public film API with search and a personal watchlist.",
      id: "Aplikasi penemuan film dari API film publik dengan pencarian dan watchlist pribadi.",
    },
    technologies: ["React", "TypeScript", "REST API"],
    github: "https://github.com/pryy17/movies-elemes",
    demo: "https://movies-elemes.vercel.app/",
    cover: "/images/cover-movies.jpg",
  },
  {
    slug: "umkm",
    name: "UMKM Service",
    category: "Web SaaS",
    year: "2023",
    description: {
      en: "A web SaaS that helps Indonesian small businesses (UMKM) get online with a storefront and simple management tools.",
      id: "Web SaaS yang membantu UMKM Indonesia go-online dengan etalase dan alat manajemen sederhana.",
    },
    technologies: ["Next.js", "Tailwind CSS", "Node.js"],
    cover: "/images/cover-umkm.jpg",
  },
]

export type Skill = { name: string; group: string; note: L }

export const skills: Skill[] = [
  { name: "React", group: "Frontend", note: { en: "My daily instrument — hooks, suspense, server components.", id: "Instrumen harian saya — hooks, suspense, server components." } },
  { name: "Next.js", group: "Frontend", note: { en: "App Router, RSC, edge rendering and performance budgets.", id: "App Router, RSC, edge rendering, dan anggaran performa." } },
  { name: "TypeScript", group: "Frontend", note: { en: "Types as documentation that never goes stale.", id: "Tipe sebagai dokumentasi yang tak pernah usang." } },
  { name: "Vue.js", group: "Frontend", note: { en: "Dashboards and data-heavy public apps with Vuetify.", id: "Dasbor dan aplikasi publik kaya data dengan Vuetify." } },
  { name: "Tailwind", group: "Frontend", note: { en: "Design tokens to production UI, fast.", id: "Dari design token ke UI produksi, dengan cepat." } },
  { name: "Motion", group: "Frontend", note: { en: "GSAP & Framer Motion for scroll stories like this one.", id: "GSAP & Framer Motion untuk cerita scroll seperti ini." } },
  { name: "Redux", group: "State", note: { en: "Redux Toolkit, Zustand and React Query for state that scales.", id: "Redux Toolkit, Zustand, dan React Query untuk state yang skalabel." } },
  { name: "Node.js", group: "Backend", note: { en: "REST APIs with auth, RBAC and clean business logic.", id: "REST API dengan auth, RBAC, dan logika bisnis yang bersih." } },
  { name: "GraphQL", group: "Backend", note: { en: "Apollo client & schema-first thinking.", id: "Apollo client & cara berpikir schema-first." } },
  { name: "Strapi", group: "Backend", note: { en: "Headless CMS for content-driven products.", id: "Headless CMS untuk produk berbasis konten." } },
  { name: "Prisma", group: "Database", note: { en: "Type-safe data access on PostgreSQL & MySQL.", id: "Akses data type-safe di PostgreSQL & MySQL." } },
  { name: "Git", group: "Tooling", note: { en: "Clean history, honest reviews, agile Scrum delivery.", id: "Riwayat bersih, review jujur, delivery agile Scrum." } },
]

export const learning = [
  { name: "Node.js Backend", value: 70 },
  { name: "AI Implementation", value: 45 },
  { name: "Golang", value: 30 },
  { name: "Blockchain", value: 30 },
]

export const memory = {
  kicker: { en: "Chapter 05 · Memory", id: "Bab 05 · Memori" },
  headline: { en: "Always pre-installed: curiosity", id: "Selalu terpasang: rasa ingin tahu" },
  body: {
    en: "Memory is built by repetition. These are the skills I'm deliberately practising right now — turn the knobs, they are honest.",
    id: "Memori dibangun lewat pengulangan. Inilah keterampilan yang sedang saya latih dengan sengaja — putar knobnya, angkanya jujur.",
  },
  next: {
    en: "Next up: bringing on-device AI into everyday web interfaces.",
    id: "Berikutnya: membawa AI on-device ke antarmuka web sehari-hari.",
  },
}

export interface ScriptedDmMessage {
  id: string
  sender: "client" | "priandy"
  time: string
  text: L
  /** Optional rich mini scope card attached inside a reply bubble */
  card?: {
    eyebrow: L
    title: L
    meta: L
    tags: string[]
  }
}

export const sixth = {
  kicker: { en: "Chapter 06 · The Sixth Sense", id: "Bab 06 · Indra Keenam" },
  headline: { en: "An interface that speaks only when it matters", id: "Antarmuka yang bicara hanya saat perlu" },
  body: {
    en: "Scroll through a real client direct message from first hello to launch scope — then take over the keyboard and ask my local AI twin anything.",
    id: "Gulir untuk menyimak direct message klien dari sapaan pertama hingga rencana peluncuran — lalu ambil alih keyboard dan tanya bebas ke AI twin lokal saya.",
  },
  placeholder: { en: "Ask about websites, timeline, stack…", id: "Tanya soal website, estimasi, stack…" },
  lockedHint: {
    en: "Scroll to watch the conversation unfold…",
    id: "Gulir untuk melihat balasan berjalan…",
  },
  skipToChat: {
    en: "Skip to free chat",
    id: "Langsung tanya bebas",
  },
  unlockedBanner: {
    en: "Your turn — ask anything below",
    id: "Giliranmu — tanya apa saja di bawah",
  },
  suggestions: [
    { en: "Website cost & budget?", id: "Estimasi biaya website?" },
    { en: "How long does a build take?", id: "Berapa lama pengerjaan?" },
    { en: "What stack do you use?", id: "Stack apa yang dipakai?" },
    { en: "How do we start?", id: "Bagaimana cara mulai?" },
  ],
  script: [
    {
      id: "dm-1",
      sender: "client",
      time: "09:41",
      text: {
        en: "Hi Priandy! I want to build a website for our brand — something modern, super fast, and nothing like a generic template.",
        id: "Halo Priandy! Aku mau bikin website buat brand kami — pengen yang modern, ngebut, dan beda jauh dari template biasa.",
      },
    },
    {
      id: "dm-2",
      sender: "priandy",
      time: "09:41",
      text: {
        en: "Hey! Love that direction. What kind of site are we picturing — a flagship landing page, company profile, or a custom web app?",
        id: "Halo! Menarik banget arahnya. Website seperti apa yang dibayangkan — landing page utama, company profile, atau web app custom?",
      },
    },
    {
      id: "dm-3",
      sender: "client",
      time: "09:42",
      text: {
        en: "A flagship landing page with interactive product showcase. It has to feel effortless on mobile too, with crisp scroll animations.",
        id: "Landing page utama plus showcase produk interaktif. Wajib kerasa mulus di HP juga, dengan animasi scroll yang rapi.",
      },
    },
    {
      id: "dm-4",
      sender: "priandy",
      time: "09:42",
      text: {
        en: "Right in my wheelhouse. I design and engineer custom Next.js builds with tailored motion, responsive ergonomics, and sub-second loads.",
        id: "Pas banget di bidangku. Aku desain & bangun custom pakai Next.js dengan animasi khusus, ergonomis di mobile, dan loading di bawah 1 detik.",
      },
      card: {
        eyebrow: { en: "PROPOSED SCOPE", id: "RENCANA SCOPE" },
        title: { en: "Bespoke Web Design & Build", id: "Desain & Pembuatan Web Custom" },
        meta: { en: "Est. 2–4 weeks · 95+ Lighthouse", id: "Est. 2–4 minggu · Lighthouse 95+" },
        tags: ["Next.js", "TypeScript", "Motion", "SEO"],
      },
    },
    {
      id: "dm-5",
      sender: "client",
      time: "09:43",
      text: {
        en: "That fits what we need! How does the workflow go, and can I ask a few more details first?",
        id: "Cocok banget sama kebutuhan kami! Alur kerjanya gimana ya, dan boleh tanya beberapa detail dulu?",
      },
    },
    {
      id: "dm-6",
      sender: "priandy",
      time: "09:43",
      text: {
        en: "Simple: Discovery → Interactive Prototype → Build & Launch. The thread is now yours — ask me anything about your website, budget, timeline, or my experience!",
        id: "Simpel: Discovery → Prototype Interaktif → Build & Launch. Sekarang giliranmu — silakan tanya bebas soal website, budget, estimasi waktu, atau pengalamanku!",
      },
    },
  ] as ScriptedDmMessage[],
}

export const services = [
  {
    title: { en: "Web Design & Build", id: "Desain & Pembuatan Web" },
    body: {
      en: "User-centric websites and web apps that look considered and perform exceptionally on every device.",
      id: "Website dan aplikasi web yang berpusat pada pengguna, tampil matang dan berkinerja tinggi di semua perangkat.",
    },
  },
  {
    title: { en: "Front-End Architecture", id: "Arsitektur Front-End" },
    body: {
      en: "Micro-frontends, performance budgets and design systems for teams that need to scale.",
      id: "Micro-frontend, anggaran performa, dan design system untuk tim yang perlu berkembang.",
    },
  },
  {
    title: { en: "IT Consulting", id: "Konsultasi IT" },
    body: {
      en: "Clear advice to navigate the technology landscape and make confident product decisions.",
      id: "Saran yang jelas untuk menavigasi lanskap teknologi dan mengambil keputusan produk dengan yakin.",
    },
  },
]

export const principles = [
  { en: "Author, don't generate.", id: "Mengarang, bukan sekadar menghasilkan." },
  { en: "Performance is a design decision.", id: "Performa adalah keputusan desain." },
  { en: "Trust is a structural property.", id: "Kepercayaan adalah sifat struktural." },
]

/** Placeholder testimonials — replace with real quotes before going live. */
export const testimonials: { quote: L; name: string; role: string; placeholder?: boolean }[] = [
  {
    quote: {
      en: "Priandy turned a fragile monolith into modules our team could ship independently — and the app got faster along the way.",
      id: "Priandy mengubah monolit yang rapuh menjadi modul yang bisa dirilis tim secara mandiri — dan aplikasinya jadi lebih cepat.",
    },
    name: "Engineering Lead",
    role: "Banking Platform",
    placeholder: true,
  },
  {
    quote: {
      en: "He cares about the details users feel but never name: timing, spacing, the way a chart loads.",
      id: "Ia peduli pada detail yang dirasakan pengguna tapi tak pernah mereka sebut: timing, spasi, cara grafik dimuat.",
    },
    name: "Product Manager",
    role: "Public Service Dashboard",
    placeholder: true,
  },
  {
    quote: {
      en: "Fast, communicative and genuinely curious. Our launch landed on time and looked better than the mock-ups.",
      id: "Cepat, komunikatif, dan benar-benar ingin tahu. Peluncuran kami tepat waktu dan tampil lebih baik dari mock-up.",
    },
    name: "Founder",
    role: "UMKM SaaS",
    placeholder: true,
  },
]

export const contact = {
  kicker: { en: "Chapter 08 · What Comes Next", id: "Bab 08 · Selanjutnya" },
  headline: { en: "Let's author something memorable.", id: "Mari mengarang sesuatu yang berkesan." },
  body: {
    en: "Open to front-end roles, freelance builds and collaborations on ambitious web experiences.",
    id: "Terbuka untuk posisi front-end, proyek freelance, dan kolaborasi pada pengalaman web yang ambisius.",
  },
  cta: { en: "Say hello", id: "Sapa saya" },
}
