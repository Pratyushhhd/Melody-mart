"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/layout/ProductCard";
import { getCategoriesFromProducts } from "@/lib/data";
import type { Product } from "@/lib/types";

export default function ShopContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q")?.trim().toLowerCase() ?? "";

  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    fetch("/api/products")
      .then(async (response) => {
        if (!response.ok) throw new Error("Failed to load products");
        const data = (await response.json()) as { products: Product[] };
        setProducts(data.products);
      })
      .catch(() => setLoadError("Could not load products. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => getCategoriesFromProducts(products),
    [products]
  );

  const filteredProducts = useMemo(() => {
    let result = products;

    if (activeCategory !== "All") {
      result = result.filter((product) => product.category === activeCategory);
    }

    if (query) {
      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query)
      );
    }

    return result;
  }, [activeCategory, products, query]);

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-10">
        <h1 className="text-3xl font-bold md:text-4xl">Shop</h1>
        <p className="mt-2 max-w-2xl text-zinc-400">
          Browse our collection of instruments and audio equipment.
        </p>
        {query && (
          <p className="mt-2 text-sm text-zinc-500">
            Showing results for &quot;{searchParams.get("q")}&quot;
          </p>
        )}
      </div>

      {loadError && (
        <p className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {loadError}
        </p>
      )}

      <div className="mb-8 flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setActiveCategory(category)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              activeCategory === category
                ? "bg-purple-600 text-white"
                : "bg-white/5 text-zinc-300 hover:bg-white/10"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-zinc-400">Loading products...</p>
      ) : loadError ? null : filteredProducts.length === 0 ? (
        <p className="text-zinc-400">
          {query
            ? "No products match your search."
            : "No products found in this category."}
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
