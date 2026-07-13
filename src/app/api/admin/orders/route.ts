import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getAllOrders } from "@/lib/orders-db";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const orders = await getAllOrders();
  return NextResponse.json({ orders });
}
