import { NextResponse } from "next/server";
import { prisma, safeJsonParse } from "@/lib/prisma";
import { requireAdmin, getAdminSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { createSlug } from "@/lib/utils";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const pkg = await prisma.tripPackage.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        schedules: {
          orderBy: { departureDate: "asc" },
        },
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!pkg) {
      return NextResponse.json({ error: "Package not found." }, { status: 404 });
    }

    // Check if unpublished/draft package is requested by non-admin
    if (!pkg.isActive) {
      const admin = await getAdminSession(request);
      if (!admin) {
        return NextResponse.json(
          { error: "This package is currently unavailable or in draft mode.", isDraft: true },
          { status: 404 }
        );
      }
    }

    const rawGallery = safeJsonParse<any[]>(pkg.galleryImages, []);
    const gallery = Array.isArray(rawGallery)
      ? rawGallery
          .map((g) => (typeof g === "string" ? g.trim() : (g?.url || "").trim()))
          .filter(Boolean)
      : [];
    if (pkg.coverImage && pkg.coverImage.trim() && !gallery.includes(pkg.coverImage.trim())) {
      gallery.unshift(pkg.coverImage.trim());
    }

    const formatted = {
      ...pkg,
      image: pkg.coverImage?.trim() || gallery[0] || "",
      gallery,
      galleryImages: rawGallery,
      highlights: safeJsonParse<string[]>(pkg.highlights, []).filter((h) => typeof h === "string" && h.trim() !== ""),
      included: safeJsonParse<any[]>(pkg.includedItems, []).filter((item) =>
        typeof item === "string" ? item.trim() !== "" : Boolean(item?.item?.trim())
      ),
      excluded: safeJsonParse<any[]>(pkg.excludedItems, []).filter((item) =>
        typeof item === "string" ? item.trim() !== "" : Boolean(item?.item?.trim())
      ),
      packingList: safeJsonParse<any[]>(pkg.packingList, []).filter((p) => Boolean(p?.item?.trim())),
      faqs: safeJsonParse<any[]>(pkg.faqs, []).filter((f) => Boolean(f?.q?.trim() && f?.a?.trim())),
      itinerary: safeJsonParse<any[]>(pkg.itineraries, []).filter((step) => Boolean(step?.title?.trim())),
      addons: safeJsonParse<any[]>(pkg.addons, []).filter((a) => Boolean(a?.name?.trim())),
    };

    return NextResponse.json({ success: true, package: formatted });
  } catch (error) {
    console.error("GET /api/trips/[id] error:", error);
    return NextResponse.json({ error: "Failed to load trip package." }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized. Please login as an administrator." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const existing = await prisma.tripPackage.findFirst({
      where: { OR: [{ id }, { slug: id }] },
    });

    if (!existing) {
      return NextResponse.json({ error: "Package not found." }, { status: 404 });
    }

    const body = await request.json();
    const dataToUpdate: any = {};

    // General Information
    if (body.title !== undefined) dataToUpdate.title = body.title.trim();
    if (body.category !== undefined) dataToUpdate.category = body.category;
    if (body.packageType !== undefined) dataToUpdate.packageType = body.packageType ? String(body.packageType).trim() : null;
    if (body.duration !== undefined) dataToUpdate.duration = String(body.duration).trim();
    if (body.durationDays !== undefined) dataToUpdate.durationDays = Number(body.durationDays) || 1;
    if (body.durationNights !== undefined) dataToUpdate.durationNights = Number(body.durationNights) || 0;
    if (body.description !== undefined) dataToUpdate.description = body.description;
    if (body.shortDescription !== undefined) dataToUpdate.shortDescription = body.shortDescription ? String(body.shortDescription).trim() : null;
    if (body.safetyInfo !== undefined) dataToUpdate.safetyInfo = body.safetyInfo ? String(body.safetyInfo).trim() : null;
    if (body.importantNotes !== undefined) dataToUpdate.importantNotes = body.importantNotes ? String(body.importantNotes).trim() : null;
    if (body.recommendedAge !== undefined) dataToUpdate.recommendedAge = body.recommendedAge ? String(body.recommendedAge).trim() : null;
    if (body.meetingPoint !== undefined) dataToUpdate.meetingPoint = body.meetingPoint ? String(body.meetingPoint).trim() : null;
    if (body.pickupArea !== undefined) dataToUpdate.pickupArea = body.pickupArea ? String(body.pickupArea).trim() : null;
    if (body.departureTime !== undefined) dataToUpdate.departureTime = body.departureTime ? String(body.departureTime).trim() : null;
    if (body.difficulty !== undefined) dataToUpdate.difficulty = String(body.difficulty).trim();
    if (body.altitude !== undefined) dataToUpdate.altitude = body.altitude ? String(body.altitude).trim() : null;
    if (body.minParticipants !== undefined) dataToUpdate.minParticipants = Number(body.minParticipants) || 0;
    if (body.maxParticipants !== undefined) dataToUpdate.maxParticipants = Number(body.maxParticipants) || 0;

    // Pricing & Availability
    if (body.price !== undefined) dataToUpdate.price = String(body.price).trim();
    if (body.basePrice !== undefined) dataToUpdate.basePrice = Number(body.basePrice) || 0;
    if (body.currency !== undefined) dataToUpdate.currency = body.currency;
    if (body.pricingUnit !== undefined) dataToUpdate.pricingUnit = String(body.pricingUnit).trim();
    if (body.discountPrice !== undefined) {
      dataToUpdate.discountPrice = body.discountPrice ? Number(body.discountPrice) : null;
    }
    if (body.groupDiscountPercent !== undefined) {
      dataToUpdate.groupDiscountPercent = Number(body.groupDiscountPercent) || 0;
    }
    if (body.priceNotes !== undefined) dataToUpdate.priceNotes = body.priceNotes ? String(body.priceNotes).trim() : null;

    // Slug management with uniqueness validation
    if (body.slug !== undefined && body.slug.trim()) {
      let desiredSlug = createSlug(body.slug.trim());
      if (desiredSlug !== existing.slug) {
        const slugConflict = await prisma.tripPackage.findFirst({
          where: {
            slug: desiredSlug,
            id: { not: existing.id },
          },
        });
        if (slugConflict) {
          desiredSlug = `${desiredSlug}-${Date.now().toString(36)}`;
        }
        dataToUpdate.slug = desiredSlug;
      }
    }

    // Media & Visuals
    if (body.image !== undefined) dataToUpdate.coverImage = body.image;
    if (body.coverImage !== undefined) dataToUpdate.coverImage = body.coverImage;
    if (body.gallery !== undefined) dataToUpdate.galleryImages = JSON.stringify(body.gallery);
    if (body.galleryImages !== undefined) dataToUpdate.galleryImages = JSON.stringify(body.galleryImages);

    // Badges, Status & Metrics
    if (body.badge !== undefined) dataToUpdate.badge = body.badge ? String(body.badge).trim() : null;
    if (body.rating !== undefined) dataToUpdate.rating = Number(body.rating) || 0;
    if (body.savedCount !== undefined) dataToUpdate.savedCount = body.savedCount ? String(body.savedCount).trim() : null;
    if (body.isFeatured !== undefined) dataToUpdate.isFeatured = Boolean(body.isFeatured);
    if (body.isTrending !== undefined) dataToUpdate.isTrending = Boolean(body.isTrending);
    if (body.isRecent !== undefined) dataToUpdate.isRecent = Boolean(body.isRecent);
    if (body.isActive !== undefined) dataToUpdate.isActive = Boolean(body.isActive);
    if (body.sortOrder !== undefined) dataToUpdate.sortOrder = Number(body.sortOrder) || 0;

    // Structured lists (accept both inclusions/included and exclusions/excluded)
    if (body.highlights !== undefined) {
      dataToUpdate.highlights = JSON.stringify(
        Array.isArray(body.highlights) ? body.highlights.map((h: any) => String(h).trim()).filter(Boolean) : []
      );
    }
    if (body.itinerary !== undefined) {
      dataToUpdate.itineraries = JSON.stringify(
        Array.isArray(body.itinerary) ? body.itinerary.filter((it: any) => Boolean(it?.title?.trim())) : []
      );
    }
    if (body.inclusions !== undefined || body.included !== undefined) {
      const incRaw = body.inclusions ?? body.included;
      dataToUpdate.includedItems = JSON.stringify(
        Array.isArray(incRaw)
          ? incRaw.map((i: any) => (typeof i === "string" ? i.trim() : String(i?.item || "").trim())).filter(Boolean)
          : []
      );
    }
    if (body.exclusions !== undefined || body.excluded !== undefined) {
      const excRaw = body.exclusions ?? body.excluded;
      dataToUpdate.excludedItems = JSON.stringify(
        Array.isArray(excRaw)
          ? excRaw.map((e: any) => (typeof e === "string" ? e.trim() : String(e?.item || "").trim())).filter(Boolean)
          : []
      );
    }
    if (body.packingList !== undefined) {
      dataToUpdate.packingList = JSON.stringify(
        Array.isArray(body.packingList) ? body.packingList.filter((p: any) => Boolean(p?.item?.trim())) : []
      );
    }
    if (body.faqs !== undefined) {
      dataToUpdate.faqs = JSON.stringify(
        Array.isArray(body.faqs) ? body.faqs.filter((f: any) => Boolean(f?.q?.trim() && f?.a?.trim())) : []
      );
    }
    if (body.addons !== undefined) {
      dataToUpdate.addons = JSON.stringify(
        Array.isArray(body.addons) ? body.addons.filter((a: any) => Boolean(a?.name?.trim())) : []
      );
    }

    // SEO
    if (body.metaTitle !== undefined) dataToUpdate.metaTitle = body.metaTitle ? String(body.metaTitle).trim() : null;
    if (body.metaDescription !== undefined) dataToUpdate.metaDescription = body.metaDescription ? String(body.metaDescription).trim() : null;
    if (body.ogImage !== undefined) dataToUpdate.ogImage = body.ogImage ? String(body.ogImage).trim() : null;

    const updated = await prisma.tripPackage.update({
      where: { id: existing.id },
      data: dataToUpdate,
    });

    // Replace departure schedules when Admin explicitly sends schedules array
    if (Array.isArray(body.schedules)) {
      const cleanSchedules = body.schedules
        .filter((s: any) => Boolean(s?.departureDate?.trim()))
        .map((s: any) => ({
          tripPackageId: existing.id,
          departureDate: String(s.departureDate).trim(),
          availableSlots: Math.max(0, Number(s.availableSlots) || 0),
          bookedSlots: Math.max(0, Number(s.bookedSlots) || 0),
          status: ["OPEN", "FULL", "CLOSED"].includes(String(s.status || "").toUpperCase())
            ? String(s.status).toUpperCase()
            : "OPEN",
        }));

      await prisma.tripSchedule.deleteMany({ where: { tripPackageId: existing.id } });
      if (cleanSchedules.length > 0) {
        await prisma.tripSchedule.createMany({ data: cleanSchedules });
      }
    }

    try {
      revalidatePath("/");
      revalidatePath("/packages");
      revalidatePath(`/packages/${existing.id}`);
      revalidatePath(`/packages/${existing.slug}`);
      if (updated.slug !== existing.slug) {
        revalidatePath(`/packages/${updated.slug}`);
      }
    } catch {}

    return NextResponse.json({
      success: true,
      message: "Package successfully updated.",
      package: updated,
    });
  } catch (error: any) {
    console.error("PUT /api/trips/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update trip package." },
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
      return NextResponse.json(
        { error: "Unauthorized. Please login as an administrator." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const existing = await prisma.tripPackage.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        _count: {
          select: { bookings: true },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Package not found or already deleted." },
        { status: 404 }
      );
    }

    // Safety rule: If bookings reference this package, perform soft delete (archive)
    if (existing._count.bookings > 0) {
      await prisma.tripPackage.update({
        where: { id: existing.id },
        data: { isActive: false },
      });

      return NextResponse.json({
        success: true,
        softDeleted: true,
        message: `Paket dinonaktifkan (diarsipkan) karena memiliki ${existing._count.bookings} data pemesanan aktif. Histori reservasi tetap aman.`,
      });
    }

    // If no bookings exist, safe to hard delete
    await prisma.tripPackage.delete({ where: { id: existing.id } });

    try {
      revalidatePath("/");
      revalidatePath("/packages");
      revalidatePath(`/packages/${existing.slug}`);
    } catch {}

    return NextResponse.json({
      success: true,
      message: "Package successfully deleted.",
    });
  } catch (error: any) {
    console.error("DELETE /api/trips/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete package." },
      { status: 500 }
    );
  }
}
