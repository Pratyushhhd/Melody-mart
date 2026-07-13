import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { createOrder, getOrdersByUser } from "@/lib/orders-db";
import { getProductById } from "@/lib/products-db";
import type { OrderItem, ShippingAddress } from "@/lib/types";

interface CheckoutBody {
  items: { id: string; quantity: number }[];
  shippingAddress: ShippingAddress;
}

function isCheckoutBody(body: unknown): body is CheckoutBody {
  if (typeof body !== "object" || body === null) return false;
  const obj = body as Record<string, unknown>;

  if (!Array.isArray(obj.items) || obj.items.length === 0) return false;

  for (const item of obj.items) {
    if (typeof item !== "object" || item === null) return false;
    const i = item as Record<string, unknown>;
    if (typeof i.id !== "string" || typeof i.quantity !== "number") return false;
    if (i.quantity < 1) return false;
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

  const orders = await getOrdersByUser(user.id);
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

  for (const cartItem of body.items) {
    const product = await getProductById(cartItem.id);
    if (!product) {
      return NextResponse.json(
        {
          error: `Product not found: ${cartItem.id}. Please refresh your cart.`,
        },
        { status: 400 }
      );
    }

    const orderItem: OrderItem = {
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: cartItem.quantity,
      image: product.image,
    };

    orderItems.push(orderItem);
    subtotal += product.price * cartItem.quantity;
  }

  const deliveryFee = subtotal >= 100000 ? 0 : 500;

  const order = await createOrder({
    userId: user.id,
    customerName: user.name,
    customerEmail: user.email,
    items: orderItems,
    shippingAddress: body.shippingAddress,
    subtotal,
    deliveryFee,
  });

  return NextResponse.json({ order }, { status: 201 });
}
