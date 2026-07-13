import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { updateOrderStatus } from "@/lib/orders-db";
import type { OrderStatus } from "@/lib/types";

const VALID_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const body = await request.json();

  if (typeof body.status !== "string") {
    return NextResponse.json(
      { error: "Status is required." },
      { status: 400 }
    );
  }

  if (!VALID_STATUSES.includes(body.status as OrderStatus)) {
    return NextResponse.json(
      {
        error: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}`,
      },
      { status: 400 }
    );
  }

  const order = await updateOrderStatus(id, body.status as OrderStatus);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json({ order });
}
