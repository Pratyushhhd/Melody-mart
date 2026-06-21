import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { toPublicUser, updateUserRole } from "@/lib/users-db";
import type { UserRole } from "@/lib/types";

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
