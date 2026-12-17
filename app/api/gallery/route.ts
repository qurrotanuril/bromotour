import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    const where: Record<string, unknown> = {};
    if (category && category !== "all") {
      where.category = category;
    }

    const items = await prisma.galleryItem.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ success: true, source: "database", items, gallery: items });
  } catch (error) {
    console.error("GET /api/gallery error:", error);
    return NextResponse.json(
      { success: false, source: "error", items: [], gallery: [], error: "Failed to load gallery." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized. Please login as an administrator." }, { status: 401 });
    }

    const { title, image, caption, category = "crater", isFeatured = true } = await request.json();

    if (!title || !image) {
      return NextResponse.json({ error: "Title and image link are required." }, { status: 400 });
    }

    const item = await prisma.galleryItem.create({
      data: {
        title,
        image,
        caption: caption || title,
        category,
        isFeatured: Boolean(isFeatured),
      },
    });

    try {
      revalidatePath("/");
      revalidatePath("/gallery");
    } catch {}

    return NextResponse.json({ success: true, item });
  } catch (error: any) {
    console.error("POST /api/gallery error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to add gallery photo." },
      { status: 500 }
    );
  }
}
