"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/ui/product-image";
import { useCartStore } from "@/store/cart";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  };

  return (
    <article className="glass-panel group p-4 transition-colors hover:bg-white/5">
      <div className="relative mb-4 aspect-square overflow-hidden rounded-xl bg-zinc-900">
        <ProductImage
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2 py-1 text-xs font-medium backdrop-blur-sm">
          {product.category}
        </span>
      </div>

      <div className="space-y-2">
        <h3 className="truncate text-lg font-semibold">{product.name}</h3>
        <p className="line-clamp-2 text-sm text-zinc-400">{product.description}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xl font-bold text-purple-400">
            {formatPrice(product.price)}
          </span>
          <Button size="sm" onClick={handleAdd} disabled={added}>
            <ShoppingCart className="mr-2 h-4 w-4" />
            {added ? "Added" : "Add"}
          </Button>
        </div>
      </div>
    </article>
  );
}
