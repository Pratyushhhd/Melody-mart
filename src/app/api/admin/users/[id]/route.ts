import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import {
  countAdmins,
  deleteUser,
  findUserById,
  toPublicUser,
  updateUserRole,
} from "@/lib/users-db";
import type { UserRole } from "@/lib/types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  try {
    const user = await findUserById(id);
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };
    return NextResponse.json({ user: safeUser });
  } catch {
    return NextResponse.json(
      { error: "Could not load user." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  try {
    const body = (await request.json()) as { role?: UserRole };
    if (body.role !== "admin" && body.role !== "user") {
      return NextResponse.json(
        { error: "Role must be admin or user." },
        { status: 400 }
      );
    }

    const user = await updateUserRole(id, body.role);
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    return NextResponse.json({ user: toPublicUser(user) });
  } catch (err) {
    if (err instanceof Error && err.message === "LAST_ADMIN") {
      return NextResponse.json(
        { error: "Cannot remove the last admin account." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Could not update user role." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  try {
    if (user.id === id) {
      return NextResponse.json(
        { error: "You cannot delete your own account." },
        { status: 400 }
      );
    }

    const target = await findUserById(id);
    if (!target) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (target.role === "admin") {
      const adminCount = await countAdmins();
      if (adminCount <= 1) {
        return NextResponse.json(
          { error: "Cannot delete the last admin account." },
          { status: 400 }
        );
      }
    }

    const deleted = await deleteUser(id);
    if (!deleted) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Could not delete user." },
      { status: 500 }
    );
  }
}
