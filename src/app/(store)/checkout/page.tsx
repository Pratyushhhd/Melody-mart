"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { motion, type Variants } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Clock,
  Loader2,
  MapPin,
  Package,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductImage } from "@/components/ui/product-image";
import { useCartStore } from "@/store/cart";
import { useAuthStore } from "@/store/auth";
import { formatPrice } from "@/lib/utils";
import type { Product, ShippingAddress, Order } from "@/lib/types";

const PROVINCES = [
  "Bagmati",
  "Gandaki",
  "Karnali",
  "Koshi",
  "Lumbini",
  "Madhesh",
  "Sudurpashchim",
];

const STORE_EMAIL = "hello@pmusic.com.np";

const successContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.3 },
  },
};

const successItem: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

interface FormErrors {
  fullName?: string;
  phone?: string;
  address?: string;
  city?: string;
}

function validateForm(form: ShippingAddress): FormErrors {
  const errors: FormErrors = {};

  if (!form.fullName.trim()) {
    errors.fullName = "Full name is required.";
  }

  if (!form.phone.trim()) {
    errors.phone = "Phone number is required.";
  } else if (!/^\+?977?\d{7,10}$/.test(form.phone.replace(/\s/g, ""))) {
    errors.phone = "Enter a valid Nepali phone number (e.g. 98XXXXXXXX).";
  }

  if (!form.address.trim()) {
    errors.address = "Street address is required.";
  }

  if (!form.city.trim()) {
    errors.city = "City is required.";
  }

  return errors;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuthStore();
  const items = useCartStore((state) => state.items);
  const total = useCartStore((state) => state.total());
  const clearCart = useCartStore((state) => state.clearCart);
  const syncWithCatalog = useCartStore((state) => state.syncWithCatalog);

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});

  const [form, setForm] = useState<ShippingAddress>({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    province: "Bagmati",
    note: "",
  });

  useEffect(() => {
    fetch("/api/products")
      .then(async (response) => {
        if (!response.ok) return;
        const data = (await response.json()) as { products: Product[] };
        syncWithCatalog(data.products);
      })
      .catch(() => {});
  }, [syncWithCatalog]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?next=/checkout");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({ ...prev, fullName: user.name }));
    }
  }, [user]);

  const deliveryFee = total >= 100000 ? 0 : 500;
  const grandTotal = total + deliveryFee;

  const updateField = (field: keyof ShippingAddress, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field as keyof FormErrors]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[field as keyof FormErrors];
        return copy;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errors = validateForm(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    if (items.length === 0) return;

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          items: items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
          })),
          shippingAddress: form,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to place order.");
      }

      setPlacedOrder(data.order);
      setSuccess(true);
      clearCart();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const emailData = useMemo(() => {
    if (!placedOrder) return null;
    const subject = `Order #${placedOrder.id?.slice(0, 8).toUpperCase() ?? ""} — P-MUSIC`;
    return { subject };
  }, [placedOrder]);

  if (authLoading) {
    return (
      <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-10">
        <Loader2 className="h-6 w-6 animate-spin text-purple-400" />
        <p className="ml-3 text-zinc-400">Loading checkout...</p>
      </div>
    );
  }

  if (!user) return null;

  if (success && placedOrder) {
    return (
      <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center">
        <motion.div
          variants={successContainer}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center"
        >
          <motion.div
            variants={{
              hidden: { scale: 0, opacity: 0 },
              visible: {
                scale: 1,
                opacity: 1,
                transition: { type: "spring", damping: 11, stiffness: 220 },
              },
            }}
            className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/20"
          >
            <motion.span
              className="absolute inset-0 rounded-full border-2 border-emerald-400/40"
              initial={{ scale: 1, opacity: 0.8 }}
              animate={{ scale: 1.9, opacity: 0 }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeOut",
                delay: 0.3,
              }}
            />
            <motion.span
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                type: "spring",
                damping: 10,
                stiffness: 240,
                delay: 0.35,
              }}
              className="flex"
            >
              <Check className="h-10 w-10 text-emerald-400" strokeWidth={2.5} />
            </motion.span>
          </motion.div>

          <motion.h1 variants={successItem} className="text-3xl font-bold">
            Order Placed!
          </motion.h1>
          <motion.p variants={successItem} className="mt-3 max-w-md text-zinc-400">
            Your order has been placed successfully. A confirmation email has been
            sent to <strong>{placedOrder.customerEmail}</strong>.
          </motion.p>
          <motion.p variants={successItem} className="mt-2 text-sm text-zinc-500">
            Order ID: <span className="font-mono text-zinc-300">{placedOrder.orderId ?? placedOrder.id}</span>
          </motion.p>

          <motion.div
            variants={successItem}
            className="mt-8 flex flex-col gap-3 sm:flex-row"
          >
            <Link href="/account">
              <Button variant="outline">View My Orders</Button>
            </Link>
            <Link href="/shop">
              <Button variant="outline">Continue Shopping</Button>
            </Link>
          </motion.div>

          <motion.p variants={successItem} className="mt-6 max-w-sm text-xs text-zinc-500">
            If you don&apos;t see the email in your inbox, please check your spam
            folder or contact us at{" "}
            <span className="text-zinc-400">{STORE_EMAIL}</span>.
          </motion.p>
        </motion.div>
      </div>
    );
  }

  if (items.length === 0 && !success) {
    return (
      <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center">
        <ShoppingBag className="mb-4 h-12 w-12 text-zinc-500" />
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-zinc-400">
          Add some gear from the shop before checking out.
        </p>
        <Link href="/shop" className="mt-6">
          <Button>Browse Shop</Button>
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="container mx-auto px-4 py-10"
    >
      <Link
        href="/cart"
        className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to cart
      </Link>

      <h1 className="mb-8 text-3xl font-bold">Checkout</h1>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/5 px-5 py-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid gap-8 lg:grid-cols-[1fr_400px]"
      >
        {/* Shipping Form */}
        <div className="space-y-6">
          <div className="glass-panel p-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-lg bg-purple-600/20 p-2">
                <MapPin className="h-5 w-5 text-purple-400" />
              </div>
              <h2 className="text-lg font-semibold">Shipping Address</h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="fullName"
                  className="mb-1.5 block text-sm font-medium text-zinc-300"
                >
                  Full Name
                </label>
                <Input
                  id="fullName"
                  required
                  placeholder="Your full name"
                  value={form.fullName}
                  onChange={(e) => updateField("fullName", e.target.value)}
                />
                {fieldErrors.fullName && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.fullName}</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="phone"
                  className="mb-1.5 block text-sm font-medium text-zinc-300"
                >
                  Phone Number
                </label>
                <Input
                  id="phone"
                  required
                  type="tel"
                  placeholder="+977 98XXXXXXXX"
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                />
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.phone}</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="address"
                  className="mb-1.5 block text-sm font-medium text-zinc-300"
                >
                  Street Address
                </label>
                <Input
                  id="address"
                  required
                  placeholder="Ward, street, area"
                  value={form.address}
                  onChange={(e) => updateField("address", e.target.value)}
                />
                {fieldErrors.address && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.address}</p>
                )}
              </div>
              <div>
                <label
                  htmlFor="city"
                  className="mb-1.5 block text-sm font-medium text-zinc-300"
                >
                  City
                </label>
                <Input
                  id="city"
                  required
                  placeholder="e.g. Kathmandu"
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                />
                {fieldErrors.city && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.city}</p>
                )}
              </div>
              <div>
                <label
                  htmlFor="province"
                  className="mb-1.5 block text-sm font-medium text-zinc-300"
                >
                  Province
                </label>
                <select
                  id="province"
                  required
                  value={form.province}
                  onChange={(e) => updateField("province", e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/40 px-4 py-2 text-sm outline-none transition-colors focus:border-purple-500"
                >
                  {PROVINCES.map((p) => (
                    <option key={p} value={p} className="bg-zinc-900">
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="note"
                  className="mb-1.5 block text-sm font-medium text-zinc-300"
                >
                  Delivery Note{" "}
                  <span className="text-zinc-500">(optional)</span>
                </label>
                <Input
                  id="note"
                  placeholder="Any special instructions for delivery"
                  value={form.note ?? ""}
                  onChange={(e) => updateField("note", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="glass-panel p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-lg bg-purple-600/20 p-2">
                <Package className="h-5 w-5 text-purple-400" />
              </div>
              <h2 className="text-lg font-semibold">
                Order Items ({items.length})
              </h2>
            </div>

            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-zinc-500">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-purple-400">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="glass-panel p-6">
            <h2 className="mb-4 text-lg font-semibold">Order Summary</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5" />
                  Delivery
                </span>
                <span>
                  {deliveryFee === 0 ? (
                    <span className="text-emerald-400">Free</span>
                  ) : (
                    formatPrice(deliveryFee)
                  )}
                </span>
              </div>
              {deliveryFee > 0 && (
                <p className="text-xs text-zinc-500">
                  Free delivery on orders above {formatPrice(100000)}
                </p>
              )}
              <div className="flex justify-between border-t border-white/10 pt-3 text-lg font-bold">
                <span>Total</span>
                <span className="text-purple-400">
                  {formatPrice(grandTotal)}
                </span>
              </div>
            </div>

            <Button
              type="submit"
              className="mt-6 w-full"
              size="lg"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Placing Order...
                </>
              ) : (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Place Order
                </>
              )}
            </Button>

            <p className="mt-4 text-center text-xs text-zinc-500">
              By placing this order you agree to our terms. Payment will be
              arranged upon delivery.
            </p>
          </div>
        </div>
      </form>
    </motion.div>
  );
}
