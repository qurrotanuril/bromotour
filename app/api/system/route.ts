import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireSuperAdmin } from "@/lib/auth";
import { getAdminWhatsAppNumber } from "@/lib/whatsapp";
import { getResendEmailConfig } from "@/lib/email";

export async function GET(request: NextRequest) {
  try {
    const staff = await requireAdmin(request);
    if (!staff) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    const superAdmin = await requireSuperAdmin(request);
    if (!superAdmin) {
      return NextResponse.json(
        { success: false, error: "Forbidden. Super Admin permission is required." },
        { status: 403 }
      );
    }

    const [
      superAdminCount,
      adminCount,
      activeStaffCount,
      totalBookings,
      totalPackages,
      totalDestinations,
      recentSecurityEvents,
    ] = await Promise.all([
      prisma.user.count({ where: { role: "SUPER_ADMIN" } }),
      prisma.user.count({ where: { role: "ADMIN" } }),
      prisma.user.count({ where: { role: { in: ["ADMIN", "SUPER_ADMIN"] }, isActive: true } }),
      prisma.booking.count(),
      prisma.tripPackage.count(),
      prisma.destination.count(),
      prisma.notification.findMany({
        where: { type: { in: ["user", "system"] } },
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
    ]);

    const whatsappNumber = getAdminWhatsAppNumber();
    const maskedWhatsApp =
      whatsappNumber.length > 6
        ? `${whatsappNumber.slice(0, 4)}****${whatsappNumber.slice(-4)}`
        : "Configured";

    return NextResponse.json({
      success: true,
      system: {
        environment: process.env.NODE_ENV || "development",
        appUrl: process.env.NEXT_PUBLIC_APP_URL || "Not configured",
        whatsappConfigured: Boolean(whatsappNumber),
        whatsappMasked: maskedWhatsApp,
        integrations: {
          databaseUrlConfigured: Boolean(process.env.DATABASE_URL),
          directUrlConfigured: Boolean(process.env.DIRECT_URL),
          jwtSecretConfigured: Boolean(process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16),
          resendEmailConfigured: getResendEmailConfig().configured,
          resendApiKeyConfigured: getResendEmailConfig().hasApiKey,
          emailFromConfigured: getResendEmailConfig().hasFrom,
          adminNotificationEmailConfigured: getResendEmailConfig().hasAdminEmail,
          geminiApiConfigured: Boolean(process.env.GEMINI_API_KEY),
          supabaseUrlConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
          supabaseServiceRoleConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
        },
        counts: {
          superAdmins: superAdminCount,
          admins: adminCount,
          activeStaff: activeStaffCount,
          bookings: totalBookings,
          packages: totalPackages,
          destinations: totalDestinations,
        },
        securityEvents: recentSecurityEvents,
      },
    });
  } catch (error) {
    console.error("GET /api/system error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load system diagnostics." },
      { status: 500 }
    );
  }
}
