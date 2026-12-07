import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, getAdminSession } from "@/lib/auth";

function maskPhone(phone?: string | null): string {
  if (!phone) return "";
  const clean = phone.trim();
  if (clean.length <= 6) return "****";
  return `${clean.slice(0, 4)}****${clean.slice(-3)}`;
}

function maskEmail(email?: string | null): string | null {
  if (!email) return null;
  const [user, domain] = email.split("@");
  if (!domain) return "***";
  const prefix = user.length <= 2 ? user[0] || "*" : user.slice(0, 2);
  return `${prefix}***@${domain}`;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const normalized = id.trim().toUpperCase();

    const booking = await prisma.booking.findFirst({
      where: {
        OR: [
          { id: id.trim() },
          { bookingCode: id.trim() },
          { bookingCode: normalized },
        ],
      },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        tripPackage: {
          select: { id: true, title: true, slug: true, duration: true, price: true, coverImage: true },
        },
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const admin = await getAdminSession(request);
    if (admin) {
      return NextResponse.json({ success: true, booking });
    }

    // Mask sensitive customer PII for public booking code lookup
    const publicBooking = {
      id: booking.id,
      bookingCode: booking.bookingCode,
      bookingType: booking.bookingType,
      packageName: booking.packageName,
      departureDate: booking.departureDate,
      numParticipants: booking.numParticipants,
      customerName: booking.customerName,
      customerEmail: maskEmail(booking.customerEmail),
      whatsappNumber: maskPhone(booking.whatsappNumber),
      pickupLocation: booking.pickupLocation,
      customDetails: booking.customDetails,
      estimatedPrice: booking.estimatedPrice,
      finalPrice: booking.finalPrice,
      totalPrice: booking.totalPrice,
      status: booking.status,
      paymentStatus: booking.paymentStatus,
      adminNotes: booking.adminNotes,
      tripPackage: booking.tripPackage,
      createdAt: booking.createdAt,
    };

    return NextResponse.json({ success: true, booking: publicBooking });
  } catch (error) {
    console.error("GET /api/bookings/[id] error:", error);
    return NextResponse.json({ error: "Failed to load reservation details." }, { status: 500 });
  }
}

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
    const existing = await prisma.booking.findFirst({
      where: { OR: [{ id }, { bookingCode: id }] },
    });

    if (!existing) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const body = await request.json();

    const dataToUpdate: any = {};
    if (body.status !== undefined) {
      dataToUpdate.status = body.status;
      if (body.status === "CONFIRMED") dataToUpdate.confirmedAt = new Date();
      if (body.status === "CANCELLED") dataToUpdate.cancelledAt = new Date();
    }
    if (body.finalPrice !== undefined && body.finalPrice !== null) {
      dataToUpdate.finalPrice = Number(body.finalPrice);
      dataToUpdate.totalPrice = Number(body.finalPrice);
    }
    if (body.adminNotes !== undefined) dataToUpdate.adminNotes = body.adminNotes;
    if (body.paymentStatus !== undefined) dataToUpdate.paymentStatus = body.paymentStatus;
    if (body.specialRequests !== undefined) dataToUpdate.specialRequests = body.specialRequests;
    if (body.pickupLocation !== undefined) dataToUpdate.pickupLocation = body.pickupLocation;

    const updated = await prisma.booking.update({
      where: { id: existing.id },
      data: dataToUpdate,
    });

    try {
      const { revalidatePath } = await import("next/cache");
      revalidatePath("/admin/bookings");
    } catch {}

    return NextResponse.json({
      success: true,
      message: "Reservation status updated successfully.",
      booking: updated,
    });
  } catch (error: any) {
    console.error("PUT /api/bookings/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update reservation." },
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
    const existing = await prisma.booking.findFirst({
      where: { OR: [{ id }, { bookingCode: id }] },
    });

    if (!existing) {
      return NextResponse.json({ error: "Booking not found or already deleted." }, { status: 404 });
    }

    await prisma.booking.delete({ where: { id: existing.id } });
    return NextResponse.json({ success: true, message: "Reservation successfully deleted." });
  } catch (error: any) {
    console.error("DELETE /api/bookings/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete reservation." },
      { status: 500 }
    );
  }
}
