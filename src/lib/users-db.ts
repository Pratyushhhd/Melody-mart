import { randomUUID } from "crypto";
import fs from "fs/promises";
import path from "path";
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

const USERS_FILE = path.join(process.cwd(), "data", "users.json");

const DEFAULT_ADMIN = {
  name: process.env.ADMIN_NAME ?? "Admin",
  email: (process.env.ADMIN_EMAIL ?? "admin@pmusic.com").toLowerCase(),
  password: process.env.ADMIN_PASSWORD ?? "admin123",
};

function normalizeUser(user: StoredUser & { role?: UserRole }): StoredUser {
  return {
    ...user,
    role: user.role === "admin" ? "admin" : "user",
  };
}

async function ensureDefaultAdmin(users: StoredUser[]): Promise<StoredUser[]> {
  const normalized = users.map(normalizeUser);
  const hasAdmin = normalized.some(
    (user) =>
      user.role === "admin" || user.email === DEFAULT_ADMIN.email
  );

  if (hasAdmin) {
    return normalized.map((user) => {
      if (user.email !== DEFAULT_ADMIN.email) return user;

      const synced = { ...user, role: "admin" as const };
      if (!verifyPassword(DEFAULT_ADMIN.password, user.passwordHash)) {
        synced.passwordHash = hashPassword(DEFAULT_ADMIN.password);
      }
      return synced;
    });
  }

  const admin: StoredUser = {
    id: randomUUID(),
    name: DEFAULT_ADMIN.name,
    email: DEFAULT_ADMIN.email,
    passwordHash: hashPassword(DEFAULT_ADMIN.password),
    role: "admin",
    createdAt: new Date().toISOString(),
  };

  return [...normalized, admin];
}

async function readUsers(): Promise<StoredUser[]> {
  try {
    const data = await fs.readFile(USERS_FILE, "utf-8");
    const users = JSON.parse(data) as StoredUser[];
    const withAdmin = await ensureDefaultAdmin(users);

    if (JSON.stringify(users) !== JSON.stringify(withAdmin)) {
      await writeUsers(withAdmin);
    }

    return withAdmin;
  } catch {
    const users = await ensureDefaultAdmin([]);
    await writeUsers(users);
    return users;
  }
}

async function writeUsers(users: StoredUser[]): Promise<void> {
  await fs.mkdir(path.dirname(USERS_FILE), { recursive: true });
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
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
  const users = await readUsers();
  return users.find(
    (user) => user.email.toLowerCase() === email.toLowerCase()
  );
}

export async function findUserById(
  id: string
): Promise<StoredUser | undefined> {
  const users = await readUsers();
  return users.find((user) => user.id === id);
}

export async function getAllUsers(): Promise<PublicUser[]> {
  const users = await readUsers();
  return users.map(toPublicUser);
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<StoredUser> {
  const users = await readUsers();
  const existing = users.find(
    (user) => user.email.toLowerCase() === input.email.toLowerCase()
  );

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

  users.push(user);
  await writeUsers(users);
  return user;
}

export async function updateUserRole(
  id: string,
  role: UserRole
): Promise<StoredUser | null> {
  const users = await readUsers();
  const index = users.findIndex((user) => user.id === id);
  if (index === -1) return null;

  const target = users[index];
  if (target.role === role) return target;

  if (target.role === "admin" && role === "user") {
    const adminCount = users.filter((user) => user.role === "admin").length;
    if (adminCount <= 1) {
      throw new Error("LAST_ADMIN");
    }
  }

  users[index] = { ...target, role };
  await writeUsers(users);
  return users[index];
}
