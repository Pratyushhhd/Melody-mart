import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { connectMongoose } from "@/lib/mongoose";
import { OrderModel } from "@/models/Order";
import { getProductById, decrementStock, restoreStock } from "@/lib/products-db";
import { generateOrderId } from "@/utils/generateOrderId";
import { sendOrderConfirmationEmail } from "@/lib/email";
import type { OrderItem, Order, OrderStatus, ShippingAddress } from "@/lib/types";

interface CheckoutBody {
  items: { id: string; quantity: number }[];
  shippingAddress: ShippingAddress;
}

const MAX_QUANTITY_PER_ITEM = 10000;

function isCheckoutBody(body: unknown): body is CheckoutBody {
  if (typeof body !== "object" || body === null) return false;
  const obj = body as Record<string, unknown>;

  if (!Array.isArray(obj.items) || obj.items.length === 0) return false;

  for (const item of obj.items) {
    if (typeof item !== "object" || item === null) return false;
    const i = item as Record<string, unknown>;
    if (typeof i.id !== "string" || i.id.trim() === "") return false;
    if (
      typeof i.quantity !== "number" ||
      !Number.isInteger(i.quantity) ||
      i.quantity < 1 ||
      i.quantity > MAX_QUANTITY_PER_ITEM
    )
      return false;
  }

  const addr = obj.shippingAddress;
  if (typeof addr !== "object" || addr === null) return false;
  const a = addr as Record<string, unknown>;
  if (
    typeof a.fullName !== "string" ||
    typeof a.phone !== "string" ||
    typeof a.address !== "string" ||
    typeof a.city !== "string" ||
    typeof a.province !== "string"
  )
    return false;

  return true;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "You must be signed in to view orders." },
      { status: 401 }
    );
  }

  await connectMongoose();
  const docs = await OrderModel.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .lean();

  const orders: Order[] = docs.map((doc) => {
    const raw = doc as unknown as Record<string, unknown>;
    const orderId = (raw.orderId ?? raw.id) as string;
    return {
      id: orderId,
      orderId,
      userId: doc.userId,
      customerName: doc.customerName,
      customerEmail: doc.customerEmail,
      items: doc.items as Order["items"],
      shippingAddress: doc.shippingAddress as ShippingAddress,
      subtotal: doc.subtotal,
      deliveryFee: doc.deliveryFee,
      total: doc.total,
      status: doc.status as OrderStatus,
      paymentMethod: (doc.paymentMethod ?? "cod") as Order["paymentMethod"],
      paymentStatus:
        (doc.paymentStatus ??
          (doc.paymentMethod === "esewa" ? "pending" : "paid")) as Order["paymentStatus"],
      transactionUuid: doc.transactionUuid,
      referenceId: doc.referenceId,
      verifiedAt:
        doc.verifiedAt instanceof Date
          ? doc.verifiedAt.toISOString()
          : undefined,
      failureReason: doc.failureReason,
      createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt),
      updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : String(doc.updatedAt),
    };
  });

  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "You must be signed in to place an order." },
      { status: 401 }
    );
  }

  const body = await request.json();
  if (!isCheckoutBody(body)) {
    return NextResponse.json(
      { error: "Invalid order data. Please check your cart and try again." },
      { status: 400 }
    );
  }

  const orderItems: OrderItem[] = [];
  let subtotal = 0;
  const stockDecremented: { id: string; quantity: number }[] = [];

  const requestedItems = new Map<string, number>();
  for (const cartItem of body.items) {
    requestedItems.set(
      cartItem.id,
      (requestedItems.get(cartItem.id) ?? 0) + cartItem.quantity
    );
  }

  for (const [productId, quantity] of requestedItems) {
    const product = await getProductById(productId);
    if (!product) {
      return NextResponse.json(
        {
          error: `Product not found: ${productId}. Please refresh your cart.`,
        },
        { status: 400 }
      );
    }

    if ((product.stock ?? 0) < quantity) {
      return NextResponse.json(
        {
          error: `Insufficient stock for "${product.name}". Available: ${product.stock ?? 0}, requested: ${quantity}.`,
        },
        { status: 400 }
      );
    }

    const orderItem: OrderItem = {
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity,
      image: product.image,
    };

    orderItems.push(orderItem);
    subtotal += product.price * quantity;
  }

  for (const [productId, quantity] of requestedItems) {
    const success = await decrementStock(productId, quantity);
    if (!success) {
      for (const prev of stockDecremented) {
        await restoreStock(prev.id, prev.quantity);
      }
      return NextResponse.json(
        { error: "Stock is no longer available. Please refresh and try again." },
        { status: 400 }
      );
    }
    stockDecremented.push({ id: productId, quantity });
  }

  const deliveryFee = subtotal >= 100000 ? 0 : 500;

  const orderId = generateOrderId();

  await connectMongoose();

  const order = new OrderModel({
    orderId,
    userId: user.id,
    customerName: user.name,
    customerEmail: user.email,
    phone: body.shippingAddress.phone,
    items: orderItems,
    shippingAddress: {
      fullName: body.shippingAddress.fullName,
      phone: body.shippingAddress.phone,
      address: body.shippingAddress.address,
      city: body.shippingAddress.city,
      province: body.shippingAddress.province,
      note: body.shippingAddress.note ?? "",
    },
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    status: "pending",
  });

    try {
      const savedOrder = await order.save();

      if (!savedOrder) {
        for (const prev of stockDecremented) {
          await restoreStock(prev.id, prev.quantity);
        }
        return NextResponse.json(
          { error: "Failed to save order. Please try again." },
          { status: 500 }
        );
      }

      try {
        await sendOrderConfirmationEmail(savedOrder);
        console.log("Confirmation email sent to:", savedOrder.customerEmail);
      } catch (emailErr) {
        console.error("Order saved but email sending failed for order:", savedOrder.orderId, emailErr);
      }

      const serializedOrder: Order = {
        id: savedOrder.orderId,
        orderId: savedOrder.orderId,
        userId: savedOrder.userId,
        customerName: savedOrder.customerName,
        customerEmail: savedOrder.customerEmail,
        items: savedOrder.items,
        shippingAddress: savedOrder.shippingAddress as ShippingAddress,
        subtotal: savedOrder.subtotal,
        deliveryFee: savedOrder.deliveryFee,
        total: savedOrder.total,
        status: savedOrder.status as Order["status"],
        createdAt: savedOrder.createdAt.toISOString(),
        updatedAt: savedOrder.updatedAt.toISOString(),
      };

      return NextResponse.json({ order: serializedOrder }, { status: 201 });
  } catch (err) {
    console.error("Failed to save order:", err);
    for (const prev of stockDecremented) {
      await restoreStock(prev.id, prev.quantity);
    }
    return NextResponse.json(
      { error: "Failed to save order. Please try again." },
      { status: 500 }
    );
  }
}
