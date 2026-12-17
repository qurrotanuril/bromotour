import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { getClientIp, isRateLimited } from "@/lib/rateLimit";
import { notifyAdminNewReview } from "@/lib/email";
import { revalidatePath } from "next/cache";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const showAll = searchParams.get("all") === "true";

    let where: Record<string, unknown> = { isApproved: true };

    if (showAll) {
      // Check admin session before showing unapproved reviews
      const admin = await getAdminSession(request);
      if (admin) {
        where = {}; // Admin can see all reviews
      }
    }

    const reviews = await prisma.review.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        tripPackage: {
          select: { id: true, title: true, slug: true },
        },
      },
    });

    return NextResponse.json({ success: true, source: "database", reviews });
  } catch (error: any) {
    console.error("GET /api/reviews error:", error);
    return NextResponse.json(
      { success: false, source: "error", reviews: [], error: "Failed to load reviews." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await getAdminSession(request);
    if (!admin && isRateLimited("reviews-post", getClientIp(request), 5, 10 * 60 * 1000)) {
      return NextResponse.json(
        { success: false, error: "Too many review submissions. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const {
      authorName,
      rating = 5,
      comment,
      photoUrls = [],
      tripPackageId,
    } = body;

    if (!authorName || !String(authorName).trim() || !comment || !String(comment).trim()) {
      return NextResponse.json(
        { success: false, error: "Nama dan komentar ulasan wajib diisi." },
        { status: 400 }
      );
    }

    const photos = Array.isArray(photoUrls)
      ? photoUrls.map((p) => String(p).trim()).filter(Boolean)
      : [photoUrls].map((p) => String(p || "").trim()).filter(Boolean);

    const review = await prisma.review.create({
      data: {
        authorName: String(authorName).trim().slice(0, 80),
        rating: Math.max(1, Math.min(5, Number(rating) || 5)),
        comment: String(comment).trim().slice(0, 1000),
        photoUrls: JSON.stringify(photos),
        isApproved: admin
          ? body.isApproved !== undefined
            ? Boolean(body.isApproved)
            : true
          : false, // Public submissions always await moderator approval
        tripPackageId:
          tripPackageId && String(tripPackageId).trim()
            ? String(tripPackageId).trim()
            : null,
      },
      include: {
        tripPackage: {
          select: { id: true, title: true, slug: true },
        },
      },
    });

    // Notify admin if review submitted by customer
    if (!admin) {
      await prisma.notification.create({
        data: {
          type: "system",
          title: "Ulasan Baru Masuk",
          description: `${review.authorName} memberikan ulasan bintang ${review.rating}: "${review.comment.slice(0, 60)}..."`,
          link: "/admin/reviews",
          unread: true,
        },
      });

      await notifyAdminNewReview({
        authorName: review.authorName,
        rating: review.rating,
        comment: review.comment,
        packageTitle: review.tripPackage?.title || null,
      });
    }

    try {
      revalidatePath("/");
      revalidatePath("/packages");
    } catch {}

    return NextResponse.json({
      success: true,
      message: admin
        ? "Review successfully published."
        : "Thank you! Your review has been submitted and is awaiting moderator approval.",
      review,
    });
  } catch (error: any) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal mengirimkan ulasan." },
      { status: 500 }
    );
  }
}
