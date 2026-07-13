"use client";

import { useEffect, useState } from "react";
import { Package, Shield, ShoppingBag, Users } from "lucide-react";

interface Stats {
  productCount: number;
  userCount: number;
  adminCount: number;
  categoryCount: number;
  orderCount: number;
  pendingOrders: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/stats", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Failed to load stats");
        const data = (await response.json()) as { stats: Stats };
        setStats(data.stats);
      })
      .catch(() => setError("Could not load dashboard stats."));
  }, []);

  const cards = stats
    ? [
        {
          label: "Products",
          value: stats.productCount,
          icon: Package,
          hint: `${stats.categoryCount} categories`,
        },
        {
          label: "Users",
          value: stats.userCount,
          icon: Users,
          hint: `${stats.adminCount} admin(s)`,
        },
        {
          label: "Orders",
          value: stats.orderCount,
          icon: ShoppingBag,
          hint: `${stats.pendingOrders} pending`,
        },
        {
          label: "Store Status",
          value: "Live",
          icon: Shield,
          hint: "Catalog is active",
        },
      ]
    : [];

  return (
    <div>
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <p className="mt-2 text-zinc-400">
        Overview of your store inventory and registered users.
      </p>

      {error && (
        <p className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="glass-panel p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-400">{card.label}</p>
              <card.icon className="h-5 w-5 text-purple-400" />
            </div>
            <p className="mt-3 text-3xl font-bold">{card.value}</p>
            <p className="mt-1 text-sm text-zinc-500">{card.hint}</p>
          </div>
        ))}
      </div>

      {!stats && !error && (
        <p className="mt-8 text-zinc-400">Loading dashboard...</p>
      )}

      <div className="glass-panel mt-8 p-6">
        <h2 className="text-lg font-semibold">Quick Actions</h2>
        <ul className="mt-4 space-y-2 text-sm text-zinc-300">
          <li>• Add or edit products from the Products page</li>
          <li>• View and manage registered customers from the Users page</li>
          <li>• Promote users to admin from the Users page role dropdown</li>
        </ul>
        <p className="mt-4 text-sm text-zinc-500">
          Tip: set ADMIN_EMAIL, ADMIN_PASSWORD, and AUTH_SECRET env vars before
          deploying to production.
        </p>
      </div>
    </div>
  );
}
