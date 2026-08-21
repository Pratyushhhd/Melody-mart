"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { Heart, ShoppingCart, Check, AlertTriangle } from "lucide-react";
import { ProductImage } from "@/components/ui/product-image";
import { QuantitySelector } from "@/components/ui/quantity-selector";
import { useCartStore } from "@/store/cart";
import { formatPrice, cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [selectedQuantity, setSelectedQuantity] = useState(1);

  const stock = product.stock ?? 0;
  const inStock = stock > 0;
  const lowStock = stock > 0 && stock <= 5;
  const maxQuantity = Math.max(stock, 1);
  const quantity = Math.min(selectedQuantity, maxQuantity);

  const handleQuantityChange = useCallback(
    (next: number) => {
      setSelectedQuantity(Math.min(Math.max(next, 1), Math.max(stock, 1)));
    },
    [stock]
  );

  const handleAdd = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (added || !inStock) return;
      addItem(product, quantity);
      setAdded(true);
      setSelectedQuantity(1);
      window.setTimeout(() => setAdded(false), 1800);
    },
    [added, addItem, inStock, product, quantity]
  );

  const handleWishlist = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setWishlisted((prev) => !prev);
  }, []);

  return (
    <Link href={`/product/${product.id}`}>
      <motion.article
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        whileHover={{ y: -8 }}
        viewport={{ once: true, amount: 0.15, margin: "40px" }}
        transition={{
          duration: 0.5,
          ease: "easeOut",
          delay: (index % 4) * 0.08,
        }}
        className={cn(
          "group relative flex flex-col overflow-hidden rounded-2xl",
          "border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl",
          "shadow-[0_4px_24px_rgba(0,0,0,0.2)]",
          "transition-shadow duration-300",
          "hover:border-purple-500/20 hover:shadow-[0_8px_40px_rgba(147,51,234,0.15),0_0_0_1px_rgba(147,51,234,0.08)]"
        )}
      >
        {/* Image Section */}
        <div className="relative aspect-square overflow-hidden bg-zinc-900/80">
          <ProductImage
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
          />

          {/* Gradient Overlay */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-350 group-hover:opacity-100" />

          {/* Top Badges */}
          <div className="absolute left-3 top-3 z-10 flex items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-white/10 bg-black/50 px-3 py-1 text-xs font-medium text-zinc-200 backdrop-blur-md">
              {product.category}
            </span>
          </div>

          {/* Wishlist Button */}
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className={cn(
              "absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full",
              "border border-white/10 backdrop-blur-md transition-all duration-300",
              wishlisted
                ? "border-pink-500/30 bg-pink-500/20"
                : "bg-black/40 hover:bg-black/60"
            )}
          >
            <Heart
              className={cn(
                "h-4 w-4 transition-all duration-300",
                wishlisted
                  ? "scale-110 fill-pink-400 text-pink-400"
                  : "text-zinc-300 group-hover:text-white"
              )}
            />
          </button>

          {/* Stock Badge */}
          {!inStock && (
            <div className="absolute bottom-3 left-3 z-10">
              <span className="inline-flex items-center gap-1 rounded-full border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-red-400 backdrop-blur-md">
                Out of Stock
              </span>
            </div>
          )}
          {lowStock && (
            <div className="absolute bottom-3 left-3 z-10">
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-400 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                Only {stock} left
              </span>
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="flex flex-1 flex-col gap-3 p-5">
          {/* Title */}
          <h3 className="line-clamp-2 text-[22px] font-bold leading-tight tracking-tight text-white transition-colors duration-300 group-hover:text-purple-200">
            {product.name}
          </h3>

          {/* Description */}
          <p className="line-clamp-2 text-[15px] leading-relaxed text-zinc-400">
            {product.description}
          </p>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Price + Stock Row */}
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold tracking-tight text-purple-400">
              {formatPrice(product.price)}
            </span>
            {stock > 5 && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                <Check className="h-3 w-3" />
                {stock} in stock
              </span>
            )}
            {lowStock && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-400">
                <AlertTriangle className="h-3 w-3" />
                Only {stock} left
              </span>
            )}
            {!inStock && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-red-400">
                <AlertTriangle className="h-3 w-3" />
                Out of Stock
              </span>
            )}
          </div>

          {/* Quantity Selector */}
          <div className="mt-1">
            <QuantitySelector
              value={quantity}
              onChange={handleQuantityChange}
              min={1}
              max={maxQuantity}
              disabled={!inStock}
            />
            {inStock && quantity >= stock && (
              <p className="mt-1.5 text-center text-[11px] font-medium text-amber-400/90">
                Max available: {stock}
              </p>
            )}
          </div>

          {/* Add to Cart Button */}
          <button
            type="button"
            onClick={handleAdd}
            disabled={added || !inStock}
            className={cn(
              "relative mt-1 flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-300",
              !inStock
                ? "cursor-not-allowed bg-zinc-800 text-zinc-500"
                : added
                  ? "bg-emerald-500/90 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                  : "bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-[0_0_20px_rgba(147,51,234,0.25)] hover:from-purple-500 hover:to-purple-400 hover:shadow-[0_0_30px_rgba(147,51,234,0.4)] hover:scale-[1.02] active:scale-[0.98]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 focus-visible:ring-offset-black",
              "disabled:cursor-default disabled:hover:scale-100"
            )}
          >
            {!inStock ? (
              "Out of Stock"
            ) : added ? (
              <>
                <Check className="h-4 w-4" />
                Added to Cart
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </>
            )}
          </button>
        </div>
      </motion.article>
    </Link>
  );
}
