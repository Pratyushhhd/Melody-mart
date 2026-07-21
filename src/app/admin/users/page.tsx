"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Users as UsersIcon, AlertCircle, Shield, User, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PublicUser, UserRole } from "@/lib/types";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const loadUsers = () =>
    fetch("/api/admin/users", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Failed to load users");
        const data = (await response.json()) as { users: PublicUser[] };
        setUsers(data.users);
      })
      .catch(() => setError("Could not load users."));

  useEffect(() => {
    loadUsers();
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return users;
    const q = search.toLowerCase();
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  const handleRoleChange = async (userId: string, role: UserRole) => {
    if (role === "user") {
      const target = users.find((u) => u.id === userId);
      const adminCount = users.filter((u) => u.role === "admin").length;
      if (target?.role === "admin" && adminCount <= 1) {
        setError("Cannot demote the last admin.");
        return;
      }
    }

    setUpdatingId(userId);
    setError("");

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not update user role.");
        return;
      }

      await loadUsers();
    } catch {
      setError("Could not update user role.");
    } finally {
      setUpdatingId(null);
    }
  };

  const adminCount = users.filter((u) => u.role === "admin").length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Users</h1>
        <p className="mt-1 text-sm text-zinc-500">
          All registered accounts on the store. {users.length} total, {adminCount} admin(s).
        </p>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-300">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {error}
        </div>
      )}

      <div className="mb-6">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-black/40 py-2 pl-10 pr-4 text-sm outline-none transition-colors focus:border-purple-500 placeholder:text-zinc-600"
          />
        </div>
      </div>

      <div className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-white/10 bg-white/5 text-zinc-500">
              <tr>
                <th className="px-5 py-3.5 font-medium">User</th>
                <th className="px-5 py-3.5 font-medium">Email</th>
                <th className="px-5 py-3.5 font-medium">Role</th>
                <th className="px-5 py-3.5 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-white/5 transition-colors hover:bg-white/[0.02]"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-600/20 text-xs font-bold text-purple-400">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-zinc-400">{user.email}</td>
                  <td className="px-5 py-4">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                        user.role === "admin"
                          ? "border-purple-500/20 bg-purple-500/10 text-purple-400"
                          : "border-zinc-500/20 bg-zinc-500/10 text-zinc-400"
                      )}
                    >
                      {user.role === "admin" ? (
                        <Shield className="h-3 w-3" />
                      ) : (
                        <User className="h-3 w-3" />
                      )}
                      {user.role}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={user.role}
                      disabled={updatingId === user.id}
                      onChange={(event) =>
                        handleRoleChange(
                          user.id,
                          event.target.value as UserRole
                        )
                      }
                      className={cn(
                        "rounded-lg border border-white/10 bg-black/40 px-3 py-1.5 text-sm outline-none transition-colors focus:border-purple-500 disabled:opacity-50",
                        updatingId === user.id && "cursor-not-allowed"
                      )}
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && !error && (
          <div className="flex flex-col items-center p-12 text-center">
            <UsersIcon className="mb-3 h-10 w-10 text-zinc-600" />
            <p className="text-sm text-zinc-500">
              {search ? "No users match your search." : "No users registered yet."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
