import type { L } from "./portfolio"

export type Post = {
  slug: string
  date: string
  minutes: number
  cover: string
  tags: string[]
  title: L
  excerpt: L
  /** Paragraphs. Lines starting with "## " render as sub-headings. */
  body: { en: string[]; id: string[] }
}

export const posts: Post[] = [
  {
    slug: "monolith-to-micro-frontends",
    date: "2025-06-12",
    minutes: 6,
    cover: "/images/blog-microfrontend.webp",
    tags: ["Architecture", "Module Federation", "Banking"],
    title: {
      en: "From monolith to micro-frontends without breaking a bank",
      id: "Dari monolit ke micro-frontend tanpa merusak bank",
    },
    excerpt: {
      en: "What I learned helping a banking web platform split into independently shippable modules.",
      id: "Pelajaran dari membantu platform web perbankan terpecah menjadi modul yang bisa dirilis mandiri.",
    },
    body: {
      en: [
        "In regulated environments like banking, every release carries weight. When a single repository grows to hold dozens of features owned by different squads, the cost of shipping one small change starts to include everyone else's risk.",
        "## Start with the seams, not the tooling",
        "Webpack Module Federation makes it technically easy to load remote bundles at runtime. The hard part is deciding where to cut. We mapped features by ownership and by how often they changed together, then cut along those seams first.",
        "## Shared contracts beat shared code",
        "The most valuable artefact was not a component library but a set of consistent data contracts with the backend teams. When every module agrees on the shape of an account or a transaction, the modules can evolve independently.",
        "## Performance is part of the migration",
        "Splitting an app can make it slower if every remote ships its own copy of React. We treated shared singletons, code-splitting and lazy loading as first-class migration tasks, not as follow-ups.",
        "The result was not just a new architecture, but calmer releases — which, in a bank, is the real feature.",
      ],
      id: [
        "Di lingkungan teregulasi seperti perbankan, setiap rilis punya bobot. Ketika satu repositori tumbuh berisi puluhan fitur milik squad berbeda, biaya merilis satu perubahan kecil ikut menanggung risiko semua orang.",
        "## Mulai dari sambungan, bukan dari tooling",
        "Webpack Module Federation membuat pemuatan bundle remote saat runtime mudah secara teknis. Bagian sulitnya adalah menentukan di mana memotong. Kami memetakan fitur berdasarkan kepemilikan dan seberapa sering fitur berubah bersamaan, lalu memotong di sambungan itu lebih dulu.",
        "## Kontrak bersama lebih baik dari kode bersama",
        "Artefak paling berharga bukan library komponen, melainkan kontrak data yang konsisten dengan tim backend. Ketika setiap modul sepakat tentang bentuk akun atau transaksi, modul-modul itu bisa berkembang mandiri.",
        "## Performa adalah bagian dari migrasi",
        "Memecah aplikasi bisa membuatnya lebih lambat jika setiap remote membawa salinan React sendiri. Kami memperlakukan shared singleton, code-splitting, dan lazy loading sebagai tugas utama migrasi, bukan pekerjaan susulan.",
        "Hasilnya bukan hanya arsitektur baru, tetapi rilis yang lebih tenang — dan di bank, itulah fitur sebenarnya.",
      ],
    },
  },
  {
    slug: "animated-and-fast",
    date: "2025-11-03",
    minutes: 5,
    cover: "/images/blog-performance.webp",
    tags: ["Performance", "GSAP", "Next.js"],
    title: {
      en: "Fully animated and still fast: a budget for scroll stories",
      id: "Penuh animasi tapi tetap cepat: anggaran untuk cerita scroll",
    },
    excerpt: {
      en: "The rules I follow so an immersive site still loads instantly on a mid-range phone.",
      id: "Aturan yang saya ikuti agar situs imersif tetap termuat instan di ponsel kelas menengah.",
    },
    body: {
      en: [
        "Immersive websites have a reputation: beautiful on a studio MacBook, unbearable on a train. It doesn't have to be that way.",
        "## Render words on the server",
        "Every headline and paragraph on this site is rendered as HTML by React Server Components. Animation is layered on top by small client islands, so content is readable before a single line of animation code runs.",
        "## Load by distance",
        "Heavy pieces — canvases, audio, interactive instruments — are only imported when the reader approaches them. The nearest chapter always loads first.",
        "## Respect the device and the person",
        "On coarse-pointer phones the site switches to a lite mode with fewer frames and frozen canvases. When someone prefers reduced motion, scroll-scrubbing is replaced by simple fades and every piece of content stays available.",
        "Motion should feel like a gift, never like a toll.",
      ],
      id: [
        "Website imersif punya reputasi: indah di MacBook studio, menyiksa di kereta. Tidak harus begitu.",
        "## Render kata-kata di server",
        "Setiap judul dan paragraf di situs ini dirender sebagai HTML oleh React Server Components. Animasi ditambahkan di atasnya oleh client island kecil, sehingga konten sudah terbaca sebelum satu baris kode animasi berjalan.",
        "## Muat berdasarkan jarak",
        "Bagian berat — canvas, audio, instrumen interaktif — hanya diimpor saat pembaca mendekatinya. Bab terdekat selalu dimuat lebih dulu.",
        "## Hormati perangkat dan orangnya",
        "Di ponsel layar sentuh, situs beralih ke mode ringan dengan frame lebih sedikit dan canvas yang dibekukan. Saat seseorang memilih reduced motion, scroll-scrub diganti fade sederhana dan seluruh konten tetap tersedia.",
        "Gerak harus terasa seperti hadiah, bukan seperti tarif tol.",
      ],
    },
  },
  {
    slug: "authored-not-generated",
    date: "2026-09-20",
    minutes: 4,
    cover: "/images/blog-ai-craft.webp",
    tags: ["AI", "Craft", "Design"],
    title: {
      en: "Authored, not generated: building with AI in 2027",
      id: "Dikarang, bukan dihasilkan: membangun dengan AI di 2027",
    },
    excerpt: {
      en: "AI made competence cheap. Here's how I keep the work recognisably mine.",
      id: "AI membuat kemampuan jadi murah. Begini cara saya menjaga karya tetap terasa milik saya.",
    },
    body: {
      en: [
        "Anyone with a prompt can now produce a clean layout in seconds. That's wonderful — and it creates a sameness problem. When everything is smooth and balanced, nothing is memorable.",
        "## Let AI do the scaffolding",
        "I happily let AI draft boilerplate, tests and first passes. It frees time for the decisions that actually define a product: what to leave out, what to emphasise, and how it should feel.",
        "## Keep the fingerprints",
        "The details that make work recognisable — a typographic choice, an odd but delightful interaction, the timing of a reveal — are deliberate. They are evidence that someone cared.",
        "## Decide when, not just how",
        "As agents start completing tasks on their own, the question shifts from how an interface should look to when it should appear at all. The best interface often speaks only when it matters.",
      ],
      id: [
        "Siapa pun dengan prompt kini bisa menghasilkan layout rapi dalam hitungan detik. Itu luar biasa — sekaligus menciptakan masalah keseragaman. Ketika semuanya mulus dan seimbang, tidak ada yang berkesan.",
        "## Biarkan AI mengerjakan perancah",
        "Saya senang membiarkan AI membuat draf boilerplate, tes, dan versi pertama. Itu memberi waktu untuk keputusan yang benar-benar menentukan produk: apa yang dibuang, apa yang ditonjolkan, dan bagaimana rasanya.",
        "## Jaga sidik jarinya",
        "Detail yang membuat karya dikenali — pilihan tipografi, interaksi yang aneh tapi menyenangkan, timing sebuah reveal — itu disengaja. Itu bukti bahwa ada yang peduli.",
        "## Tentukan kapan, bukan hanya bagaimana",
        "Ketika agen mulai menyelesaikan tugas sendiri, pertanyaannya bergeser dari bagaimana antarmuka seharusnya terlihat menjadi kapan ia perlu muncul. Antarmuka terbaik sering hanya bicara saat perlu.",
      ],
    },
  },
]
