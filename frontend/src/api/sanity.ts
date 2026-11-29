import blogspotRaw from "@/src/data/blogspot-news.json";
import digitalProductsRaw from "@/src/data/digital-products.json";

export interface SanityMentor {
  _id: string;
  nama: string;
  jabatan: string;
  kampus: string;
  kategori?: "tim-inti" | "tim-mentor" | string;
  urutan?: number;
  fotoUrl?: string;
  logoKampusUrl?: string;
}

export interface SanityTestimonial {
  _id: string;
  nama: string;
  asalKampus: string;
  isi: string;
  rating: number;
  fotoUrl?: string;
}

export interface PortableTextSpan {
  _type?: string;
  _key?: string;
  text?: string;
  marks?: string[];
}

export interface PortableTextBlock {
  _type: string;
  _key?: string;
  style?: string;
  listItem?: string;
  children?: PortableTextSpan[];
  markDefs?: Array<{ _key: string; _type: string; href?: string }>;
  asset?: { _ref?: string; url?: string };
}

export interface SanityNews {
  _id: string;
  judul: string;
  ringkasan: string;
  isiLengkap?: PortableTextBlock[];
  tanggal: string;
  urutan?: number;
  gambarUrl?: string;
}

export interface SanityDigitalProduct {
  _id?: string;
  id: string;
  slug: string;
  title: string;
  category: string;
  group: "modul" | "kelas";
  price: number;
  originalPrice?: number;
  badge?: string;
  schedule: string;
  platform: "lynk" | "loket";
  checkoutUrl: string;
  ctaLabel: string;
  whatsappNumber: string;
  description: string;
  highlights: string[];
  isActive?: boolean;
  urutan?: number;
}

const SANITY_PROJECT_ID = "gbwew0c6";
const SANITY_DATASET = "production";
const SANITY_API_VERSION = "2024-01-01";

async function fetchGroq<T>(query: string): Promise<T[]> {
  const url = `https://${SANITY_PROJECT_ID}.api.sanity.io/v${SANITY_API_VERSION}/data/query/${SANITY_DATASET}?query=${encodeURIComponent(
    query
  )}`;
  const res = await fetch(url, { next: { revalidate: 120 } });
  if (!res.ok) throw new Error(`Sanity fetch failed: ${res.status}`);
  const json = await res.json();
  return (json?.result ?? []) as T[];
}

function getBlogspotNews(): SanityNews[] {
  return (blogspotRaw as Array<{ title: string; published: string; image: string; paragraphs: string[] }>).map(
    (item, idx) => ({
      _id: `blogspot-${idx + 1}`,
      judul: item.title,
      ringkasan: item.paragraphs[0]?.slice(0, 180) + (item.paragraphs[0]?.length > 180 ? "…" : "") || item.title,
      tanggal: item.published,
      gambarUrl: item.image,
      isiLengkap: item.paragraphs.map((p, pIdx) => ({
        _type: "block",
        _key: `b-${idx}-${pIdx}`,
        style: "normal",
        children: [{ _type: "span", _key: `s-${idx}-${pIdx}`, text: p }],
      })),
    })
  );
}

export function getDefaultDigitalProducts(): SanityDigitalProduct[] {
  return (digitalProductsRaw as SanityDigitalProduct[]).map((p, idx) => ({
    ...p,
    isActive: p.isActive ?? true,
    urutan: p.urutan ?? idx + 1,
  }));
}

function normalizeSanityProduct(
  raw: Partial<SanityDigitalProduct> & { _id?: string },
  index: number
): SanityDigitalProduct {
  return {
    _id: raw._id,
    id: raw.id || raw._id || `product-${index + 1}`,
    slug: raw.slug || raw._id || `product-${index + 1}`,
    title: raw.title || "Produk Scholarify",
    category: raw.category || "Modul",
    group: raw.group === "kelas" ? "kelas" : "modul",
    price: Number(raw.price) || 0,
    originalPrice: raw.originalPrice ? Number(raw.originalPrice) : undefined,
    badge: raw.badge || undefined,
    schedule: raw.schedule || "Akses Digital",
    platform: raw.platform === "loket" ? "loket" : "lynk",
    checkoutUrl: raw.checkoutUrl || "https://lynk.id/scholarify",
    ctaLabel: raw.ctaLabel || "Beli Sekarang",
    whatsappNumber: raw.whatsappNumber || "6289630032111",
    description: raw.description || "",
    highlights: Array.isArray(raw.highlights) ? raw.highlights : [],
    isActive: raw.isActive ?? true,
    urutan: raw.urutan ?? index + 1,
  };
}

export async function fetchDigitalProducts(): Promise<SanityDigitalProduct[]> {
  const fallback = getDefaultDigitalProducts();
  try {
    const items = await fetchGroq<Partial<SanityDigitalProduct> & { _id: string }>(
      `*[_type == "digitalProduct"] | order(urutan asc, _createdAt asc){_id, slug, title, category, group, price, originalPrice, badge, schedule, platform, checkoutUrl, ctaLabel, whatsappNumber, description, highlights, isActive, urutan}`
    );
    if (items.length === 0) return fallback;
    return items
      .map(normalizeSanityProduct)
      .filter((item) => item.isActive !== false);
  } catch {
    return fallback;
  }
}

export async function fetchLandingCmsData(): Promise<{
  mentors: SanityMentor[];
  testimonials: SanityTestimonial[];
  news: SanityNews[];
  products: SanityDigitalProduct[];
}> {
  const fallbackMentors: SanityMentor[] = [
    { _id: "m1", nama: "Tim Akademik PU & PM", jabatan: "Lead Mentor Penalaran", kampus: "ITB", kategori: "tim-inti" },
    { _id: "m2", nama: "Tim Akademik Literasi", jabatan: "Mentor Literasi ID & EN", kampus: "UI", kategori: "tim-inti" },
    { _id: "m3", nama: "Tim Akademik Kuantitatif", jabatan: "Mentor Matematika & PK", kampus: "UGM", kategori: "tim-mentor" },
    { _id: "m4", nama: "Tim Konsultasi PTN", jabatan: "Konselor Strategi SNBT", kampus: "UNAIR", kategori: "tim-mentor" },
  ];

  const fallbackTestimonials: SanityTestimonial[] = [
    {
      _id: "t1",
      nama: "Alya Putri",
      asalKampus: "Diterima di STEI ITB",
      isi: "Simulasi TryOut Scholarify bikin aku terbiasa dengan manajemen waktu per subtest dan pembahasan soalnya sangat jelas.",
      rating: 5,
    },
    {
      _id: "t2",
      nama: "Rafi Pratama",
      asalKampus: "Diterima di Kedokteran UI",
      isi: "Fitur auto-save dan timer yang konsisten sangat membantu saat latihan dari rumah tanpa takut jawaban hilang.",
      rating: 5,
    },
  ];

  const blogspotItems = getBlogspotNews();
  const fallbackNews: SanityNews[] = blogspotItems;
  const fallbackProducts = getDefaultDigitalProducts();

  try {
    const [mentors, testimonials, news, products] = await Promise.all([
      fetchGroq<SanityMentor>(
        `*[_type == "mentor"] | order(urutan asc){_id, nama, jabatan, kampus, kategori, urutan, "fotoUrl": foto.asset->url, "logoKampusUrl": logoKampus.asset->url}`
      ),
      fetchGroq<SanityTestimonial>(
        `*[_type == "testimonial"]{_id, nama, asalKampus, isi, rating, "fotoUrl": foto.asset->url}`
      ),
      fetchGroq<SanityNews>(
        `*[_type == "news"] | order(tanggal desc)[0...6]{_id, judul, ringkasan, isiLengkap, tanggal, urutan, "gambarUrl": gambar.asset->url}`
      ),
      fetchDigitalProducts(),
    ]);

    const existingTitles = new Set(news.map((n) => n.judul.toLowerCase()));
    const mergedNews = [
      ...blogspotItems.filter((b) => !existingTitles.has(b.judul.toLowerCase())),
      ...news,
    ].sort((a, b) => (b.tanggal || "").localeCompare(a.tanggal || ""));

    return {
      mentors: mentors.length > 0 ? mentors : fallbackMentors,
      testimonials: testimonials.length > 0 ? testimonials : fallbackTestimonials,
      news: mergedNews.length > 0 ? mergedNews : fallbackNews,
      products: products.length > 0 ? products : fallbackProducts,
    };
  } catch {
    return {
      mentors: fallbackMentors,
      testimonials: fallbackTestimonials,
      news: fallbackNews,
      products: fallbackProducts,
    };
  }
}

export async function fetchNewsById(id: string): Promise<SanityNews | null> {
  if (id.startsWith("blogspot-")) {
    return getBlogspotNews().find((b) => b._id === id) ?? null;
  }
  try {
    const items = await fetchGroq<SanityNews>(
      `*[_type == "news" && _id == "${id.replace(/"/g, "")}"]{_id, judul, ringkasan, isiLengkap, tanggal, "gambarUrl": gambar.asset->url}`
    );
    return items[0] ?? null;
  } catch {
    return null;
  }
}
