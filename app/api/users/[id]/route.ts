import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireSuperAdmin, isStaffRole } from "@/lib/auth";
import * as bcrypt from "bcryptjs";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
        { success: false, error: "Forbidden. Only Super Admin can update staff accounts." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const existing = await prisma.user.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Staff account not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const dataToUpdate: Record<string, unknown> = {};

    if (body.name !== undefined) dataToUpdate.name = String(body.name).trim();
    if (body.phone !== undefined) dataToUpdate.phone = String(body.phone).trim();

    if (body.isActive !== undefined) {
      const nextActive = Boolean(body.isActive);
      if (superAdmin.id === id && !nextActive) {
        return NextResponse.json(
          { success: false, error: "You cannot deactivate your own Super Admin account." },
          { status: 400 }
        );
      }
      if (existing.role === "SUPER_ADMIN" && !nextActive) {
        const activeSuperAdmins = await prisma.user.count({
          where: { role: "SUPER_ADMIN", isActive: true },
        });
        if (activeSuperAdmins <= 1) {
          return NextResponse.json(
            { success: false, error: "Cannot deactivate the last active Super Admin." },
            { status: 400 }
          );
        }
      }
      dataToUpdate.isActive = nextActive;
    }

    if (body.role !== undefined) {
      if (!isStaffRole(body.role)) {
        return NextResponse.json(
          { success: false, error: "Invalid staff role. Must be ADMIN or SUPER_ADMIN." },
          { status: 400 }
        );
      }
      if (superAdmin.id === id && body.role !== "SUPER_ADMIN") {
        return NextResponse.json(
          { success: false, error: "You cannot demote your own Super Admin role." },
          { status: 400 }
        );
      }
      if (existing.role === "SUPER_ADMIN" && body.role !== "SUPER_ADMIN") {
        const activeSuperAdmins = await prisma.user.count({
          where: { role: "SUPER_ADMIN", isActive: true },
        });
        if (activeSuperAdmins <= 1) {
          return NextResponse.json(
            { success: false, error: "Cannot demote the last active Super Admin." },
            { status: 400 }
          );
        }
      }
      dataToUpdate.role = body.role;
    }

    if (body.password) {
      if (String(body.password).length < 8) {
        return NextResponse.json(
          { success: false, error: "Password must be at least 8 characters." },
          { status: 400 }
        );
      }
      dataToUpdate.passwordHash = await bcrypt.hash(String(body.password), 10);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: dataToUpdate,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    await prisma.notification.create({
      data: {
        type: "user",
        title: "Staff Account Updated",
        description: `${superAdmin.name} updated account ${updated.email} (role: ${updated.role}, active: ${updated.isActive}).`,
        link: "/admin/users",
        unread: true,
      },
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      message: "Staff account updated successfully.",
      user: updated,
    });
  } catch (error) {
    console.error("PUT /api/users/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update staff account." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
        { success: false, error: "Forbidden. Only Super Admin can delete staff accounts." },
        { status: 403 }
      );
    }

    const { id } = await params;

    if (superAdmin.id === id) {
      return NextResponse.json(
        { success: false, error: "You cannot delete your own account while signed in." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Staff account not found." },
        { status: 404 }
      );
    }

    if (existing.role === "SUPER_ADMIN") {
      const totalSuperAdmins = await prisma.user.count({ where: { role: "SUPER_ADMIN" } });
      if (totalSuperAdmins <= 1) {
        return NextResponse.json(
          { success: false, error: "Cannot delete the last Super Admin account." },
          { status: 400 }
        );
      }
    }

    await prisma.user.delete({ where: { id } });

    await prisma.notification.create({
      data: {
        type: "user",
        title: "Staff Account Deleted",
        description: `${superAdmin.name} deleted staff account ${existing.email}.`,
        link: "/admin/users",
        unread: true,
      },
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      message: "Staff account deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE /api/users/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete staff account." },
      { status: 500 }
    );
  }
}
