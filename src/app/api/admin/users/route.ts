import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getAllUsers } from "@/lib/users-db";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const users = await getAllUsers();
  return NextResponse.json({ users });
}
