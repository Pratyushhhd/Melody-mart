import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { connectMongoose } from "@/lib/mongoose";
import { OrderModel } from "@/models/Order";
import { getProductById } from "@/lib/products-db";
import { generateOrderId } from "@/utils/generateOrderId";
import {
  buildEsewaFormParams,
  getEsewaConfig,
  logEsewaPaymentRequest,
  EsewaConfigError,
} from "@/lib/esewa";
import type { ShippingAddress } from "@/lib/types";

interface InitiateBody {
  items: { id: string; quantity: number }[];
  shippingAddress: ShippingAddress;
}

function isInitiateBody(body: unknown): body is InitiateBody {
  if (typeof body !== "object" || body === null) return false;
  const obj = body as Record<string, unknown>;

  if (!Array.isArray(obj.items) || obj.items.length === 0) return false;
  for (const item of obj.items) {
    if (typeof item !== "object" || item === null) return false;
    const i = item as Record<string, unknown>;
    if (
      typeof i.id !== "string" ||
      i.id.trim() === "" ||
      typeof i.quantity !== "number" ||
      !Number.isInteger(i.quantity) ||
      i.quantity < 1 ||
      i.quantity > 10000
    )
      return false;
  }

  const addr = obj.shippingAddress;
  if (typeof addr !== "object" || addr === null) return false;
  const a = addr as Record<string, unknown>;
  return (
    typeof a.fullName === "string" &&
    typeof a.phone === "string" &&
    typeof a.address === "string" &&
    typeof a.city === "string" &&
    typeof a.province === "string"
  );
}

function resolveBaseUrl(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  const url = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? url.host;
  const proto =
    request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  return `${proto}://${host}`;
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "You must be signed in to pay with eSewa." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid payment request." },
      { status: 400 }
    );
  }
  if (!isInitiateBody(body)) {
    return NextResponse.json(
      { error: "Invalid payment data. Please check your cart and try again." },
      { status: 400 }
    );
  }

  let config: ReturnType<typeof getEsewaConfig>;
  try {
    config = getEsewaConfig();
  } catch (error) {
    if (error instanceof EsewaConfigError) {
      console.error("[ESEWA] Config error:", error.message);
      return NextResponse.json(
        { error: "Online payment is temporarily unavailable. Please use Cash on Delivery." },
        { status: 503 }
      );
    }
    throw error;
  }

  await connectMongoose();

  // Server-side cart validation + amount calculation (client values are never trusted).
  let subtotal = 0;
  const orderItems: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
  }[] = [];

  for (const item of body.items) {
    const product = await getProductById(item.id);
    if (!product) {
      return NextResponse.json(
        { error: `Product not found. Please refresh your cart.` },
        { status: 400 }
      );
    }
    if ((product.stock ?? 0) < item.quantity) {
      return NextResponse.json(
        {
          error: `Insufficient stock for "${product.name}". Available: ${product.stock ?? 0}.`,
        },
        { status: 400 }
      );
    }
    subtotal += product.price * item.quantity;
    orderItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      image: product.image,
    });
  }

  const deliveryFee = subtotal >= 100000 ? 0 : 500;
  const total = subtotal + deliveryFee;

  // A transaction UUID must be unique per attempt; each attempt gets its own order.
  // Cancel any earlier still-pending eSewa attempts by this user to avoid duplicates.
  await OrderModel.updateMany(
    { userId: user.id, paymentMethod: "esewa", paymentStatus: "pending" },
    {
      $set: {
        paymentStatus: "cancelled",
        failureReason: "Superseded by a newer payment attempt",
      },
    }
  );

  const orderId = generateOrderId();
  const transactionUuid = orderId; // alphanumeric + hyphen only, as eSewa requires

  const base = resolveBaseUrl(request);
  const successUrl = `${base}/payment/esewa/success`;
  const failureUrl = `${base}/payment/esewa/failure`;

  const params = buildEsewaFormParams({
    amount: subtotal,
    deliveryCharge: deliveryFee,
    taxAmount: 0,
    transactionUuid,
    successUrl,
    failureUrl,
  });

  const order = new OrderModel({
    orderId,
    userId: user.id,
    customerName: body.shippingAddress.fullName,
    customerEmail: user.email,
    phone: body.shippingAddress.phone,
    items: orderItems,
    shippingAddress: { ...body.shippingAddress, note: body.shippingAddress.note ?? "" },
    subtotal,
    deliveryFee,
    total,
    status: "pending",
    paymentMethod: "esewa",
    paymentStatus: "pending",
    transactionUuid,
    productCode: config.productCode,
  });

  let saved: Awaited<ReturnType<typeof order.save>>;
  try {
    saved = await order.save();
  } catch (error) {
    console.error(
      "[ESEWA] Failed to create pending order:",
      error instanceof Error ? error.message : error
    );
    return NextResponse.json(
      { error: "Could not start the payment. Please try again." },
      { status: 500 }
    );
  }

  // Guard against a stale cached Mongoose model silently stripping new fields.
  if (!saved.transactionUuid || !saved.paymentMethod) {
    console.error(
      "[ESEWA] Order saved without payment fields — the server is running a stale Order schema. Restart the dev server."
    );
    return NextResponse.json(
      {
        error:
          "Payment system needs a server restart. Please restart the app and try again.",
      },
      { status: 500 }
    );
  }

  console.log(`[ESEWA] Payment request created (order ${orderId})`);
  logEsewaPaymentRequest({
    formAction: config.paymentUrl,
    params,
    successUrl,
    failureUrl,
  });
  console.log("[ESEWA] Redirecting to eSewa");

  return NextResponse.json(
    {
      orderId,
      total,
      formAction: config.paymentUrl,
      params,
    },
    { status: 201 }
  );
}
