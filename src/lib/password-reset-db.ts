import { randomBytes, randomInt } from "crypto";
import { getCollection } from "./mongodb";

interface PasswordResetDocument {
  email: string;
  code: string;
  token: string;
  expiresAt: Date;
  used: boolean;
  createdAt: string;
}

const COLLECTION = "password_resets";
const CODE_EXPIRY_MINUTES = 10;

function generateCode(): string {
  return String(randomInt(100000, 999999));
}

function generateToken(): string {
  return randomBytes(32).toString("hex");
}

export async function createPasswordReset(
  email: string
): Promise<{ code: string; token: string }> {
  const col = await getCollection<PasswordResetDocument>(COLLECTION);

  // Invalidate any existing unused codes for this email
  await col.updateMany(
    { email: email.toLowerCase(), used: false },
    { $set: { used: true } }
  );

  const code = generateCode();
  const token = generateToken();
  const expiresAt = new Date(Date.now() + CODE_EXPIRY_MINUTES * 60 * 1000);

  await col.insertOne({
    email: email.toLowerCase(),
    code,
    token,
    expiresAt,
    used: false,
    createdAt: new Date().toISOString(),
  });

  return { code, token };
}

export async function verifyResetCode(
  email: string,
  code: string
): Promise<{ valid: boolean; token?: string }> {
  const col = await getCollection<PasswordResetDocument>(COLLECTION);

  const doc = await col.findOne({
    email: email.toLowerCase(),
    code,
    used: false,
    expiresAt: { $gt: new Date() },
  });

  if (!doc) {
    return { valid: false };
  }

  return { valid: true, token: doc.token };
}

export async function consumeResetToken(
  token: string
): Promise<{ valid: boolean; email?: string }> {
  const col = await getCollection<PasswordResetDocument>(COLLECTION);

  const doc = await col.findOne({
    token,
    used: false,
    expiresAt: { $gt: new Date() },
  });

  if (!doc) {
    return { valid: false };
  }

  // Mark as used
  await col.updateOne({ _id: doc._id }, { $set: { used: true } });

  return { valid: true, email: doc.email };
}
