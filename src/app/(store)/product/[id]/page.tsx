"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/ui/product-image";
import { useCartStore } from "@/store/cart";
import { formatPrice, cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

function getDeterministicRating(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  const base = 3.5 + (Math.abs(hash) % 16) / 10;
  return Math.min(5, Math.round(base * 10) / 10);
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            "h-4 w-4",
            star <= Math.round(rating)
              ? "fill-yellow-400 text-yellow-400"
              : "fill-zinc-700 text-zinc-700"
          )}
        />
      ))}
      <span className="ml-1.5 text-sm font-medium text-zinc-400">{rating}</span>
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const addItem = useCartStore((state) => state.addItem);
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let cancelled = false;

    params.then(({ id }) => {
      fetch(`/api/products/${id}`)
        .then(async (response) => {
          if (cancelled) return;
          if (!response.ok) throw new Error("Not found");
          const data = (await response.json()) as {
            product: Product;
            related: Product[];
          };
          setProduct(data.product);
          setRelated(data.related);
        })
        .catch(() => {
          if (!cancelled) setError("Product not found.");
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    });

    return () => {
      cancelled = true;
    };
  }, [params]);

  const handleAdd = useCallback(() => {
    if (!product || added) return;
    const cartItem = items.find((i) => i.id === product.id);
    const currentQty = cartItem?.quantity ?? 0;
    const targetQty = currentQty + quantity;
    if (targetQty > (product.stock ?? 0)) return;
    if (cartItem) {
      updateQuantity(product.id, targetQty);
    } else {
      for (let i = 0; i < quantity; i++) {
        addItem(product);
      }
    }
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }, [product, added, quantity, items, addItem, updateQuantity]);

  if (loading) {
    return (
      <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-10">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-purple-400 border-t-transparent" />
        <p className="ml-3 text-zinc-400">Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center">
        <Package className="mb-4 h-12 w-12 text-zinc-500" />
        <h1 className="text-2xl font-bold">Product Not Found</h1>
        <p className="mt-2 text-zinc-400">
          The product you&apos;re looking for doesn&apos;t exist or has been removed.
        </p>
        <Link href="/shop" className="mt-6">
          <Button>Browse Shop</Button>
        </Link>
      </div>
    );
  }

  const rating = getDeterministicRating(product.id);
  const stock = product.stock ?? 0;
  const inStock = stock > 0;
  const lowStock = stock > 0 && stock <= 5;
  const specs = product.specs ? Object.entries(product.specs) : [];

  return (
    <div className="container mx-auto px-4 py-10">
      <Link
        href="/shop"
        className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to shop
      </Link>

      {/* Product Detail */}
      <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900/80">
          <ProductImage
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute left-4 top-4 z-10">
            <span className="inline-flex items-center rounded-full border border-white/10 bg-black/50 px-3 py-1 text-xs font-medium text-zinc-200 backdrop-blur-md">
              {product.category}
            </span>
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col gap-6">
          <div>
            <StarRating rating={rating} />
            <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              {product.name}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-zinc-400">
              {product.description}
            </p>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold tracking-tight text-purple-400">
              {formatPrice(product.price)}
            </span>
          </div>

          {/* Stock Status */}
          <div className="flex items-center gap-2">
            {inStock ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" />
                <span className="text-sm font-medium text-emerald-400">
                  {lowStock ? `Only ${stock} left` : `${stock} in stock`}
                </span>
                {lowStock && (
                  <span className="ml-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-400">
                    Order soon
                  </span>
                )}
              </>
            ) : (
              <span className="text-sm font-medium text-red-400">
                Out of Stock
              </span>
            )}
          </div>

          {/* Quantity + Add to Cart */}
          {inStock && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center rounded-lg border border-white/10">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  className="p-3 hover:bg-white/10"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-10 text-center text-sm font-medium">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  className="p-3 hover:bg-white/10"
                  onClick={() =>
                    setQuantity((q) => Math.min(stock, q + 1))
                  }
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <Button
                onClick={handleAdd}
                disabled={added}
                size="lg"
                className="flex-1"
              >
                {added ? (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Add to Cart
                    {quantity > 1 && ` (${quantity})`}
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Specs */}
          {specs.length > 0 && (
            <div className="glass-panel p-6">
              <h2 className="mb-4 text-lg font-semibold">Specifications</h2>
              <dl className="space-y-3">
                {specs.map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-baseline justify-between border-b border-white/[0.06] pb-3 last:border-0 last:pb-0"
                  >
                    <dt className="text-sm text-zinc-500">{key}</dt>
                    <dd className="text-sm font-medium text-zinc-200">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 text-2xl font-bold">Related Products</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <Link key={p.id} href={`/product/${p.id}`}>
                <article className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] transition-all duration-300 hover:-translate-y-1 hover:border-purple-500/20">
                  <div className="relative aspect-square overflow-hidden bg-zinc-900/80">
                    <ProductImage
                      src={p.image}
                      alt={p.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="line-clamp-1 font-semibold text-white transition-colors group-hover:text-purple-200">
                      {p.name}
                    </h3>
                    <p className="mt-1 text-lg font-bold text-purple-400">
                      {formatPrice(p.price)}
                    </p>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
