"use client";

import { useEffect, useState } from "react";
import { Download, Pencil, Plus, Power, Trash2, Upload, X } from "lucide-react";
import { apiRequest } from "@/src/api/client";
import {
  getDefaultDigitalProducts,
  type SanityDigitalProduct,
  type SanityMentor,
  type SanityNews,
  type SanityTestimonial,
} from "@/src/api/sanity";
import { LatexToolbarEditor } from "@/src/components/admin/LatexToolbarEditor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function AdminCmsTab() {
  const [mentors, setMentors] = useState<SanityMentor[]>([]);
  const [testimonials, setTestimonials] = useState<SanityTestimonial[]>([]);
  const [news, setNews] = useState<SanityNews[]>([]);
  const [products, setProducts] = useState<SanityDigitalProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Mentor form
  const [mNama, setMNama] = useState("");
  const [mJabatan, setMJabatan] = useState("");
  const [mKampus, setMKampus] = useState("");
  const [mKategori, setMKategori] = useState<"tim-inti" | "tim-mentor">("tim-mentor");
  const [mFotoId, setMFotoId] = useState<string | undefined>();

  // Testimonial form
  const [tNama, setTNama] = useState("");
  const [tKampus, setTKampus] = useState("");
  const [tIsi, setTIsi] = useState("");
  const [tRating, setTRating] = useState("5");

  // News form
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [nJudul, setNJudul] = useState("");
  const [nRingkasan, setNRingkasan] = useState("");
  const [nIsi, setNIsi] = useState("");
  const [nTanggal, setNTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [nGambarId, setNGambarId] = useState<string | undefined>();

  // Product form
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pTitle, setPTitle] = useState("");
  const [pCategory, setPCategory] = useState("E-Book");
  const [pGroup, setPGroup] = useState<"modul" | "kelas">("modul");
  const [pPrice, setPPrice] = useState("");
  const [pOriginalPrice, setPOriginalPrice] = useState("");
  const [pBadge, setPBadge] = useState("");
  const [pSchedule, setPSchedule] = useState("Akses Digital PDF");
  const [pPlatform, setPPlatform] = useState<"lynk" | "loket">("lynk");
  const [pCheckoutUrl, setPCheckoutUrl] = useState("https://lynk.id/scholarify");
  const [pCtaLabel, setPCtaLabel] = useState("Beli Sekarang");
  const [pWhatsapp, setPWhatsapp] = useState("6289630032111");
  const [pDescription, setPDescription] = useState("");
  const [pHighlights, setPHighlights] = useState("");
  const [pUrutan, setPUrutan] = useState("1");
  const [pIsActive, setPIsActive] = useState(true);
  const [importingProducts, setImportingProducts] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [mRes, tRes, nRes, pRes] = await Promise.all([
        apiRequest<{ mentors: SanityMentor[] }>("/admin/cms/mentors"),
        apiRequest<{ testimonials: SanityTestimonial[] }>("/admin/cms/testimonials"),
        apiRequest<{ news: SanityNews[] }>("/admin/cms/news"),
        apiRequest<{ products: SanityDigitalProduct[] }>("/admin/cms/products"),
      ]);
      setMentors(mRes.mentors);
      setTestimonials(tRes.testimonials);
      setNews(nRes.news);
      setProducts(pRes.products);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal memuat data Sanity CMS");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const uploadImage = async (file: File): Promise<string | undefined> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await apiRequest<{ assetId?: string }>("/admin/cms/upload-image", {
      method: "POST",
      body: fd,
    });
    return res.assetId;
  };

  const addMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/admin/cms/mentors", {
        method: "POST",
        body: JSON.stringify({
          nama: mNama,
          jabatan: mJabatan,
          kampus: mKampus,
          kategori: mKategori,
          urutan: mentors.length + 1,
          fotoAssetId: mFotoId,
        }),
      });
      setMNama("");
      setMJabatan("");
      setMKampus("");
      setMFotoId(undefined);
      await loadAll();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const addTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/admin/cms/testimonials", {
        method: "POST",
        body: JSON.stringify({
          nama: tNama,
          asalKampus: tKampus,
          isi: tIsi,
          rating: Number(tRating),
        }),
      });
      setTNama("");
      setTKampus("");
      setTIsi("");
      await loadAll();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const resetNewsForm = () => {
    setEditingNewsId(null);
    setNJudul("");
    setNRingkasan("");
    setNIsi("");
    setNTanggal(new Date().toISOString().slice(0, 10));
    setNGambarId(undefined);
  };

  const startEditNews = (item: SanityNews) => {
    setEditingNewsId(item._id);
    setNJudul(item.judul || "");
    setNRingkasan(item.ringkasan || "");
    setNTanggal((item.tanggal || new Date().toISOString()).slice(0, 10));
    const plainBody = Array.isArray(item.isiLengkap)
      ? item.isiLengkap
          .map((b) => (b.children || []).map((c) => c.text || "").join(""))
          .filter(Boolean)
          .join("\n\n")
      : "";
    setNIsi(plainBody);
    setNGambarId(undefined);
  };

  const saveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingNewsId) {
        await apiRequest(`/admin/cms/news/${encodeURIComponent(editingNewsId)}`, {
          method: "PATCH",
          body: JSON.stringify({
            judul: nJudul,
            ringkasan: nRingkasan,
            isiLengkap: nIsi,
            tanggal: nTanggal,
            ...(nGambarId ? { gambarAssetId: nGambarId } : {}),
          }),
        });
      } else {
        await apiRequest("/admin/cms/news", {
          method: "POST",
          body: JSON.stringify({
            judul: nJudul,
            ringkasan: nRingkasan,
            isiLengkap: nIsi,
            tanggal: nTanggal,
            urutan: news.length + 1,
            gambarAssetId: nGambarId,
          }),
        });
      }
      resetNewsForm();
      await loadAll();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setPTitle("");
    setPCategory("E-Book");
    setPGroup("modul");
    setPPrice("");
    setPOriginalPrice("");
    setPBadge("");
    setPSchedule("Akses Digital PDF");
    setPPlatform("lynk");
    setPCheckoutUrl("https://lynk.id/scholarify");
    setPCtaLabel("Beli Sekarang");
    setPWhatsapp("6289630032111");
    setPDescription("");
    setPHighlights("");
    setPUrutan(String(products.length + 1));
    setPIsActive(true);
  };

  const startEditProduct = (item: SanityDigitalProduct) => {
    setEditingProductId(item._id || null);
    setPTitle(item.title || "");
    setPCategory(item.category || "E-Book");
    setPGroup(item.group === "kelas" ? "kelas" : "modul");
    setPPrice(String(item.price ?? ""));
    setPOriginalPrice(item.originalPrice ? String(item.originalPrice) : "");
    setPBadge(item.badge || "");
    setPSchedule(item.schedule || "Akses Digital PDF");
    setPPlatform(item.platform === "loket" ? "loket" : "lynk");
    setPCheckoutUrl(item.checkoutUrl || "https://lynk.id/scholarify");
    setPCtaLabel(item.ctaLabel || "Beli Sekarang");
    setPWhatsapp(item.whatsappNumber || "6289630032111");
    setPDescription(item.description || "");
    setPHighlights(Array.isArray(item.highlights) ? item.highlights.join("\n") : "");
    setPUrutan(String(item.urutan ?? 1));
    setPIsActive(item.isActive !== false);
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: pTitle,
      category: pCategory,
      group: pGroup,
      price: Number(pPrice) || 0,
      originalPrice: pOriginalPrice.trim() ? Number(pOriginalPrice) : null,
      badge: pBadge.trim(),
      schedule: pSchedule.trim() || "Akses Digital",
      platform: pPlatform,
      checkoutUrl: pCheckoutUrl.trim(),
      ctaLabel: pCtaLabel.trim() || "Beli Sekarang",
      whatsappNumber: pWhatsapp.trim() || "6289630032111",
      description: pDescription.trim(),
      highlights: pHighlights
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      urutan: Number(pUrutan) || 1,
      isActive: pIsActive,
    };

    try {
      if (editingProductId) {
        await apiRequest(`/admin/cms/products/${encodeURIComponent(editingProductId)}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/admin/cms/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      resetProductForm();
      await loadAll();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const toggleProductActive = async (item: SanityDigitalProduct) => {
    if (!item._id) return;
    try {
      await apiRequest(`/admin/cms/products/${encodeURIComponent(item._id)}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: item.isActive === false }),
      });
      await loadAll();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const importDefaultProducts = async () => {
    setImportingProducts(true);
    try {
      const defaults = getDefaultDigitalProducts();
      for (const item of defaults) {
        await apiRequest("/admin/cms/products", {
          method: "POST",
          body: JSON.stringify({
            title: item.title,
            slug: item.slug,
            category: item.category,
            group: item.group,
            price: item.price,
            originalPrice: item.originalPrice ?? null,
            badge: item.badge ?? "",
            schedule: item.schedule,
            platform: item.platform,
            checkoutUrl: item.checkoutUrl,
            ctaLabel: item.ctaLabel,
            whatsappNumber: item.whatsappNumber,
            description: item.description,
            highlights: item.highlights,
            isActive: true,
            urutan: item.urutan ?? 1,
          }),
        });
      }
      await loadAll();
    } catch (err: any) {
      alert(err.message || "Gagal mengimpor produk bawaan");
    } finally {
      setImportingProducts(false);
    }
  };

  const deleteItem = async (
    type: "mentors" | "testimonials" | "news" | "products",
    id: string
  ) => {
    if (!confirm("Hapus item ini dari Sanity CMS?")) return;
    try {
      await apiRequest(`/admin/cms/${type}/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      await loadAll();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight">Konten Landing Page (Sanity CRM)</h2>
        <p className="text-sm text-muted-foreground">
          Terhubung langsung ke Sanity CMS (`gbwew0c6` / `production`) untuk mengelola Mentor, Testimoni, Berita, dan Produk.
        </p>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          {errorMsg}
        </div>
      )}

      <Tabs defaultValue="mentors">
        <TabsList>
          <TabsTrigger value="mentors">Mentor ({mentors.length})</TabsTrigger>
          <TabsTrigger value="testimonials">Testimoni ({testimonials.length})</TabsTrigger>
          <TabsTrigger value="news">Berita ({news.length})</TabsTrigger>
          <TabsTrigger value="products">Produk ({products.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="mentors" className="space-y-4 pt-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tambah Mentor</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={addMentor} className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <Input placeholder="Nama Lengkap" value={mNama} onChange={(e) => setMNama(e.target.value)} required />
                <Input placeholder="Jabatan (mis. Mentor PU)" value={mJabatan} onChange={(e) => setMJabatan(e.target.value)} required />
                <Input placeholder="Asal Kampus (mis. ITB)" value={mKampus} onChange={(e) => setMKampus(e.target.value)} required />
                <Select value={mKategori} onValueChange={(v) => v && setMKategori(v as any)}>
                  <SelectTrigger className="w-full h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tim-inti">Tim Inti</SelectItem>
                    <SelectItem value="tim-mentor">Tim Mentor</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-2 md:col-span-2">
                  <Label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-2 text-xs">
                    <Upload className="size-3.5" />
                    {mFotoId ? "Foto Terunggah" : "Upload Foto (Opsional)"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        try {
                          const id = await uploadImage(f);
                          setMFotoId(id);
                        } catch (err: any) {
                          alert(err.message);
                        }
                      }}
                    />
                  </Label>
                  <Button type="submit" className="ml-auto gap-1.5">
                    <Plus className="size-4" />
                    Simpan Mentor
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>Jabatan</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Kampus</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">Memuat...</TableCell>
                    </TableRow>
                  ) : (
                    mentors.map((m) => (
                      <TableRow key={m._id}>
                        <TableCell className="font-medium">{m.nama}</TableCell>
                        <TableCell>{m.jabatan}</TableCell>
                        <TableCell><Badge variant="secondary">{m.kategori || "tim-mentor"}</Badge></TableCell>
                        <TableCell>{m.kampus}</TableCell>
                        <TableCell className="text-right">
                          <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteItem("mentors", m._id)}>
                            <Trash2 className="size-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="testimonials" className="space-y-4 pt-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tambah Testimoni</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={addTestimonial} className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <Input placeholder="Nama Alumni/Siswa" value={tNama} onChange={(e) => setTNama(e.target.value)} required />
                <Input placeholder="Asal Kampus (mis. STEI ITB)" value={tKampus} onChange={(e) => setTKampus(e.target.value)} required />
                <Textarea placeholder="Isi testimoni..." value={tIsi} onChange={(e) => setTIsi(e.target.value)} className="md:col-span-2" required />
                <Select value={tRating} onValueChange={(v) => v && setTRating(v)}>
                  <SelectTrigger className="w-full h-10"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["5", "4", "3", "2", "1"].map((r) => (
                      <SelectItem key={r} value={r}>Rating {r} Bintang</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button type="submit" className="gap-1.5"><Plus className="size-4" />Simpan Testimoni</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>Kampus</TableHead>
                    <TableHead>Kutipan</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {testimonials.map((t) => (
                    <TableRow key={t._id}>
                      <TableCell className="font-medium">{t.nama}</TableCell>
                      <TableCell>{t.asalKampus}</TableCell>
                      <TableCell className="max-w-md truncate text-xs">{t.isi}</TableCell>
                      <TableCell className="text-right">
                        <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteItem("testimonials", t._id)}>
                          <Trash2 className="size-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="news" className="space-y-4 pt-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">
                {editingNewsId ? "Edit Berita / Artikel (Support LaTeX)" : "Tambah Berita / Artikel (Support LaTeX)"}
              </CardTitle>
              {editingNewsId && (
                <Button type="button" variant="ghost" size="sm" onClick={resetNewsForm} className="gap-1">
                  <X className="size-4" />
                  Batal Edit
                </Button>
              )}
            </CardHeader>
            <CardContent>
              <form onSubmit={saveNews} className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <Input placeholder="Judul Berita" value={nJudul} onChange={(e) => setNJudul(e.target.value)} required />
                <Input type="date" value={nTanggal} onChange={(e) => setNTanggal(e.target.value)} required />
                <div className="md:col-span-2">
                  <LatexToolbarEditor
                    compact
                    label="Ringkasan Singkat (Support LaTeX)"
                    placeholder="Ringkasan singkat artikel..."
                    value={nRingkasan}
                    onChange={setNRingkasan}
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <LatexToolbarEditor
                    label="Isi Lengkap Artikel (Support Equation / LaTeX — pisahkan paragraf dengan Enter 2x)"
                    placeholder="Tulis artikel di sini... Bisa menyisipkan rumus seperti $\\frac{a}{b}$ atau blok $$...$$"
                    value={nIsi}
                    onChange={setNIsi}
                    rows={5}
                  />
                </div>
                <div className="flex items-center gap-2 md:col-span-2">
                  <Label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-2 text-xs">
                    <Upload className="size-3.5" />
                    {nGambarId ? "Gambar Terunggah" : "Upload Gambar (Opsional)"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        try {
                          const id = await uploadImage(f);
                          setNGambarId(id);
                        } catch (err: any) {
                          alert(err.message);
                        }
                      }}
                    />
                  </Label>
                  <Button type="submit" className="ml-auto gap-1.5">
                    <Plus className="size-4" />
                    {editingNewsId ? "Simpan Perubahan Berita" : "Publikasikan Berita"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Judul</TableHead>
                    <TableHead>Tanggal</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {news.map((n) => (
                    <TableRow key={n._id}>
                      <TableCell className="font-medium">{n.judul}</TableCell>
                      <TableCell className="tabular-nums">{n.tanggal}</TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <Button size="icon" variant="ghost" title="Edit Berita" onClick={() => startEditNews(n)}>
                          <Pencil className="size-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="text-destructive" title="Hapus Berita" onClick={() => deleteItem("news", n._id)}>
                          <Trash2 className="size-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products" className="space-y-4 pt-2">
          {products.length === 0 && !loading && (
            <Card className="border-dashed">
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold">Belum ada produk di Sanity CMS</p>
                  <p className="text-xs text-muted-foreground">
                    Website saat ini menampilkan 6 produk bawaan (Lynk.id &amp; Loket.com). Klik tombol di samping untuk menyalinnya ke CMS agar bisa diedit langsung.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={importDefaultProducts}
                  disabled={importingProducts}
                  className="gap-1.5 shrink-0"
                >
                  <Download className="size-4" />
                  {importingProducts ? "Mengimpor..." : "Impor 6 Produk Bawaan"}
                </Button>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">
                {editingProductId ? "Edit Produk / Kelas" : "Tambah Produk / Kelas Baru"}
              </CardTitle>
              {editingProductId && (
                <Button type="button" variant="ghost" size="sm" onClick={resetProductForm} className="gap-1">
                  <X className="size-3.5" />
                  Batal Edit
                </Button>
              )}
            </CardHeader>
            <CardContent>
              <form onSubmit={saveProduct} className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs">Nama Produk / Kelas</Label>
                  <Input
                    placeholder="mis. E-Book Lolos PTN 2027"
                    value={pTitle}
                    onChange={(e) => setPTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Kategori</Label>
                  <Select value={pCategory} onValueChange={(v) => v && setPCategory(v)}>
                    <SelectTrigger className="w-full h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="E-Book">E-Book</SelectItem>
                      <SelectItem value="Modul">Modul</SelectItem>
                      <SelectItem value="Kelas Online">Kelas Online</SelectItem>
                      <SelectItem value="Kelas Privat">Kelas Privat</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Grup Filter</Label>
                  <Select value={pGroup} onValueChange={(v) => v && setPGroup(v as "modul" | "kelas")}>
                    <SelectTrigger className="w-full h-10">
                      <SelectValue>
                        {(val: string | null) =>
                          val === "kelas" ? "Kelas Online & Privat" : "E-Book & Modul"
                        }
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="modul">E-Book &amp; Modul</SelectItem>
                      <SelectItem value="kelas">Kelas Online &amp; Privat</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Platform Checkout</Label>
                  <Select value={pPlatform} onValueChange={(v) => v && setPPlatform(v as "lynk" | "loket")}>
                    <SelectTrigger className="w-full h-10">
                      <SelectValue>
                        {(val: string | null) => (val === "loket" ? "Loket.com" : "Lynk.id")}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lynk">Lynk.id</SelectItem>
                      <SelectItem value="loket">Loket.com</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Harga Jual (Rp)</Label>
                  <Input
                    type="number"
                    min={0}
                    placeholder="45000"
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Harga Normal / Coret (Opsional)</Label>
                  <Input
                    type="number"
                    min={0}
                    placeholder="399000"
                    value={pOriginalPrice}
                    onChange={(e) => setPOriginalPrice(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Badge Promo (Opsional)</Label>
                  <Input
                    placeholder="mis. Best Seller / Early Bird · 12 Pertemuan"
                    value={pBadge}
                    onChange={(e) => setPBadge(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Jadwal / Format</Label>
                  <Input
                    placeholder="mis. Akses Digital PDF / 12 pertemuan · Des 2026"
                    value={pSchedule}
                    onChange={(e) => setPSchedule(e.target.value)}
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <Label className="text-xs">URL Checkout (Lynk.id / Loket.com)</Label>
                  <Input
                    type="url"
                    placeholder="https://lynk.id/scholarify/..."
                    value={pCheckoutUrl}
                    onChange={(e) => setPCheckoutUrl(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Teks Tombol CTA</Label>
                  <Input
                    placeholder="mis. Beli E-Book / Beli Tiket di Loket"
                    value={pCtaLabel}
                    onChange={(e) => setPCtaLabel(e.target.value)}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">No. WA Admin</Label>
                    <Input
                      placeholder="6289630032111"
                      value={pWhatsapp}
                      onChange={(e) => setPWhatsapp(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Urutan Tampil</Label>
                    <Input
                      type="number"
                      min={1}
                      value={pUrutan}
                      onChange={(e) => setPUrutan(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1 md:col-span-2">
                  <Label className="text-xs">Deskripsi Produk</Label>
                  <Textarea
                    rows={3}
                    placeholder="Jelaskan manfaat dan materi produk..."
                    value={pDescription}
                    onChange={(e) => setPDescription(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <Label className="text-xs">Poin Keunggulan (1 poin per baris)</Label>
                  <Textarea
                    rows={3}
                    placeholder={"Panduan strategi belajar PTN 2027\nRangkuman materi penting\nFile PDF instan setelah checkout"}
                    value={pHighlights}
                    onChange={(e) => setPHighlights(e.target.value)}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 md:col-span-2 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pIsActive}
                      onChange={(e) => setPIsActive(e.target.checked)}
                      className="rounded border-input"
                    />
                    Tampilkan produk di website (Aktif)
                  </label>
                  <Button type="submit" className="gap-1.5">
                    <Plus className="size-4" />
                    {editingProductId ? "Simpan Perubahan Produk" : "Tambah Produk"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>Produk</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Harga</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((item) => (
                    <TableRow key={item._id || item.id}>
                      <TableCell className="tabular-nums text-xs text-muted-foreground">
                        {item.urutan ?? "-"}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{item.title}</div>
                        {item.badge && (
                          <div className="text-[11px] text-muted-foreground">{item.badge}</div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{item.category}</Badge>
                      </TableCell>
                      <TableCell className="tabular-nums">
                        <div className="font-semibold">
                          Rp {new Intl.NumberFormat("id-ID").format(item.price)}
                        </div>
                        {item.originalPrice && (
                          <div className="text-[11px] text-muted-foreground line-through">
                            Rp {new Intl.NumberFormat("id-ID").format(item.originalPrice)}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={item.isActive === false ? "secondary" : "default"}>
                          {item.isActive === false ? "Nonaktif" : "Aktif"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        {item._id && (
                          <>
                            <Button
                              size="icon"
                              variant="ghost"
                              title={item.isActive === false ? "Aktifkan Produk" : "Nonaktifkan Produk"}
                              onClick={() => toggleProductActive(item)}
                            >
                              <Power className="size-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              title="Edit Produk"
                              onClick={() => startEditProduct(item)}
                            >
                              <Pencil className="size-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="text-destructive"
                              title="Hapus Produk"
                              onClick={() => deleteItem("products", item._id!)}
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
