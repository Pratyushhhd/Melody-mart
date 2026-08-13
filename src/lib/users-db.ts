import { randomUUID } from "crypto";
import { getCollection } from "./mongodb";
import { hashPassword, verifyPassword } from "./auth";
import type { PublicUser, UserRole } from "./types";

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface UserDocument extends StoredUser {}

const COLLECTION = "users";

const DEFAULT_ADMIN = {
  name: process.env.ADMIN_NAME ?? "Admin",
  email: (process.env.ADMIN_EMAIL ?? "admin@pmusic.com").toLowerCase(),
  password: process.env.ADMIN_PASSWORD ?? "admin123",
};

function toStoredUser(doc: UserDocument): StoredUser {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _id, ...rest } = doc as UserDocument & { _id?: unknown };
  return rest;
}

async function ensureDefaultAdmin(): Promise<void> {
  const col = await getCollection<UserDocument>(COLLECTION);
  const existing = await col.findOne({ email: DEFAULT_ADMIN.email });

  if (existing) {
    const synced: Partial<StoredUser> = { role: "admin" };
    if (!verifyPassword(DEFAULT_ADMIN.password, existing.passwordHash)) {
      synced.passwordHash = hashPassword(DEFAULT_ADMIN.password);
    }
    await col.updateOne({ email: DEFAULT_ADMIN.email }, { $set: synced });
    return;
  }

  const admin: StoredUser = {
    id: randomUUID(),
    name: DEFAULT_ADMIN.name,
    email: DEFAULT_ADMIN.email,
    passwordHash: hashPassword(DEFAULT_ADMIN.password),
    role: "admin",
    createdAt: new Date().toISOString(),
  };

  await col.insertOne(admin as UserDocument);
}

export function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function findUserByEmail(
  email: string
): Promise<StoredUser | undefined> {
  await ensureDefaultAdmin();
  const col = await getCollection<UserDocument>(COLLECTION);
  const doc = await col.findOne({
    email: new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
  });
  return doc ? toStoredUser(doc) : undefined;
}

export async function findUserById(
  id: string
): Promise<StoredUser | undefined> {
  await ensureDefaultAdmin();
  const col = await getCollection<UserDocument>(COLLECTION);
  const doc = await col.findOne({ id });
  return doc ? toStoredUser(doc) : undefined;
}

export async function getAllUsers(): Promise<PublicUser[]> {
  await ensureDefaultAdmin();
  const col = await getCollection<UserDocument>(COLLECTION);
  const docs = await col.find().toArray();
  return docs.map((doc) => toPublicUser(toStoredUser(doc)));
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<StoredUser> {
  await ensureDefaultAdmin();
  const col = await getCollection<UserDocument>(COLLECTION);

  const existing = await col.findOne({
    email: new RegExp(`^${input.email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
  });

  if (existing) {
    throw new Error("EMAIL_EXISTS");
  }

  const user: StoredUser = {
    id: randomUUID(),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    passwordHash: hashPassword(input.password),
    role: "user",
    createdAt: new Date().toISOString(),
  };

  await col.insertOne(user as UserDocument);
  return user;
}

export async function updateUserRole(
  id: string,
  role: UserRole
): Promise<StoredUser | null> {
  await ensureDefaultAdmin();
  const col = await getCollection<UserDocument>(COLLECTION);
  const doc = await col.findOne({ id });
  if (!doc) return null;

  const user = toStoredUser(doc);
  if (user.role === role) return user;

  if (user.role === "admin" && role === "user") {
    const adminCount = await col.countDocuments({ role: "admin" });
    if (adminCount <= 1) {
      throw new Error("LAST_ADMIN");
    }
  }

  await col.updateOne({ id }, { $set: { role } });
  return { ...user, role };
}

export async function countAdmins(): Promise<number> {
  await ensureDefaultAdmin();
  const col = await getCollection<UserDocument>(COLLECTION);
  return col.countDocuments({ role: "admin" });
}

export async function deleteUser(id: string): Promise<boolean> {
  await ensureDefaultAdmin();
  const col = await getCollection<UserDocument>(COLLECTION);
  const result = await col.deleteOne({ id });
  return (result.deletedCount ?? 0) > 0;
}
