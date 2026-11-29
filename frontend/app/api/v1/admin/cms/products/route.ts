import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/src/server/auth/guards";
import { sanityFetch, sanityMutate } from "@/src/server/services/sanity.service";

const PRODUCT_PROJECTION = `{
  _id,
  slug,
  title,
  category,
  group,
  price,
  originalPrice,
  badge,
  schedule,
  platform,
  checkoutUrl,
  ctaLabel,
  whatsappNumber,
  description,
  highlights,
  isActive,
  urutan
}`;

export async function GET(req: Request) {
  const { errorResponse } = await requireRole(req, "ADMIN");
  if (errorResponse) return errorResponse;

  try {
    const products = await sanityFetch(
      `*[_type == "digitalProduct"] | order(urutan asc, _createdAt asc) ${PRODUCT_PROJECTION}`
    );
    return NextResponse.json({ products });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Gagal memuat produk dari Sanity CMS" },
      { status: 500 }
    );
  }
}

const productSchema = z.object({
  title: z.string().trim().min(2),
  slug: z.string().trim().min(2).optional(),
  category: z.string().trim().min(2),
  group: z.enum(["modul", "kelas"]),
  price: z.number().int().nonnegative(),
  originalPrice: z.number().int().positive().nullable().optional(),
  badge: z.string().trim().optional().default(""),
  schedule: z.string().trim().optional().default("Akses Digital"),
  platform: z.enum(["lynk", "loket"]),
  checkoutUrl: z.string().trim().url(),
  ctaLabel: z.string().trim().min(2).default("Beli Sekarang"),
  whatsappNumber: z.string().trim().min(6).default("6289630032111"),
  description: z.string().trim().min(2),
  highlights: z.array(z.string().trim().min(1)).default([]),
  isActive: z.boolean().optional().default(true),
  urutan: z.number().int().optional().default(1),
});

function toSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function POST(req: Request) {
  const { errorResponse } = await requireRole(req, "ADMIN");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data produk tidak valid" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const doc: Record<string, unknown> = {
      _type: "digitalProduct",
      title: d.title,
      slug: d.slug || toSlug(d.title),
      category: d.category,
      group: d.group,
      price: d.price,
      badge: d.badge || undefined,
      schedule: d.schedule,
      platform: d.platform,
      checkoutUrl: d.checkoutUrl,
      ctaLabel: d.ctaLabel,
      whatsappNumber: d.whatsappNumber,
      description: d.description,
      highlights: d.highlights,
      isActive: d.isActive,
      urutan: d.urutan,
    };
    if (d.originalPrice && d.originalPrice > d.price) {
      doc.originalPrice = d.originalPrice;
    }

    const res = await sanityMutate([{ create: doc }]);
    return NextResponse.json({ ok: true, result: res }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Gagal menambah produk" },
      { status: 500 }
    );
  }
}
