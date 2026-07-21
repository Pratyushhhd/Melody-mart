import { randomUUID } from "crypto";
import { getCollection } from "./mongodb";
import type { Order, OrderStatus, ShippingAddress } from "./types";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface OrderDocument extends Order {}

const COLLECTION = "orders";

function toOrder(doc: OrderDocument): Order {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _id, ...rest } = doc as OrderDocument & { _id?: unknown };
  return rest;
}

export async function createOrder(input: {
  userId: string;
  customerName: string;
  customerEmail: string;
  items: Order["items"];
  shippingAddress: ShippingAddress;
  subtotal: number;
  deliveryFee: number;
}): Promise<Order> {
  const col = await getCollection<OrderDocument>(COLLECTION);
  const now = new Date().toISOString();

  const order: Order = {
    id: randomUUID(),
    userId: input.userId,
    customerName: input.customerName,
    customerEmail: input.customerEmail,
    items: input.items,
    shippingAddress: input.shippingAddress,
    subtotal: input.subtotal,
    deliveryFee: input.deliveryFee,
    total: input.subtotal + input.deliveryFee,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };

  await col.insertOne(order as OrderDocument);
  return order;
}

export async function getOrdersByUser(userId: string): Promise<Order[]> {
  const col = await getCollection<OrderDocument>(COLLECTION);
  const docs = await col
    .find({ userId })
    .sort({ createdAt: -1 })
    .toArray();
  return docs.map(toOrder);
}

export async function getOrderById(id: string): Promise<Order | undefined> {
  const col = await getCollection<OrderDocument>(COLLECTION);
  const doc = await col.findOne({ id });
  return doc ? toOrder(doc) : undefined;
}

export async function getAllOrders(): Promise<Order[]> {
  const col = await getCollection<OrderDocument>(COLLECTION);
  const docs = await col.find().sort({ createdAt: -1 }).toArray();
  return docs.map(toOrder);
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<Order | null> {
  const col = await getCollection<OrderDocument>(COLLECTION);
  const doc = await col.findOne({ id });
  if (!doc) return null;

  await col.updateOne(
    { id },
    { $set: { status, updatedAt: new Date().toISOString() } }
  );

  const updated = await col.findOne({ id });
  return updated ? toOrder(updated) : null;
}

export async function getOrderCount(): Promise<number> {
  const col = await getCollection<OrderDocument>(COLLECTION);
  return col.countDocuments();
}

export async function getOrderCountByStatus(
  status: OrderStatus
): Promise<number> {
  const col = await getCollection<OrderDocument>(COLLECTION);
  return col.countDocuments({ status });
}
