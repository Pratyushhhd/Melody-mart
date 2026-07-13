"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, PackageOpen } from "lucide-react";
import ProductCard from "@/components/layout/ProductCard";
import { getCategoriesFromProducts } from "@/lib/data";
import type { Product } from "@/lib/types";

function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03]">
      <div className="skeleton aspect-square w-full" />
      <div className="flex flex-col gap-3 p-5">
        <div className="skeleton h-3.5 w-24" />
        <div className="skeleton h-6 w-3/4" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-2/3" />
        <div className="mt-2 flex items-center justify-between">
          <div className="skeleton h-7 w-28" />
          <div className="skeleton h-4 w-16" />
        </div>
        <div className="skeleton mt-1 h-12 w-full rounded-xl" />
      </div>
    </div>
  );
}

function EmptyState({ query, category }: { query: string; category: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03]">
        <PackageOpen className="h-10 w-10 text-zinc-500" />
      </div>
      <h3 className="mb-2 text-xl font-semibold text-white">
        {query ? "No products found" : "No products yet"}
      </h3>
      <p className="max-w-sm text-sm leading-relaxed text-zinc-400">
        {query
          ? `We couldn't find any products matching "${query}"${
              category !== "All" ? ` in ${category}` : ""
            }. Try a different search term or browse all categories.`
          : category !== "All"
            ? `There are no products in the ${category} category yet.`
            : "Products will appear here once they are added to the catalog."}
      </p>
    </div>
  );
}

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
    <div className="container mx-auto px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-12">
        <p className="mb-3 text-sm font-medium uppercase tracking-widest text-purple-400">
          Collection
        </p>
        <h1 className="text-3xl font-bold tracking-tight md:text-5xl">
          Shop
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-zinc-400">
          Browse our collection of instruments and audio equipment.
        </p>
        {query && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-2 text-sm text-zinc-300 backdrop-blur-sm">
            <Search className="h-3.5 w-3.5 text-zinc-500" />
            Showing results for &quot;{searchParams.get("q")}&quot;
          </div>
        )}
      </div>

      {/* Error */}
      {loadError && (
        <div className="mb-8 rounded-2xl border border-red-500/20 bg-red-500/5 px-5 py-4 text-sm text-red-300 backdrop-blur-sm">
          {loadError}
        </div>
      )}

      {/* Category Filters */}
      <div className="mb-10 flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setActiveCategory(category)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300 ${
              activeCategory === category
                ? "border-purple-500/30 bg-purple-600 text-white shadow-[0_0_20px_rgba(147,51,234,0.25)]"
                : "border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:border-white/[0.15] hover:bg-white/[0.06] hover:text-white"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : loadError ? null : filteredProducts.length === 0 ? (
        <EmptyState query={query} category={activeCategory} />
      ) : (
        <>
          <p className="mb-6 text-sm text-zinc-500">
            {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
