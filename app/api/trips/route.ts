import { NextResponse } from "next/server";
import { prisma, safeJsonParse } from "@/lib/prisma";
import { createSlug } from "@/lib/utils";
import { requireAdmin, getAdminSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const featured = searchParams.get("featured");
    const includeInactive = searchParams.get("includeInactive") === "true";

    // Build filter
    const where: any = {};

    // Check if admin is requesting to view drafts or inactive packages
    if (!includeInactive) {
      where.isActive = true;
    } else {
      // If requesting inactive, verify admin session
      const admin = await getAdminSession(request);
      if (!admin) {
        where.isActive = true;
      }
    }

    if (category && category !== "all") {
      where.category = category;
    }
    if (featured === "true") {
      where.isFeatured = true;
    }

    const dbPackages = await prisma.tripPackage.findMany({
      where,
      orderBy: [
        { sortOrder: "asc" },
        { createdAt: "desc" },
      ],
      include: {
        schedules: true,
        reviews: {
          where: { isApproved: true },
          take: 5,
        },
      },
    });

    if (dbPackages.length === 0) {
      return NextResponse.json({
        success: true,
        source: "database",
        packages: [],
      });
    }

    // Format & parse all JSON strings into typed objects without inventing missing fields
    const formatted = dbPackages.map((pkg) => {
      const rawGallery = safeJsonParse<any[]>(pkg.galleryImages, []);
      const gallery = Array.isArray(rawGallery)
        ? rawGallery
            .map((g) => (typeof g === "string" ? g.trim() : (g?.url || "").trim()))
            .filter(Boolean)
        : [];
      if (pkg.coverImage && pkg.coverImage.trim() && !gallery.includes(pkg.coverImage.trim())) {
        gallery.unshift(pkg.coverImage.trim());
      }

      return {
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
    });

    return NextResponse.json({
      success: true,
      source: "database",
      packages: formatted,
    });
  } catch (error: any) {
    console.error("GET /api/trips error:", error);
    return NextResponse.json(
      { success: false, source: "error", packages: [], error: "Failed to load tour packages." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized. Please login as an administrator." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      title,
      slug: customSlug,
      category = "regular",
      packageType = "",
      duration = "",
      durationDays = 1,
      durationNights = 0,
      price = "",
      basePrice = 0,
      currency = "IDR",
      pricingUnit = "",
      discountPrice,
      groupDiscountPercent = 0,
      minParticipants = 0,
      maxParticipants = 0,
      difficulty = "",
      altitude = "",
      meetingPoint = "",
      pickupArea = "",
      departureTime = "",
      recommendedAge = "",
      badge = "",
      rating = 0,
      savedCount = "",
      image = "",
      coverImage,
      gallery,
      galleryImages,
      description = "",
      shortDescription = "",
      safetyInfo = "",
      importantNotes = "",
      priceNotes = "",
      metaTitle = "",
      metaDescription = "",
      ogImage = "",
      highlights = [],
      itinerary = [],
      included,
      inclusions,
      excluded,
      exclusions,
      packingList = [],
      faqs = [],
      addons = [],
      schedules = [],
      isFeatured = true,
      isTrending = false,
      isRecent = false,
      isActive = true,
      sortOrder = 0,
    } = body;

    if (!title || !title.trim()) {
      return NextResponse.json(
        { error: "Package title is required." },
        { status: 400 }
      );
    }

    // Determine unique slug
    let finalSlug = (customSlug || createSlug(title)).trim().toLowerCase();
    if (!finalSlug) {
      finalSlug = createSlug(title);
    }

    // Check if slug already exists
    const existingSlug = await prisma.tripPackage.findUnique({
      where: { slug: finalSlug },
    });
    if (existingSlug) {
      finalSlug = `${finalSlug}-${Date.now().toString(36)}`;
    }

    const effectiveCover = (coverImage ?? image ?? "").trim();
    const rawGalleryInput = Array.isArray(galleryImages)
      ? galleryImages
      : Array.isArray(gallery)
      ? gallery
      : [];
    const galleryPayload = rawGalleryInput.filter((g: any) =>
      typeof g === "string" ? g.trim() !== "" : Boolean(g?.url?.trim())
    );

    const includedInput = Array.isArray(inclusions)
      ? inclusions
      : Array.isArray(included)
      ? included
      : [];
    const excludedInput = Array.isArray(exclusions)
      ? exclusions
      : Array.isArray(excluded)
      ? excluded
      : [];

    const cleanHighlights = Array.isArray(highlights)
      ? highlights.map((h: any) => String(h).trim()).filter(Boolean)
      : [];
    const cleanIncluded = includedInput
      .map((i: any) => (typeof i === "string" ? i.trim() : String(i?.item || "").trim()))
      .filter(Boolean);
    const cleanExcluded = excludedInput
      .map((e: any) => (typeof e === "string" ? e.trim() : String(e?.item || "").trim()))
      .filter(Boolean);
    const cleanPacking = Array.isArray(packingList)
      ? packingList.filter((p: any) => Boolean(p?.item?.trim()))
      : [];
    const cleanFaqs = Array.isArray(faqs)
      ? faqs.filter((f: any) => Boolean(f?.q?.trim() && f?.a?.trim()))
      : [];
    const cleanItinerary = Array.isArray(itinerary)
      ? itinerary.filter((it: any) => Boolean(it?.title?.trim()))
      : [];
    const cleanAddons = Array.isArray(addons)
      ? addons.filter((ad: any) => Boolean(ad?.name?.trim()))
      : [];
    const cleanSchedules = Array.isArray(schedules)
      ? schedules
          .filter((s: any) => Boolean(s?.departureDate?.trim()))
          .map((s: any) => ({
            departureDate: String(s.departureDate).trim(),
            availableSlots: Math.max(0, Number(s.availableSlots) || 0),
            bookedSlots: Math.max(0, Number(s.bookedSlots) || 0),
            status: ["OPEN", "FULL", "CLOSED"].includes(String(s.status || "").toUpperCase())
              ? String(s.status).toUpperCase()
              : "OPEN",
          }))
      : [];

    const parsedBasePrice = Number(basePrice) || 0;

    const newPackage = await prisma.tripPackage.create({
      data: {
        title: title.trim(),
        slug: finalSlug,
        category,
        packageType: packageType ? String(packageType).trim() : null,
        duration: duration ? String(duration).trim() : "",
        durationDays: Number(durationDays) || 1,
        durationNights: Number(durationNights) || 0,
        price: price ? String(price).trim() : "",
        basePrice: parsedBasePrice,
        currency: currency ? String(currency).trim() : "IDR",
        pricingUnit: pricingUnit ? String(pricingUnit).trim() : "",
        discountPrice: discountPrice ? Number(discountPrice) : null,
        groupDiscountPercent: Number(groupDiscountPercent) || 0,
        minParticipants: Number(minParticipants) || 0,
        maxParticipants: Number(maxParticipants) || 0,
        difficulty: difficulty ? String(difficulty).trim() : "",
        altitude: altitude ? String(altitude).trim() : null,
        meetingPoint: meetingPoint ? String(meetingPoint).trim() : null,
        pickupArea: pickupArea ? String(pickupArea).trim() : null,
        departureTime: departureTime ? String(departureTime).trim() : null,
        recommendedAge: recommendedAge ? String(recommendedAge).trim() : null,
        badge: badge ? String(badge).trim() : null,
        rating: Number(rating) || 0,
        savedCount: savedCount ? String(savedCount).trim() : null,
        coverImage: effectiveCover,
        galleryImages: JSON.stringify(galleryPayload),
        description: description.trim(),
        shortDescription: shortDescription ? String(shortDescription).trim() : null,
        safetyInfo: safetyInfo ? String(safetyInfo).trim() : null,
        importantNotes: importantNotes ? String(importantNotes).trim() : null,
        priceNotes: priceNotes ? String(priceNotes).trim() : null,
        metaTitle: metaTitle ? String(metaTitle).trim() : null,
        metaDescription: metaDescription ? String(metaDescription).trim() : null,
        ogImage: ogImage ? String(ogImage).trim() : null,
        highlights: JSON.stringify(cleanHighlights),
        includedItems: JSON.stringify(cleanIncluded),
        excludedItems: JSON.stringify(cleanExcluded),
        packingList: JSON.stringify(cleanPacking),
        faqs: JSON.stringify(cleanFaqs),
        itineraries: JSON.stringify(cleanItinerary),
        addons: JSON.stringify(cleanAddons),
        isFeatured: Boolean(isFeatured),
        isTrending: Boolean(isTrending),
        isRecent: Boolean(isRecent),
        isActive: Boolean(isActive),
        sortOrder: Number(sortOrder) || 0,
        ...(cleanSchedules.length > 0
          ? {
              schedules: {
                create: cleanSchedules,
              },
            }
          : {}),
      },
      include: {
        schedules: true,
      },
    });

    // Notify admin in database
    await prisma.notification.create({
      data: {
        type: "system",
        title: "Paket Wisata Baru Dibuat",
        description: `Paket '${newPackage.title}' (${newPackage.slug}) berhasil ditambahkan ke database.`,
        link: `/packages/${newPackage.slug}`,
        unread: true,
      },
    });

    try {
      revalidatePath("/");
      revalidatePath("/packages");
      revalidatePath(`/packages/${newPackage.id}`);
      revalidatePath(`/packages/${newPackage.slug}`);
    } catch {}

    return NextResponse.json({
      success: true,
      message: "Package successfully created.",
      package: newPackage,
    });
  } catch (error: any) {
    console.error("POST /api/trips error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create new trip package." },
      { status: 500 }
    );
  }
}
