"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingBag,
  Truck,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/ui/product-image";
import { useAuthStore } from "@/store/auth";
import { formatPrice, cn } from "@/lib/utils";
import type { Order, OrderStatus } from "@/lib/types";

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; color: string; bg: string }
> = {
  pending: { label: "Pending", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  confirmed: { label: "Confirmed", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  processing: { label: "Processing", color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
  shipped: { label: "Shipped", color: "text-cyan-400", bg: "bg-cyan-500/10 border-cyan-500/20" },
  delivered: { label: "Delivered", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
  cancelled: { label: "Cancelled", color: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
};

function StatusBadge({ status }: { status: OrderStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        config.bg,
        config.color
      )}
    >
      {config.label}
    </span>
  );
}

function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders", { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { orders: Order[] };
        setOrders(data.orders);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <p className="py-4 text-sm text-zinc-400">Loading orders...</p>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="py-8 text-center">
        <Package className="mx-auto mb-3 h-10 w-10 text-zinc-600" />
        <p className="text-sm text-zinc-400">No orders yet.</p>
        <Link href="/shop" className="mt-2 inline-block text-sm text-purple-400 hover:text-purple-300">
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <div
          key={order.id}
          className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-3">
              <StatusBadge status={order.status} />
              <span className="text-xs text-zinc-500">
                {new Date(order.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
            <span className="font-semibold text-purple-400">
              {formatPrice(order.total)}
            </span>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto pb-1">
            {order.items.map((item, i) => (
              <div
                key={`${item.productId}-${i}`}
                className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-zinc-900"
              >
                <ProductImage
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
            ))}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-zinc-300">
                {order.items.map((i) => i.name).join(", ")}
              </p>
              <p className="text-xs text-zinc-500">
                {order.items.reduce((sum, i) => sum + i.quantity, 0)} item{order.items.reduce((sum, i) => sum + i.quantity, 0) !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function AccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, logout } = useAuthStore();
  const deniedAdmin = searchParams.get("denied") === "admin";

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  const handleLogout = async () => {
    await logout();
    window.location.assign("/");
  };

  if (loading || !user) {
    return (
      <div className="container mx-auto flex min-h-[50vh] items-center justify-center px-4 py-10">
        <p className="text-zinc-400">Loading account...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      <div className="glass-panel p-8">
        {deniedAdmin && (
          <p className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            Admin access is restricted to accounts with the admin role. Ask an
            existing admin to upgrade your account from the Users page.
          </p>
        )}

        <div className="flex items-start gap-4">
          <div className="rounded-full bg-purple-600/20 p-3">
            <User className="h-6 w-6 text-purple-400" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">My Account</h1>
            <p className="mt-1 min-w-0 break-all text-zinc-400">Signed in as {user.email}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-white/10 bg-black/20 p-4">
            <p className="text-sm text-zinc-400">Name</p>
            <p className="mt-1 font-medium">{user.name}</p>
          </div>
          <div className="min-w-0 rounded-lg border border-white/10 bg-black/20 p-4">
            <p className="text-sm text-zinc-400">Email</p>
            <p className="mt-1 min-w-0 break-all font-medium">{user.email}</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-black/20 p-4">
            <p className="text-sm text-zinc-400">Role</p>
            <p className="mt-1 font-medium capitalize">{user.role}</p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {user.role === "admin" && (
            <Link href="/admin" className="flex-1">
              <Button className="w-full">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Admin Dashboard
              </Button>
            </Link>
          )}
          <Link href="/shop" className="flex-1">
            <Button variant="outline" className="w-full">
              <ShoppingBag className="mr-2 h-4 w-4" />
              Continue Shopping
            </Button>
          </Link>
          <Button
            variant="ghost"
            className="flex-1 text-red-300 hover:bg-red-500/10 hover:text-red-200"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>

      {/* Order History */}
      <div className="mt-8 glass-panel p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-purple-600/20 p-2">
            <Truck className="h-5 w-5 text-purple-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Order History</h2>
            <p className="text-sm text-zinc-400">
              Track and view your past orders
            </p>
          </div>
        </div>
        <OrderHistory />
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto flex min-h-[50vh] items-center justify-center px-4 py-10">
          <p className="text-zinc-400">Loading account...</p>
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
