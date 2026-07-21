import { randomUUID } from "crypto";

export function generateOrderId(): string {
  const uuid = randomUUID();
  const shortId = uuid.replace(/-/g, "").substring(0, 12).toUpperCase();
  const timestamp = Date.now().toString(36).toUpperCase();
  return `ORD-${timestamp}-${shortId}`;
}
