import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized. Please login as an administrator." }, { status: 401 });
    }

    const { id } = await params;
    const existing = await prisma.galleryItem.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Gallery photo not found." }, { status: 404 });
    }

    const body = await request.json();
    const { title, image, caption, category, isFeatured, sortOrder } = body;

    if (title !== undefined && !String(title).trim()) {
      return NextResponse.json({ error: "Photo title cannot be empty." }, { status: 400 });
    }
    if (image !== undefined && !String(image).trim()) {
      return NextResponse.json({ error: "Image link cannot be empty." }, { status: 400 });
    }

    const updated = await prisma.galleryItem.update({
      where: { id },
      data: {
        ...(title !== undefined ? { title: String(title).trim() } : {}),
        ...(image !== undefined ? { image: String(image).trim() } : {}),
        ...(caption !== undefined ? { caption: String(caption).trim() || null } : {}),
        ...(category !== undefined ? { category: String(category).trim() || "sunrise" } : {}),
        ...(isFeatured !== undefined ? { isFeatured: Boolean(isFeatured) } : {}),
        ...(sortOrder !== undefined ? { sortOrder: Number(sortOrder) || 0 } : {}),
      },
    });

    try {
      revalidatePath("/");
      revalidatePath("/gallery");
    } catch {}

    return NextResponse.json({ success: true, item: updated });
  } catch (error: any) {
    console.error("PUT /api/gallery/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update gallery photo." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized. Please login as an administrator." }, { status: 401 });
    }

    const { id } = await params;
    const existing = await prisma.galleryItem.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Gallery photo not found or already deleted." }, { status: 404 });
    }
    await prisma.galleryItem.delete({ where: { id } });

    try {
      revalidatePath("/");
      revalidatePath("/gallery");
    } catch {}

    return NextResponse.json({ success: true, message: "Gallery photo successfully deleted." });
  } catch (error: any) {
    console.error("DELETE /api/gallery/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete gallery photo." },
      { status: 500 }
    );
  }
}
