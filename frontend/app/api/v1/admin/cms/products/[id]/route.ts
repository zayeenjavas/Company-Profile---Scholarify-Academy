import { NextResponse } from "next/server";
import { requireRole } from "@/src/server/auth/guards";
import { sanityMutate } from "@/src/server/services/sanity.service";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireRole(req, "ADMIN");
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const setFields: Record<string, unknown> = {};
    const unsetFields: string[] = [];

    if (body.title !== undefined) setFields.title = String(body.title).trim();
    if (body.slug !== undefined) setFields.slug = String(body.slug).trim();
    if (body.category !== undefined) setFields.category = String(body.category).trim();
    if (body.group !== undefined) setFields.group = body.group;
    if (body.price !== undefined) setFields.price = Number(body.price);
    if (body.originalPrice !== undefined) {
      if (body.originalPrice === null || body.originalPrice === "" || Number(body.originalPrice) <= 0) {
        unsetFields.push("originalPrice");
      } else {
        setFields.originalPrice = Number(body.originalPrice);
      }
    }
    if (body.badge !== undefined) {
      const b = String(body.badge).trim();
      if (b) setFields.badge = b;
      else unsetFields.push("badge");
    }
    if (body.schedule !== undefined) setFields.schedule = String(body.schedule).trim();
    if (body.platform !== undefined) setFields.platform = body.platform;
    if (body.checkoutUrl !== undefined) setFields.checkoutUrl = String(body.checkoutUrl).trim();
    if (body.ctaLabel !== undefined) setFields.ctaLabel = String(body.ctaLabel).trim();
    if (body.whatsappNumber !== undefined) setFields.whatsappNumber = String(body.whatsappNumber).trim();
    if (body.description !== undefined) setFields.description = String(body.description).trim();
    if (Array.isArray(body.highlights)) setFields.highlights = body.highlights;
    if (body.isActive !== undefined) setFields.isActive = Boolean(body.isActive);
    if (body.urutan !== undefined) setFields.urutan = Number(body.urutan);

    const patchPayload: Record<string, unknown> = { id, set: setFields };
    if (unsetFields.length > 0) patchPayload.unset = unsetFields;

    const res = await sanityMutate([{ patch: patchPayload }]);
    return NextResponse.json({ ok: true, result: res });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Gagal memperbarui produk" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireRole(req, "ADMIN");
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const res = await sanityMutate([{ delete: { id } }]);
    return NextResponse.json({ ok: true, result: res });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Gagal menghapus produk" },
      { status: 500 }
    );
  }
}
