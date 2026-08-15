"use client";

import { useEffect, useMemo, useState } from "react";
import { Package, Search, AlertCircle, Check, ChevronDown, Loader2 } from "lucide-react";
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

const PAGE_SIZE = 10;

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);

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

  const handleFilterChange = (next: OrderStatus | "all") => {
    setFilter(next);
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    setUpdatingId(orderId);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });

      if (!res.ok) throw new Error("Failed to update status");

      const data = (await res.json()) as {
        order: Order;
        notified?: boolean;
      };
      setOrders((prev) =>
        prev.map((o) => (o.id === data.order.id ? data.order : o))
      );
      setSuccess(
        data.notified
          ? `Order ${data.order.orderId} updated to "${data.order.status}". Customer notified by email.`
          : `Order ${data.order.orderId} updated to "${data.order.status}".`
      );
    } catch {
      setError("Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = useMemo(() => {
    let result = filter === "all" ? orders : orders.filter((o) => o.status === filter);

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (o) =>
          o.customerName.toLowerCase().includes(q) ||
          o.customerEmail.toLowerCase().includes(q) ||
          o.orderId?.toLowerCase().includes(q) ||
          o.id.toLowerCase().includes(q)
      );
    }

    return result;
  }, [orders, filter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const statusCounts = orders.reduce(
    (acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Orders</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Manage customer orders and update delivery status.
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

      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search by name, email or order ID..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-black/40 py-2 pl-10 pr-4 text-sm outline-none transition-colors focus:border-purple-500 placeholder:text-zinc-600"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleFilterChange("all")}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all",
              filter === "all"
                ? "border-purple-500/30 bg-purple-600 text-white"
                : "border-white/10 text-zinc-400 hover:bg-white/5"
            )}
          >
            All ({orders.length})
          </button>
          {ALL_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => handleFilterChange(status)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize transition-all",
                filter === status
                  ? "border-purple-500/30 bg-purple-600 text-white"
                  : "border-white/10 text-zinc-400 hover:bg-white/5"
              )}
            >
              {status} ({statusCounts[status] || 0})
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-xl border border-white/5 bg-white/[0.02] p-16">
          <div className="flex items-center gap-3 text-zinc-500">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading orders...
          </div>
        </div>
      ) : paginated.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-white/5 bg-white/[0.02] p-16 text-center">
          <Package className="mb-4 h-12 w-12 text-zinc-600" />
          <p className="text-lg font-semibold">No orders found</p>
          <p className="mt-1 text-sm text-zinc-500">
            {filter !== "all"
              ? `No orders with status "${filter}".`
              : search
                ? "No orders match your search."
                : "No orders have been placed yet."}
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {paginated.map((order) => {
              const config = STATUS_CONFIG[order.status];
              const isExpanded = expandedId === order.id;

              return (
                <div key={order.id} className="glass-panel overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : order.id)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-white/[0.02]"
                  >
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
                      <span className="font-mono text-xs text-zinc-600">
                        {order.orderId ?? order.id.slice(0, 8)}
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-sm font-semibold text-purple-400">
                        {formatPrice(order.total)}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 text-zinc-500 transition-transform",
                          isExpanded && "rotate-180"
                        )}
                      />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-white/5">
                      <div className="grid gap-6 p-5 md:grid-cols-[1fr_280px]">
                        <div className="space-y-3">
                          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                            Ordered Items
                          </p>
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

                        <div className="space-y-4">
                          <div className="rounded-lg border border-white/5 bg-white/[0.02] p-4">
                            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
                              Customer
                            </p>
                            <p className="text-sm font-medium">{order.customerName}</p>
                            <p className="text-xs text-zinc-400">{order.customerEmail}</p>
                            <p className="mt-1 text-xs text-zinc-400">
                              {order.shippingAddress.phone}
                            </p>
                          </div>

                          <div className="rounded-lg border border-white/5 bg-white/[0.02] p-4">
                            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
                              Shipping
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

                          <div className="rounded-lg border border-white/5 bg-white/[0.02] p-4">
                            <div className="space-y-1.5 text-sm">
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
                              <div className="flex justify-between border-t border-white/10 pt-1.5 font-bold">
                                <span>Total</span>
                                <span className="text-purple-400">
                                  {formatPrice(order.total)}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div>
                            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-zinc-500">
                              Update Status
                            </label>
                            <select
                              value={order.status}
                              onChange={(e) =>
                                handleStatusChange(
                                  order.orderId ?? order.id,
                                  e.target.value as OrderStatus
                                )
                              }
                              disabled={updatingId === order.id}
                              className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm outline-none transition-colors focus:border-purple-500 disabled:opacity-50"
                            >
                              {ALL_STATUSES.map((s) => (
                                <option key={s} value={s} className="bg-zinc-900 capitalize">
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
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
                    safePage === p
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
            Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of{" "}
            {filtered.length} orders
          </p>
        </>
      )}
    </div>
  );
}
