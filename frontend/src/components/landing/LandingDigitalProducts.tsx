"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Layers,
  MessageCircle,
} from "lucide-react";
import rawProducts from "@/src/data/digital-products.json";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface DigitalProduct {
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
  imageUrl?: string;
}

const DIGITAL_PRODUCTS = rawProducts as DigitalProduct[];

const FILTER_CATEGORIES = [
  "Semua Produk",
  "E-Book",
  "Modul",
  "Kelas Online",
  "Kelas Privat",
] as const;

function formatRupiah(amount: number): string {
  return `Rp ${new Intl.NumberFormat("id-ID").format(amount)}`;
}

function getProductCover(product: DigitalProduct): string {
  if (product.imageUrl) return product.imageUrl;
  if (product.category === "Kelas Online") return "/images/products/kelas-utbk.jpg";
  if (product.category === "Kelas Privat") return "/images/products/private-smp-sma.jpg";
  if (product.category === "E-Book") return "/images/products/ebook-ptn.jpg";
  return "/images/products/modul-matematika.jpg";
}

function buildWhatsappUrl(product: DigitalProduct): string {
  const message = `Halo Admin Scholarify, saya tertarik dengan "${product.title}" (${formatRupiah(product.price)}). Mohon informasi lebih lanjut.`;
  return `https://wa.me/${product.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function LandingDigitalProducts({
  products,
  searchQuery = "",
  sectionId = "modul-ebook",
}: {
  products?: DigitalProduct[];
  searchQuery?: string;
  sectionId?: string;
}) {
  const [activeCategory, setActiveCategory] = useState<string>("Semua Produk");
  const [selectedProduct, setSelectedProduct] = useState<DigitalProduct | null>(null);

  const sourceProducts = products && products.length > 0 ? products : DIGITAL_PRODUCTS;

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return sourceProducts.filter((item) => {
      if (activeCategory !== "Semua Produk" && item.category !== activeCategory) {
        return false;
      }
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    });
  }, [activeCategory, searchQuery, sourceProducts]);

  return (
    <section id={sectionId} className="bg-background py-16 sm:py-20">
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
        {/* Centered Soft Banner Header (ala referensi) */}
        <div className="rounded-3xl bg-[#F0F6FF] dark:bg-muted/40 px-6 py-10 sm:py-12 text-center space-y-2.5 border border-blue-100/80 dark:border-border">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-foreground sm:text-4xl">
            Jelajahi Produk{" "}
            <span className="text-[#2563EB] dark:text-[#60A5FA]">Scholarify</span>
          </h2>
          <p className="mx-auto max-w-xl text-xs sm:text-sm text-slate-500 dark:text-muted-foreground">
            Pilihan e-book, modul pembahasan, kelas privat, dan kelas UTBK online terarah
            untuk membantumu menembus PTN impian.
          </p>
        </div>

        {/* Centered Category Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter kategori produk"
          className="flex flex-wrap items-center justify-center gap-2.5"
        >
          {FILTER_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(category)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#2563EB] text-white shadow-sm"
                    : "bg-slate-100 dark:bg-muted text-slate-600 dark:text-muted-foreground hover:bg-slate-200 dark:hover:bg-muted/80 hover:text-slate-900 dark:hover:text-foreground"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* 3-Column Clean Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-border p-10 text-center text-sm text-muted-foreground">
            Tidak ada produk yang cocok dengan filter atau pencarian saat ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const cover = getProductCover(product);
              const badgeText = product.badge || product.category;

              return (
                <article
                  key={product.id}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 dark:border-border bg-white dark:bg-card p-3.5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition-all hover:shadow-[0_10px_28px_rgba(37,99,235,0.10)]"
                >
                  <div>
                    {/* 16:10 Thumbnail + Top-left Floating Badge */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-muted">
                      <img
                        src={cover}
                        alt={product.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-md bg-white/95 dark:bg-slate-900/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 shadow-xs backdrop-blur-xs">
                        {badgeText}
                      </span>
                    </div>

                    {/* Title + Platform Subtitle & Price */}
                    <div className="mt-3.5 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="line-clamp-1 text-base font-bold text-slate-900 dark:text-foreground">
                          {product.title}
                        </h3>
                        <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-muted-foreground">
                          Scholarify · {product.platform === "loket" ? "Loket.com" : "Lynk.id"}
                        </p>
                      </div>
                      <div className="shrink-0 text-right tabular-nums">
                        <div className="text-base font-extrabold text-[#2563EB] dark:text-[#60A5FA]">
                          {formatRupiah(product.price)}
                        </div>
                        {product.originalPrice && (
                          <div className="text-[11px] text-slate-400 line-through">
                            {formatRupiah(product.originalPrice)}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Meta Row */}
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Layers className="size-3.5 text-slate-400" />
                        {product.category}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="size-3.5 text-slate-400" />
                        {product.schedule}
                      </span>
                    </div>
                  </div>

                  {/* Full-width Outlined Action Button */}
                  <div className="mt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSelectedProduct(product)}
                      className="h-9 w-full rounded-lg border-[#2563EB]/35 text-xs font-semibold text-[#2563EB] hover:bg-[#2563EB] hover:text-white dark:border-[#60A5FA]/40 dark:text-[#60A5FA] dark:hover:bg-[#2563EB] dark:hover:text-white transition-colors"
                    >
                      Lihat Produk
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Detail & Checkout */}
      <Dialog
        open={Boolean(selectedProduct)}
        onOpenChange={(open) => {
          if (!open) setSelectedProduct(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          {selectedProduct && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2 pb-1">
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#F0F6FF] dark:bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                    <BookOpen className="size-3" />
                    {selectedProduct.category}
                  </span>
                  {selectedProduct.badge && (
                    <span className="rounded-md bg-slate-100 dark:bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:text-foreground">
                      {selectedProduct.badge}
                    </span>
                  )}
                </div>
                <DialogTitle className="text-xl font-bold">
                  {selectedProduct.title}
                </DialogTitle>
                <DialogDescription className="text-sm leading-relaxed">
                  {selectedProduct.description}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-2">
                <div className="rounded-xl border border-slate-200/80 dark:border-border bg-slate-50 dark:bg-muted/40 p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">{selectedProduct.schedule}</p>
                    <div className="flex items-baseline gap-2 tabular-nums mt-0.5">
                      <span className="text-lg font-extrabold text-[#2563EB] dark:text-[#60A5FA]">
                        {formatRupiah(selectedProduct.price)}
                      </span>
                      {selectedProduct.originalPrice && (
                        <span className="text-xs text-muted-foreground line-through">
                          {formatRupiah(selectedProduct.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">
                    via {selectedProduct.platform === "loket" ? "Loket.com" : "Lynk.id"}
                  </span>
                </div>

                {selectedProduct.highlights.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Yang Kamu Dapatkan
                    </p>
                    <ul className="space-y-2 text-sm text-foreground">
                      {selectedProduct.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <a
                    href={selectedProduct.checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1"
                  >
                    <Button className="w-full rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white gap-1.5">
                      <span>{selectedProduct.ctaLabel}</span>
                      <ExternalLink className="size-4" />
                    </Button>
                  </a>
                  <a
                    href={buildWhatsappUrl(selectedProduct)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="outline" className="w-full sm:w-auto rounded-lg gap-1.5">
                      <MessageCircle className="size-4 text-emerald-600" />
                      <span>Tanya Admin WA</span>
                    </Button>
                  </a>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
