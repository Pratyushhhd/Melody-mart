import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { connectMongoose } from "@/lib/mongoose";
import { OrderModel } from "@/models/Order";
import type { Order, ShippingAddress, OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

function serializeOrder(doc: Record<string, unknown>): Order {
  const orderId = (doc.orderId ?? doc.id) as string;
  return {
    id: orderId,
    orderId,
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

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  try {
    await connectMongoose();
    const docs = await OrderModel.find({ userId: id })
      .sort({ createdAt: -1 })
      .lean();

    const orders = docs.map((doc) =>
      serializeOrder(doc as unknown as Record<string, unknown>)
    );
    return NextResponse.json({ orders });
  } catch {
    return NextResponse.json(
      { error: "Could not load orders." },
      { status: 500 }
    );
  }
}
