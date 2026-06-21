"use client";

import { useEffect, useState } from "react";
import type { PublicUser, UserRole } from "@/lib/types";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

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

  const handleRoleChange = async (userId: string, role: UserRole) => {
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

  return (
    <div>
      <h1 className="text-3xl font-bold">Users</h1>
      <p className="mt-2 text-zinc-400">
        All registered accounts on the store.
      </p>

      {error && (
        <p className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="glass-panel mt-8 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-white/10 bg-white/5 text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-white/5 hover:bg-white/[0.02]"
                >
                  <td className="px-4 py-3 font-medium">{user.name}</td>
                  <td className="px-4 py-3 text-zinc-300">{user.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={user.role}
                      disabled={updatingId === user.id}
                      onChange={(event) =>
                        handleRoleChange(
                          user.id,
                          event.target.value as UserRole
                        )
                      }
                      className="rounded-lg border border-white/10 bg-black/40 px-3 py-1.5 text-sm outline-none focus:border-purple-500 disabled:opacity-50"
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
        {users.length === 0 && !error && (
          <p className="p-6 text-zinc-400">No users registered yet.</p>
        )}
      </div>
    </div>
  );
}
