"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, ShoppingBag, TrendingUp, Users, ArrowUpRight, AlertCircle } from "lucide-react";
import { formatPrice } from "@/lib/utils";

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
          label: "Total Products",
          value: stats.productCount,
          icon: Package,
          sub: `${stats.categoryCount} categories`,
          href: "/admin/products",
          color: "from-violet-500/20 to-purple-500/10 border-violet-500/20",
          iconBg: "bg-violet-500/20",
          iconColor: "text-violet-400",
        },
        {
          label: "Total Orders",
          value: stats.orderCount,
          icon: ShoppingBag,
          sub: `${stats.pendingOrders} pending`,
          href: "/admin/orders",
          color: "from-blue-500/20 to-cyan-500/10 border-blue-500/20",
          iconBg: "bg-blue-500/20",
          iconColor: "text-blue-400",
        },
        {
          label: "Registered Users",
          value: stats.userCount,
          icon: Users,
          sub: `${stats.adminCount} admin(s)`,
          href: "/admin/users",
          color: "from-emerald-500/20 to-green-500/10 border-emerald-500/20",
          iconBg: "bg-emerald-500/20",
          iconColor: "text-emerald-400",
        },
        {
          label: "Store Status",
          value: "Live",
          icon: TrendingUp,
          sub: "All systems operational",
          href: "/admin",
          color: "from-amber-500/20 to-orange-500/10 border-amber-500/20",
          iconBg: "bg-amber-500/20",
          iconColor: "text-amber-400",
        },
      ]
    : [];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Overview of your store performance and metrics.
        </p>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-300">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} href={card.href}>
            <div
              className={`group relative overflow-hidden rounded-xl border bg-gradient-to-br ${card.color} p-5 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-purple-500/5`}
            >
              <div className="flex items-start justify-between">
                <div className={`rounded-lg ${card.iconBg} p-2.5`}>
                  <card.icon className={`h-5 w-5 ${card.iconColor}`} />
                </div>
                <ArrowUpRight className="h-4 w-4 text-zinc-600 opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <p className="mt-4 text-2xl font-bold">{card.value}</p>
              <p className="mt-1 text-xs text-zinc-500">{card.sub}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="glass-panel p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Package className="h-5 w-5 text-purple-400" />
            Quick Actions
          </h2>
          <div className="mt-4 space-y-3">
            <Link
              href="/admin/products"
              className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-4 py-3 text-sm transition-colors hover:bg-white/[0.05]"
            >
              <span className="text-zinc-300">Add or edit products</span>
              <ArrowUpRight className="h-4 w-4 text-zinc-500" />
            </Link>
            <Link
              href="/admin/orders"
              className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-4 py-3 text-sm transition-colors hover:bg-white/[0.05]"
            >
              <span className="text-zinc-300">Manage customer orders</span>
              <ArrowUpRight className="h-4 w-4 text-zinc-500" />
            </Link>
            <Link
              href="/admin/users"
              className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-4 py-3 text-sm transition-colors hover:bg-white/[0.05]"
            >
              <span className="text-zinc-300">Manage user roles</span>
              <ArrowUpRight className="h-4 w-4 text-zinc-500" />
            </Link>
          </div>
        </div>

        <div className="glass-panel p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <ShoppingBag className="h-5 w-5 text-purple-400" />
            Order Summary
          </h2>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-amber-500/20 p-2">
                  <AlertCircle className="h-4 w-4 text-amber-400" />
                </div>
                <span className="text-sm text-zinc-300">Pending Orders</span>
              </div>
              <span className="text-lg font-bold text-amber-400">{stats?.pendingOrders ?? "—"}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-purple-500/20 p-2">
                  <ShoppingBag className="h-4 w-4 text-purple-400" />
                </div>
                <span className="text-sm text-zinc-300">Total Orders</span>
              </div>
              <span className="text-lg font-bold">{stats?.orderCount ?? "—"}</span>
            </div>
          </div>
        </div>
      </div>

      {!stats && !error && (
        <div className="mt-8 flex items-center justify-center rounded-xl border border-white/5 bg-white/[0.02] p-12">
          <div className="flex items-center gap-3 text-zinc-500">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
            Loading dashboard...
          </div>
        </div>
      )}
    </div>
  );
}
