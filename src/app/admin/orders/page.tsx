"use client";

import { useEffect, useState } from "react";
import { Package } from "lucide-react";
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

const ALL_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = () => {
    fetch("/api/admin/orders", { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load orders");
        const data = (await res.json()) as { orders: Order[] };
        setOrders(data.orders);
      })
      .catch(() => setError("Could not load orders."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });

      if (!res.ok) throw new Error("Failed to update status");

      const { order } = (await res.json()) as { order: Order };
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? order : o))
      );
    } catch {
      setError("Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const statusCounts = orders.reduce(
    (acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div>
      <h1 className="text-3xl font-bold">Orders</h1>
      <p className="mt-2 text-zinc-400">
        Manage customer orders and update delivery status.
      </p>

      {error && (
        <p className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {/* Status Filter Tabs */}
      <div className="mt-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={cn(
            "rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300",
            filter === "all"
              ? "border-purple-500/30 bg-purple-600 text-white"
              : "border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:bg-white/[0.06]"
          )}
        >
          All ({orders.length})
        </button>
        {ALL_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300 capitalize",
              filter === status
                ? "border-purple-500/30 bg-purple-600 text-white"
                : "border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:bg-white/[0.06]"
            )}
          >
            {status} ({statusCounts[status] || 0})
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-8 text-zinc-400">Loading orders...</p>
      ) : filtered.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center text-center">
          <Package className="mb-4 h-12 w-12 text-zinc-600" />
          <p className="text-lg font-semibold">No orders found</p>
          <p className="mt-1 text-sm text-zinc-400">
            {filter === "all"
              ? "No orders have been placed yet."
              : `No orders with status "${filter}".`}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filtered.map((order) => {
            const config = STATUS_CONFIG[order.status];
            return (
              <div
                key={order.id}
                className="glass-panel overflow-hidden"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] bg-white/[0.02] px-6 py-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
                        config.bg,
                        config.color
                      )}
                    >
                      {config.label}
                    </span>
                    <span className="text-xs text-zinc-500">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className="font-mono text-xs text-zinc-500">
                      {order.id.slice(0, 8)}...
                    </span>
                  </div>

                  {/* Status Update */}
                  <div className="flex items-center gap-2">
                    <label htmlFor={`status-${order.id}`} className="sr-only">
                      Update status
                    </label>
                    <select
                      id={`status-${order.id}`}
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(
                          order.id,
                          e.target.value as OrderStatus
                        )
                      }
                      disabled={updatingId === order.id}
                      className="rounded-lg border border-white/10 bg-black/40 px-3 py-1.5 text-sm outline-none transition-colors focus:border-purple-500 disabled:opacity-50"
                    >
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-zinc-900 capitalize">
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Order Body */}
                <div className="grid gap-6 p-6 md:grid-cols-[1fr_280px]">
                  {/* Items */}
                  <div className="space-y-3">
                    {order.items.map((item, i) => (
                      <div
                        key={`${item.productId}-${i}`}
                        className="flex items-center gap-3"
                      >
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
                          <p className="truncate text-sm font-medium">
                            {item.name}
                          </p>
                          <p className="text-xs text-zinc-500">
                            Qty: {item.quantity} &middot; {formatPrice(item.price)} each
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-purple-400">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Shipping + Summary */}
                  <div className="space-y-4">
                    <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
                      <p className="mb-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
                        Customer
                      </p>
                      <p className="text-sm font-medium">
                        {order.customerName}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {order.customerEmail}
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">
                        {order.shippingAddress.phone}
                      </p>
                    </div>

                    <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
                      <p className="mb-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
                        Shipping Address
                      </p>
                      <p className="text-xs text-zinc-400">
                        {order.shippingAddress.address},{" "}
                        {order.shippingAddress.city},{" "}
                        {order.shippingAddress.province}
                      </p>
                      {order.shippingAddress.note && (
                        <p className="mt-2 text-xs italic text-zinc-500">
                          &quot;{order.shippingAddress.note}&quot;
                        </p>
                      )}
                    </div>

                    <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between text-zinc-400">
                          <span>Subtotal</span>
                          <span>{formatPrice(order.subtotal)}</span>
                        </div>
                        <div className="flex justify-between text-zinc-400">
                          <span>Delivery</span>
                          <span>
                            {order.deliveryFee === 0
                              ? "Free"
                              : formatPrice(order.deliveryFee)}
                          </span>
                        </div>
                        <div className="flex justify-between border-t border-white/10 pt-1 font-bold">
                          <span>Total</span>
                          <span className="text-purple-400">
                            {formatPrice(order.total)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
