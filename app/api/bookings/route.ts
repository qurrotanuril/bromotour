import { NextResponse } from "next/server";
import { prisma, safeJsonParse } from "@/lib/prisma";
import { generateBookingCode } from "@/lib/utils";
import { requireAdmin } from "@/lib/auth";
import { calculateCustomTourEstimate } from "@/lib/customTour";
import { getClientIp, isRateLimited } from "@/lib/rateLimit";
import { notifyAdminNewBooking } from "@/lib/email";
import { revalidatePath } from "next/cache";

export async function GET(request: Request) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized. Please login as an administrator." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const userId = searchParams.get("userId");
    const bookingType = searchParams.get("type");

    const where: Record<string, unknown> = {};
    if (status && status !== "ALL") {
      where.status = status;
    }
    if (userId) {
      where.userId = userId;
    }
    if (bookingType && bookingType !== "ALL") {
      where.bookingType = bookingType;
    }

    const bookings = await prisma.booking.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true, phone: true },
        },
        tripPackage: {
          select: { id: true, title: true, price: true, coverImage: true },
        },
      },
    });

    return NextResponse.json({ success: true, bookings });
  } catch (error) {
    console.error("GET /api/bookings error:", error);
    return NextResponse.json({ error: "Failed to load reservation data." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (isRateLimited("bookings-post", getClientIp(request), 10, 5 * 60 * 1000)) {
      return NextResponse.json(
        { error: "Too many inquiry submissions. Please wait a few minutes or contact us directly via WhatsApp." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const {
      bookingType = "REGULAR",
      tripPackageId,
      packageName,
      customerName,
      customerEmail,
      customerPhone,
      whatsappNumber,
      departureDate,
      numParticipants = 1,
      basePrice = 0,
      addons = [],
      specialRequests = "",
      pickupLocation = "Malang / Surabaya",
      // Custom Tour Specific Fields
      destinations = [],
      durationId = "1d",
      transportId = "jeep-4wd",
      guideId = "certified-guide",
      addonIds = [],
    } = body;

    if (!customerName || !String(customerName).trim() || !whatsappNumber) {
      return NextResponse.json(
        { error: "Customer name and WhatsApp number are required." },
        { status: 400 }
      );
    }

    const cleanName = String(customerName).trim();
    const cleanEmail = customerEmail ? String(customerEmail).trim() : null;
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const sanitizedWhatsApp = String(whatsappNumber).replace(/[^0-9]/g, "");
    if (sanitizedWhatsApp.length < 8) {
      return NextResponse.json(
        { error: "Please enter a valid WhatsApp number (at least 8 digits)." },
        { status: 400 }
      );
    }

    const pax = Math.max(1, Math.min(50, Number(numParticipants) || 1));
    const validDepartureDate =
      departureDate && String(departureDate).trim()
        ? String(departureDate).trim()
        : new Date().toISOString().split("T")[0];

    // Prevent accidental double-submit duplicates within 60 seconds
    const recentCutoff = new Date(Date.now() - 60 * 1000);
    const targetPackageLabel =
      bookingType === "CUSTOM"
        ? undefined
        : packageName
        ? String(packageName).trim()
        : undefined;

    const duplicateRecent = await prisma.booking.findFirst({
      where: {
        whatsappNumber: sanitizedWhatsApp,
        departureDate: validDepartureDate,
        numParticipants: pax,
        bookingType: bookingType === "CUSTOM" ? "CUSTOM" : "REGULAR",
        ...(targetPackageLabel ? { packageName: targetPackageLabel } : {}),
        createdAt: { gte: recentCutoff },
      },
      orderBy: { createdAt: "desc" },
    });

    if (duplicateRecent) {
      return NextResponse.json({
        success: true,
        duplicatePrevented: true,
        message: "Your reservation is already recorded.",
        bookingCode: duplicateRecent.bookingCode,
        booking: duplicateRecent,
      });
    }

    const bookingCode = generateBookingCode();

    // ==========================================
    // 1. HANDLE CUSTOM TOUR PACKAGE REQUEST
    // ==========================================
    if (bookingType === "CUSTOM") {
      if (!Array.isArray(destinations) || destinations.length === 0) {
        return NextResponse.json(
          { error: "Please select at least 1 destination for your custom trip." },
          { status: 400 }
        );
      }

      // Re-verify destinations against database to ensure legitimacy
      const destIds = destinations.map((d: any) => d.id).filter(Boolean);
      const dbDestinations = await prisma.destination.findMany({
        where: { id: { in: destIds } },
        select: { id: true, name: true, slug: true },
      });

      // Construct verified destination list (using DB records or valid fallback)
      const verifiedDestinations = destinations.map((d: any) => {
        const found = dbDestinations.find((dbD) => dbD.id === d.id);
        return {
          id: d.id,
          name: found ? found.name : d.name,
          slug: found ? found.slug : d.slug,
        };
      });

      // Pure Server-Side Calculation (Do NOT trust client price)
      const breakdown = calculateCustomTourEstimate({
        destinations: verifiedDestinations,
        durationId,
        transportId,
        guideId,
        addonIds: Array.isArray(addonIds) ? addonIds : [],
        numParticipants: pax,
      });

      const customTripTitle = `Custom Trip: ${verifiedDestinations.map((d) => d.name).join(" + ")}`;

      const customSnapshot = {
        isCustom: true,
        destinations: verifiedDestinations,
        durationId,
        durationName: breakdown.durationName,
        durationDays: breakdown.durationDays,
        transportId,
        transportName: breakdown.transportName,
        guideId,
        guideName: breakdown.guideName,
        addonIds,
        addonsList: breakdown.addonsList,
        breakdown,
        calculatedAt: new Date().toISOString(),
        requiresAdminReview: true,
      };

      const booking = await prisma.booking.create({
        data: {
          bookingCode,
          bookingType: "CUSTOM",
          tripPackageId: null,
          packageName: customTripTitle,
          customerName: cleanName,
          customerEmail: cleanEmail,
          customerPhone: customerPhone || sanitizedWhatsApp,
          whatsappNumber: sanitizedWhatsApp,
          departureDate: validDepartureDate,
          numParticipants: pax,
          basePrice: breakdown.subtotal,
          addons: JSON.stringify(breakdown.addonsList),
          addonTotal: breakdown.addonsTotal,
          discountAmount: 0,
          totalPrice: breakdown.estimatedTotal,
          estimatedPrice: breakdown.estimatedTotal,
          finalPrice: null, // Admin must review and approve
          customDetails: JSON.stringify(customSnapshot),
          specialRequests: specialRequests ? String(specialRequests).trim() : null,
          pickupLocation: pickupLocation ? String(pickupLocation).trim() : "Malang / Surabaya Area",
          status: "PENDING",
          paymentStatus: "PENDING",
        },
      });

      // Notify Admin in database & via Resend email (non-blocking if email not configured)
      await prisma.notification.create({
        data: {
          type: "booking",
          title: "New Custom Trip Request",
          description: `${cleanName} requested a custom trip: ${verifiedDestinations.map((d) => d.name).join(", ")} (${pax} pax). Estimated: Rp ${breakdown.estimatedTotal.toLocaleString("id-ID")}`,
          link: "/admin/bookings",
          unread: true,
        },
      });

      await notifyAdminNewBooking({
        bookingCode,
        bookingType: "CUSTOM",
        packageName: customTripTitle,
        customerName: cleanName,
        customerEmail: cleanEmail,
        whatsappNumber: sanitizedWhatsApp,
        departureDate: validDepartureDate,
        numParticipants: pax,
        estimatedAmount: breakdown.estimatedTotal,
        pickupLocation: pickupLocation ? String(pickupLocation).trim() : null,
        specialRequests: specialRequests ? String(specialRequests).trim() : null,
      });

      try {
        revalidatePath("/admin/bookings");
      } catch {}

      return NextResponse.json({
        success: true,
        message: "Custom trip request successfully submitted! Our expedition coordinator will review and confirm your schedule.",
        bookingCode,
        booking,
        estimatedTotal: breakdown.estimatedTotal,
        breakdown,
      });
    }

    // ==========================================
    // 2. HANDLE REGULAR TOUR PACKAGE RESERVATION
    // ==========================================
    if (!packageName || !String(packageName).trim()) {
      return NextResponse.json(
        { error: "Tour package name is required for regular booking." },
        { status: 400 }
      );
    }

    const cleanPackageName = String(packageName).trim();

    // Server-side authoritative pricing lookup when package exists in DB
    const dbPackage = await prisma.tripPackage.findFirst({
      where: tripPackageId
        ? { id: String(tripPackageId), isActive: true }
        : { title: cleanPackageName, isActive: true },
      select: { id: true, title: true, basePrice: true, addons: true },
    });

    const authoritativeBasePrice = dbPackage
      ? Number(dbPackage.basePrice)
      : Math.max(0, Number(basePrice) || 0);
    const dbAddons = dbPackage ? safeJsonParse<Array<{ id?: string; name?: string; price?: number }>>(dbPackage.addons, []) : [];

    const requestedAddons = Array.isArray(addons) ? addons : [];
    const verifiedAddonList = requestedAddons.map((a: { id?: string; name?: string; price?: number }) => {
      if (dbAddons.length > 0) {
        const matched = dbAddons.find((da) => (a.id && da.id === a.id) || (a.name && da.name === a.name));
        if (matched) {
          return { id: matched.id || a.id, name: matched.name || a.name, price: Number(matched.price) || 0 };
        }
      }
      return { id: a.id, name: String(a.name || "Add-on"), price: Math.max(0, Number(a.price) || 0) };
    });

    const addonTotal = verifiedAddonList.reduce((sum, a) => sum + (Number(a.price) || 0), 0);
    const subtotal = authoritativeBasePrice * pax;
    const discountAmount = 0;
    const totalPrice = subtotal + addonTotal - discountAmount;

    const booking = await prisma.booking.create({
      data: {
        bookingCode,
        bookingType: "REGULAR",
        userId: null,
        tripPackageId: dbPackage?.id || (tripPackageId ? String(tripPackageId) : null),
        packageName: dbPackage?.title || cleanPackageName,
        customerName: cleanName,
        customerEmail: cleanEmail,
        customerPhone: customerPhone || sanitizedWhatsApp,
        whatsappNumber: sanitizedWhatsApp,
        departureDate: validDepartureDate,
        numParticipants: pax,
        basePrice: authoritativeBasePrice,
        addons: JSON.stringify(verifiedAddonList),
        addonTotal,
        discountAmount,
        totalPrice,
        estimatedPrice: totalPrice,
        finalPrice: totalPrice > 0 ? totalPrice : null,
        specialRequests: specialRequests ? String(specialRequests).trim() : null,
        pickupLocation: pickupLocation ? String(pickupLocation).trim() : "Malang / Surabaya Area",
        status: "PENDING",
        paymentStatus: "PENDING",
      },
    });

    // Notify Administrator in database & via Resend email (non-blocking if email not configured)
    await prisma.notification.create({
      data: {
        type: "booking",
        title: "New Trip Inquiry Received",
        description: `${cleanName} submitted an inquiry for '${booking.packageName}' (${pax} pax). Ref: ${bookingCode}`,
        link: "/admin/bookings",
        unread: true,
      },
    });

    await notifyAdminNewBooking({
      bookingCode,
      bookingType: "REGULAR",
      packageName: booking.packageName,
      customerName: cleanName,
      customerEmail: cleanEmail,
      whatsappNumber: sanitizedWhatsApp,
      departureDate: validDepartureDate,
      numParticipants: pax,
      estimatedAmount: totalPrice,
      pickupLocation: pickupLocation ? String(pickupLocation).trim() : null,
      specialRequests: specialRequests ? String(specialRequests).trim() : null,
    });

    try {
      revalidatePath("/admin/bookings");
    } catch {}

    return NextResponse.json({
      success: true,
      message: "Reservation successfully created!",
      bookingCode,
      booking,
    });
  } catch (error: any) {
    console.error("POST /api/bookings error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process booking." },
      { status: 500 }
    );
  }
}

