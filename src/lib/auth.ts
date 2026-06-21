import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === "production" && !secret) {
    throw new Error("AUTH_SECRET must be set in production");
  }
  return secret ?? "pmusic-dev-secret-change-in-production";
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;

  let hashBuffer: Buffer;
  try {
    hashBuffer = Buffer.from(hash, "hex");
  } catch {
    return false;
  }

  const derived = scryptSync(password, salt, 64);
  if (hashBuffer.length !== derived.length) return false;

  return timingSafeEqual(hashBuffer, derived);
}

export function createSessionToken(userId: string): string {
  const payload = `${userId}.${Date.now()}`;
  const signature = createHmac("sha256", getSecret()).update(payload).digest("hex");
  return Buffer.from(`${payload}.${signature}`).toString("base64url");
}

export function verifySessionToken(token: string): string | null {
  try {
    const decoded = Buffer.from(token, "base64url").toString();
    const lastDot = decoded.lastIndexOf(".");
    if (lastDot === -1) return null;

    const payload = decoded.slice(0, lastDot);
    const signature = decoded.slice(lastDot + 1);
    const expected = createHmac("sha256", getSecret())
      .update(payload)
      .digest("hex");

    const sigBuffer = Buffer.from(signature, "hex");
    const expectedBuffer = Buffer.from(expected, "hex");
    if (sigBuffer.length !== expectedBuffer.length) return null;
    if (!timingSafeEqual(sigBuffer, expectedBuffer)) return null;

    return payload.split(".")[0] ?? null;
  } catch {
    return null;
  }
}

export const SESSION_COOKIE = "pmusic-session";
