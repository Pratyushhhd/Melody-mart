"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Loader2,
  Search,
  Shield,
  Trash2,
  User,
  Users as UsersIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import type { PublicUser, UserRole } from "@/lib/types";

export default function AdminUsersPage() {
  const currentUser = useAuthStore((state) => state.user);
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmUser, setConfirmUser] = useState<PublicUser | null>(null);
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
    setSuccess("");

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

  const confirmDelete = async () => {
    if (!confirmUser) return;

    setDeletingId(confirmUser.id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/admin/users/${confirmUser.id}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not delete user.");
        return;
      }

      setSuccess(`Deleted ${confirmUser.name}'s account.`);
      setConfirmUser(null);
      await loadUsers();
    } catch {
      setError("Could not delete user.");
    } finally {
      setDeletingId(null);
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

      {success && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/10 px-5 py-4 text-sm text-green-300">
          <Check className="h-5 w-5 shrink-0" />
          {success}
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
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-white/10 bg-white/5 text-zinc-500">
              <tr>
                <th className="px-5 py-3.5 font-medium">User</th>
                <th className="px-5 py-3.5 font-medium">Email</th>
                <th className="px-5 py-3.5 font-medium">Role</th>
                <th className="px-5 py-3.5 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => {
                const isSelf = user.id === currentUser?.id;
                const busy = updatingId === user.id || deletingId === user.id;

                return (
                  <tr
                    key={user.id}
                    className="border-b border-white/5 transition-colors hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/users/${user.id}`}
                        className="flex items-center gap-3"
                        title={`View ${user.name}'s profile`}
                      >
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-600/20 text-xs font-bold text-purple-400">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium hover:text-purple-300">
                          {user.name}
                          {isSelf && (
                            <span className="ml-2 rounded-full border border-zinc-500/20 bg-zinc-500/10 px-2 py-0.5 text-[10px] font-medium text-zinc-400">
                              you
                            </span>
                          )}
                        </span>
                      </Link>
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
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/admin/users/${user.id}`}
                          className="inline-flex items-center rounded-lg border border-white/10 px-3 py-1.5 text-sm text-zinc-400 transition-colors hover:border-purple-500 hover:bg-white/5 hover:text-white"
                        >
                          Profile
                        </Link>

                        <select
                          value={user.role}
                          disabled={busy}
                          onChange={(event) =>
                            handleRoleChange(
                              user.id,
                              event.target.value as UserRole
                            )
                          }
                          className={cn(
                            "rounded-lg border border-white/10 bg-black/40 px-3 py-1.5 text-sm outline-none transition-colors focus:border-purple-500 disabled:opacity-50",
                            busy && "cursor-not-allowed"
                          )}
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busy || isSelf}
                          title={
                            isSelf
                              ? "You cannot delete your own account"
                              : "Delete this user's account"
                          }
                          onClick={() => setConfirmUser(user)}
                          className={cn(
                            "border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300",
                            isSelf && "cursor-not-allowed"
                          )}
                        >
                          {deletingId === user.id ? (
                            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                          )}
                          Delete User
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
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

      {confirmUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => {
              if (!deletingId) setConfirmUser(null);
            }}
          />
          <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900 p-6 shadow-2xl">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-500/15">
                <AlertTriangle className="h-5 w-5 text-red-400" />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-bold">Delete User</h2>
                <p className="mt-2 text-sm text-zinc-400">
                  Are you sure you want to delete{" "}
                  <span className="font-medium text-white">{confirmUser.name}</span>
                  &apos;s account? This action cannot be undone.
                </p>
                <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <p className="text-xs text-zinc-500">
                    <span className="font-medium text-zinc-300">Name:</span>{" "}
                    {confirmUser.name}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    <span className="font-medium text-zinc-300">Email:</span>{" "}
                    {confirmUser.email}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    <span className="font-medium text-zinc-300">Role:</span>{" "}
                    {confirmUser.role}
                  </p>
                </div>
              </div>
            </div>

            {error && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                disabled={!!deletingId}
                onClick={() => setConfirmUser(null)}
              >
                Cancel
              </Button>
              <Button
                disabled={!!deletingId}
                onClick={confirmDelete}
                className="bg-red-600 text-white hover:bg-red-500"
              >
                {deletingId ? (
                  <>
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete User"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
