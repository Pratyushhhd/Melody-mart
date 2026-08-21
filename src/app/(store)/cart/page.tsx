"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/ui/product-image";
import { useCartStore } from "@/store/cart";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/lib/types";

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const syncWithCatalog = useCartStore((state) => state.syncWithCatalog);
  const total = useCartStore((state) => state.total());

  useEffect(() => {
    fetch("/api/products")
      .then(async (response) => {
        if (!response.ok) return;
        const data = (await response.json()) as { products: Product[] };
        syncWithCatalog(data.products);
      })
      .catch(() => {});
  }, [syncWithCatalog]);

  const deliveryFee = total >= 100000 ? 0 : 500;

  if (items.length === 0) {
    return (
      <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center">
        <ShoppingBag className="mb-4 h-12 w-12 text-zinc-500" />
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-zinc-400">
          Add some gear from the shop to get started.
        </p>
        <Link href="/shop" className="mt-6">
          <Button>Browse Shop</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Your Cart</h1>
          <p className="mt-1 text-zinc-400">
            {items.length} product{items.length === 1 ? "" : "s"} in cart
          </p>
        </div>
        <Button variant="outline" onClick={clearCart}>
          Clear cart
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {items.map((item) => {
            const stock = item.stock ?? 0;
            const atMax = stock > 0 && item.quantity >= stock;
            const outOfStock = stock <= 0;

            return (
              <div key={item.id} className="glass-panel flex gap-4 p-4">
                <Link href={`/product/${item.id}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </Link>
                <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <Link href={`/product/${item.id}`} className="font-semibold hover:text-purple-200 transition-colors">
                      {item.name}
                    </Link>
                    <p className="text-sm text-zinc-400">{item.category}</p>
                    <p className="mt-1 font-medium text-purple-400">
                      {formatPrice(item.price)}
                    </p>
                    {outOfStock && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-red-400">
                        <AlertTriangle className="h-3 w-3" />
                        Out of stock — remove this item
                      </p>
                    )}
                    {!outOfStock && atMax && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-amber-400">
                        <AlertTriangle className="h-3 w-3" />
                        Max quantity reached — only {stock} in stock
                      </p>
                    )}
                    {!outOfStock && !atMax && stock <= 5 && (
                      <p className="mt-1 text-xs text-amber-400">
                        Only {stock} left in stock
                      </p>
                    )}
                    {!outOfStock && !atMax && stock > 5 && (
                      <p className="mt-1 text-xs text-emerald-400/90">
                        {stock} in stock
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    {!outOfStock && (
                      <div className="flex items-center rounded-lg border border-white/10">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          className="p-2 hover:bg-white/10"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="min-w-8 text-center text-sm">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={atMax}
                          className="p-2 hover:bg-white/10 disabled:opacity-30"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                    <button
                      type="button"
                      aria-label="Remove item"
                      className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                      onClick={() => removeItem(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="glass-panel h-fit p-6">
          <h2 className="text-lg font-semibold">Order Summary</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-zinc-400">
              <span>Subtotal</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Delivery</span>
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
          </div>
          <div className="mt-4 flex justify-between border-t border-white/10 pt-4 text-lg font-bold">
            <span>Total</span>
            <span className="text-purple-400">{formatPrice(total + deliveryFee)}</span>
          </div>
          <Link href="/checkout">
            <Button className="mt-6 w-full" size="lg">
              Proceed to Checkout
            </Button>
          </Link>
          <Link href="/shop" className="mt-3 block text-center text-sm text-zinc-400 hover:text-white">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
