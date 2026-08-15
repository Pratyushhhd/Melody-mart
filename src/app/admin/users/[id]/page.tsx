"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  Eye,
  Loader2,
  MapPin,
  Package,
  Shield,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/ui/product-image";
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

const PAYMENT_CONFIG: Record<OrderStatus, { label: string; color: string; bg: string }> = {
  pending: { label: "Pending", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  confirmed: { label: "Pending", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  processing: { label: "Pending", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  shipped: { label: "Pending", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  delivered: { label: "Paid", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
  cancelled: { label: "N/A", color: "text-zinc-400", bg: "bg-zinc-500/10 border-zinc-500/20" },
};

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  createdAt: string;
}

const PAGE_SIZE = 8;

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminUserProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [userRes, ordersRes] = await Promise.all([
          fetch(`/api/admin/users/${id}`, { credentials: "include" }),
          fetch(`/api/admin/users/${id}/orders`, { credentials: "include" }),
        ]);

        if (cancelled) return;

        if (!userRes.ok) {
          setError("Could not load user.");
          return;
        }

        const userData = (await userRes.json()) as { user?: AdminUser };
        if (cancelled) return;

        if (!userData.user) {
          setError("User not found.");
          return;
        }

        setUser(userData.user);

        if (ordersRes.ok) {
          const ordersData = (await ordersRes.json()) as { orders: Order[] };
          if (!cancelled) setOrders(ordersData.orders);
        }
      } catch {
        if (!cancelled) setError("Could not load user profile.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const totalPages = Math.max(1, Math.ceil(orders.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = orders.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const itemCount = useMemo(
    () =>
      orders.reduce(
        (sum, order) =>
          sum + order.items.reduce((s, item) => s + item.quantity, 0),
        0
      ),
    [orders]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-white/5 bg-white/[0.02] p-16">
        <div className="flex items-center gap-3 text-zinc-500">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading user profile...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div>
        <Link
          href="/admin/users"
          className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to users
        </Link>

        <div className="flex flex-col items-center justify-center rounded-xl border border-white/5 bg-white/[0.02] p-16 text-center">
          <AlertCircle className="mb-4 h-12 w-12 text-zinc-600" />
          <p className="text-lg font-semibold">User not found</p>
          <p className="mt-1 text-sm text-zinc-500">{error || "This user may have been deleted."}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Link
        href="/admin/users"
        className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to users
      </Link>

      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-300">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {error}
        </div>
      )}

      {/* User Info */}
      <div className="glass-panel mb-8 p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-purple-600/20 text-2xl font-bold text-purple-400">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-2xl font-bold">{user.name}</h1>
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
            </div>
            <p className="mt-1 text-sm text-zinc-400">{user.email}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2 text-sm text-zinc-500">
            <Calendar className="h-4 w-4" />
            Joined{" "}
            {new Date(user.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-6 border-t border-white/10 pt-5 text-sm">
          <div>
            <p className="text-xs text-zinc-500">Total Orders</p>
            <p className="mt-0.5 font-semibold">{orders.length}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Items Purchased</p>
            <p className="mt-0.5 font-semibold">{itemCount}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Total Spent</p>
            <p className="mt-0.5 font-semibold text-purple-400">
              {formatPrice(orders.reduce((sum, o) => sum + o.total, 0))}
            </p>
          </div>
        </div>
      </div>

      {/* Order History */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold">Order History</h2>
        <p className="mt-1 text-sm text-zinc-500">
          All orders placed by this user, newest first.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-white/5 bg-white/[0.02] p-16 text-center">
          <Package className="mb-4 h-12 w-12 text-zinc-600" />
          <p className="text-lg font-semibold">No orders found for this user.</p>
        </div>
      ) : (
        <>
          <div className="glass-panel overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-white/10 bg-white/5 text-zinc-500">
                  <tr>
                    <th className="px-5 py-3.5 font-medium">Order ID</th>
                    <th className="px-5 py-3.5 font-medium">Date</th>
                    <th className="px-5 py-3.5 font-medium">Items</th>
                    <th className="px-5 py-3.5 font-medium">Total</th>
                    <th className="px-5 py-3.5 font-medium">Status</th>
                    <th className="px-5 py-3.5 font-medium">Payment</th>
                    <th className="px-5 py-3.5 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((order) => {
                    const config = STATUS_CONFIG[order.status];
                    const payment = PAYMENT_CONFIG[order.status];

                    return (
                      <tr
                        key={order.id}
                        className="border-b border-white/5 transition-colors hover:bg-white/[0.02]"
                      >
                        <td className="max-w-[160px] px-5 py-4">
                          <span
                            className="block truncate font-mono text-xs text-zinc-300"
                            title={order.orderId ?? order.id}
                          >
                            {order.orderId ?? order.id}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-zinc-400">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          {order.items.reduce((s, item) => s + item.quantity, 0)}{" "}
                          item(s)
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-purple-400">
                          {formatPrice(order.total)}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
                              config.bg,
                              config.color
                            )}
                          >
                            {config.label}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
                              payment.bg,
                              payment.color
                            )}
                          >
                            {payment.label}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedOrder(order)}
                          >
                            <Eye className="mr-1.5 h-3.5 w-3.5" />
                            View Order
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-zinc-400 transition-colors hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-sm transition-colors",
                    p === safePage
                      ? "border-purple-500/30 bg-purple-600 text-white"
                      : "border-white/10 text-zinc-400 hover:bg-white/5"
                  )}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-zinc-400 transition-colors hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}

          <p className="mt-4 text-center text-xs text-zinc-600">
            Showing {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, orders.length)} of {orders.length}{" "}
            orders
          </p>
        </>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setSelectedOrder(null)}
          />
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-zinc-900 p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-lg font-bold">
                  Order{" "}
                  <span className="break-all font-mono text-purple-400">
                    {selectedOrder.orderId ?? selectedOrder.id}
                  </span>
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Placed on {formatDate(selectedOrder.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="shrink-0 rounded-lg border border-white/10 p-1.5 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Close order details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-5 flex flex-wrap gap-2">
              {(() => {
                const config = STATUS_CONFIG[selectedOrder.status];
                const payment = PAYMENT_CONFIG[selectedOrder.status];
                return (
                  <>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
                        config.bg,
                        config.color
                      )}
                    >
                      Status: {config.label}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
                        payment.bg,
                        payment.color
                      )}
                    >
                      Payment: {payment.label}
                    </span>
                  </>
                );
              })()}
            </div>

            <div className="rounded-lg border border-white/5 bg-white/[0.02] p-4">
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-zinc-500">
                Products
              </p>
              <div className="space-y-3">
                {selectedOrder.items.map((item, i) => (
                  <div key={`${item.productId}-${i}`} className="flex items-center gap-3">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium" title={item.name}>
                        {item.name}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {formatPrice(item.price)} × {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold text-purple-400">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-1.5 border-t border-white/10 pt-3 text-sm">
                <div className="flex justify-between text-zinc-400">
                  <span>Subtotal</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Delivery</span>
                  <span>
                    {selectedOrder.deliveryFee === 0
                      ? "Free"
                      : formatPrice(selectedOrder.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2 font-bold">
                  <span>Total</span>
                  <span className="text-purple-400">
                    {formatPrice(selectedOrder.total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-white/5 bg-white/[0.02] p-4">
              <p className="mb-3 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-zinc-500">
                <MapPin className="h-3.5 w-3.5" />
                Shipping / Delivery
              </p>
              <p className="text-sm font-medium">
                {selectedOrder.shippingAddress.fullName}
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                {selectedOrder.shippingAddress.phone}
              </p>
              <p className="mt-1 break-words text-xs text-zinc-400">
                {selectedOrder.shippingAddress.address},{" "}
                {selectedOrder.shippingAddress.city},{" "}
                {selectedOrder.shippingAddress.province}
              </p>
              {selectedOrder.shippingAddress.note && (
                <p className="mt-2 text-xs italic text-zinc-500">
                  &quot;{selectedOrder.shippingAddress.note}&quot;
                </p>
              )}
            </div>

            <Button
              className="mt-6 w-full"
              variant="outline"
              onClick={() => setSelectedOrder(null)}
            >
              <Check className="mr-1.5 h-4 w-4" />
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
