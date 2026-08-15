"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
  ArrowUpRight,
  AlertCircle,
  Wallet,
  BarChart3,
  PieChart as PieChartIcon,
  Crown,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  LabelList,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { formatPrice } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";

interface Stats {
  productCount: number;
  userCount: number;
  adminCount: number;
  categoryCount: number;
  orderCount: number;
  pendingOrders: number;
  revenue: number;
  revenueByMonth: {
    key: string;
    label: string;
    revenue: number;
    orders: number;
  }[];
  topProducts: {
    productId: string;
    name: string;
    image: string;
    quantity: number;
    revenue: number;
  }[];
  ordersByStatus: { status: OrderStatus; count: number }[];
}

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: "#f59e0b",
  confirmed: "#3b82f6",
  processing: "#8b5cf6",
  shipped: "#06b6d4",
  delivered: "#10b981",
  cancelled: "#ef4444",
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function compact(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

function RevenueTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value?: number; name?: string }[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-white/10 bg-zinc-900/95 px-3 py-2 text-xs shadow-xl">
      <p className="mb-1.5 font-semibold text-white">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-zinc-400">
          {entry.name === "revenue"
            ? `Revenue: ${formatPrice(entry.value ?? 0)}`
            : `Orders: ${entry.value ?? 0}`}
        </p>
      ))}
    </div>
  );
}

function TopProductTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: {
    value?: number;
    payload?: { name?: string; revenue?: number };
  }[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0];
  return (
    <div className="rounded-lg border border-white/10 bg-zinc-900/95 px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold text-white">{entry.payload?.name}</p>
      <p className="mt-1 text-zinc-400">Units sold: {entry.value}</p>
      <p className="text-zinc-400">Revenue: {formatPrice(entry.payload?.revenue ?? 0)}</p>
    </div>
  );
}

function PieTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number }[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0];
  return (
    <div className="rounded-lg border border-white/10 bg-zinc-900/95 px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold text-white">{entry.name}</p>
      <p className="mt-1 text-zinc-400">{entry.value} order(s)</p>
    </div>
  );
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
          label: "Total Revenue",
          value: formatPrice(stats.revenue),
          icon: Wallet,
          sub: "All time (excl. cancelled)",
          href: "/admin/orders",
          color: "from-amber-500/20 to-orange-500/10 border-amber-500/20",
          iconBg: "bg-amber-500/20",
          iconColor: "text-amber-400",
        },
      ]
    : [];

  const pieData = (stats?.ordersByStatus ?? []).filter((s) => s.count > 0);
  const hasOrders = (stats?.orderCount ?? 0) > 0;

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

      {stats && !hasOrders && (
        <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-white/5 bg-white/[0.02] p-16 text-center">
          <TrendingUp className="mb-4 h-12 w-12 text-zinc-600" />
          <p className="text-lg font-semibold">No order data yet</p>
          <p className="mt-1 text-sm text-zinc-500">
            Charts will appear here once customers start placing orders.
          </p>
        </div>
      )}

      {stats && hasOrders && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="glass-panel p-6 lg:col-span-2">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <BarChart3 className="h-5 w-5 text-purple-400" />
                Revenue by Month
              </h2>
              <p className="text-xs text-zinc-500">Last 6 months · excludes cancelled orders</p>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={stats.revenueByMonth}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#a855f7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#71717a", fontSize: 12 }}
                    tickLine={false}
                    axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tick={{ fill: "#71717a", fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v: number) => compact(v)}
                    width={44}
                  />
                  <Tooltip content={<RevenueTooltip />} cursor={{ stroke: "rgba(255,255,255,0.15)" }} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#a855f7"
                    strokeWidth={2}
                    fill="url(#revenueGradient)"
                    name="revenue"
                  />
                  <Area
                    type="monotone"
                    dataKey="orders"
                    stroke="#22d3ee"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    fill="none"
                    name="orders"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel p-6">
            <div className="mb-4 flex items-center gap-2">
              <Crown className="h-5 w-5 text-purple-400" />
              <h2 className="text-lg font-semibold">Top Selling Products</h2>
            </div>
            {stats.topProducts.length === 0 ? (
              <div className="flex h-72 flex-col items-center justify-center text-center">
                <p className="text-sm text-zinc-500">No product sales recorded yet.</p>
              </div>
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.topProducts}
                    layout="vertical"
                    margin={{ top: 0, right: 40, left: 8, bottom: 0 }}
                  >
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
                    <XAxis type="number" hide />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={130}
                      tick={{ fill: "#a1a1aa", fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(name: string) =>
                        name.length > 18 ? `${name.slice(0, 17)}…` : name
                      }
                    />
                    <Tooltip content={<TopProductTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                    <Bar dataKey="quantity" fill="#a855f7" radius={[0, 6, 6, 0]} barSize={22}>
                      <LabelList dataKey="quantity" position="right" fill="#e4e4e7" fontSize={12} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="glass-panel p-6">
            <div className="mb-4 flex items-center gap-2">
              <PieChartIcon className="h-5 w-5 text-purple-400" />
              <h2 className="text-lg font-semibold">Orders by Status</h2>
            </div>
            <div className="flex h-72 flex-col items-center justify-center">
              <div className="relative h-44 w-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="count"
                      nameKey="status"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                      ))}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold">{stats.orderCount}</span>
                  <span className="text-[10px] uppercase tracking-wider text-zinc-500">
                    Total
                  </span>
                </div>
              </div>
              <div className="mt-4 grid w-full grid-cols-2 gap-x-4 gap-y-1.5">
                {pieData.map((entry) => (
                  <div key={entry.status} className="flex items-center gap-2 text-xs">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ background: STATUS_COLORS[entry.status] }}
                    />
                    <span className="text-zinc-400">{STATUS_LABELS[entry.status]}</span>
                    <span className="ml-auto font-semibold text-zinc-200">{entry.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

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
