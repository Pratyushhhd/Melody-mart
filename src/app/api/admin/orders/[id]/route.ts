import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { connectMongoose } from "@/lib/mongoose";
import { OrderModel } from "@/models/Order";
import type { Order, ShippingAddress, OrderStatus } from "@/lib/types";

const VALID_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

function serializeOrder(doc: Record<string, unknown>): Order {
  return {
    id: doc.orderId as string,
    orderId: doc.orderId as string,
    userId: doc.userId as string,
    customerName: doc.customerName as string,
    customerEmail: doc.customerEmail as string,
    items: doc.items as Order["items"],
    shippingAddress: doc.shippingAddress as ShippingAddress,
    subtotal: doc.subtotal as number,
    deliveryFee: doc.deliveryFee as number,
    total: doc.total as number,
    status: doc.status as OrderStatus,
    createdAt:
      doc.createdAt instanceof Date
        ? doc.createdAt.toISOString()
        : String(doc.createdAt),
    updatedAt:
      doc.updatedAt instanceof Date
        ? doc.updatedAt.toISOString()
        : String(doc.updatedAt),
  };
}

export const dynamic = "force-dynamic";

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

  await connectMongoose();

  const doc = await OrderModel.findOneAndUpdate(
    { orderId: id },
    { $set: { status: body.status } },
    { new: true }
  ).lean();

  if (!doc) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const order = serializeOrder(doc as unknown as Record<string, unknown>);
  return NextResponse.json({ order });
}
