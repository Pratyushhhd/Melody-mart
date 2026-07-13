import { randomUUID } from "crypto";
import fs from "fs/promises";
import path from "path";
import type { Order, OrderStatus, ShippingAddress } from "./types";

const ORDERS_FILE = path.join(process.cwd(), "data", "orders.json");

async function readOrders(): Promise<Order[]> {
  try {
    const data = await fs.readFile(ORDERS_FILE, "utf-8");
    return JSON.parse(data) as Order[];
  } catch {
    await fs.mkdir(path.dirname(ORDERS_FILE), { recursive: true });
    await fs.writeFile(ORDERS_FILE, "[]");
    return [];
  }
}

async function writeOrders(orders: Order[]): Promise<void> {
  await fs.mkdir(path.dirname(ORDERS_FILE), { recursive: true });
  await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2));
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
  const orders = await readOrders();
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

  orders.push(order);
  await writeOrders(orders);
  return order;
}

export async function getOrdersByUser(userId: string): Promise<Order[]> {
  const orders = await readOrders();
  return orders
    .filter((order) => order.userId === userId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function getOrderById(id: string): Promise<Order | undefined> {
  const orders = await readOrders();
  return orders.find((order) => order.id === id);
}

export async function getAllOrders(): Promise<Order[]> {
  const orders = await readOrders();
  return orders.sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<Order | null> {
  const orders = await readOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index === -1) return null;

  orders[index] = {
    ...orders[index],
    status,
    updatedAt: new Date().toISOString(),
  };

  await writeOrders(orders);
  return orders[index];
}

export async function getOrderCount(): Promise<number> {
  const orders = await readOrders();
  return orders.length;
}

export async function getOrderCountByStatus(
  status: OrderStatus
): Promise<number> {
  const orders = await readOrders();
  return orders.filter((order) => order.status === status).length;
}
