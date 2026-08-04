"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Trash2, Search, AlertCircle, Package, Loader2, Boxes } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductImage } from "@/components/ui/product-image";
import { isAllowedImageHost } from "@/lib/image-hosts";
import { formatPrice, cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

const emptyForm = {
  name: "",
  price: "",
  category: "",
  image: "",
  description: "",
  stock: "",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    let cancelled = false;

    fetch("/api/admin/products", { credentials: "include" })
      .then(async (response) => {
        if (cancelled) return;
        if (!response.ok) throw new Error("Failed to load products");
        const data = (await response.json()) as { products: Product[] };
        setProducts(data.products);
      })
      .catch(() => {
        if (!cancelled) setLoadError("Could not load products.");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const categories = useMemo(() => {
    const cats = new Set(products.map((p) => p.category));
    return Array.from(cats).sort();
  }, [products]);

  const filtered = useMemo(() => {
    let result = products;
    if (categoryFilter !== "all") {
      result = result.filter((p) => p.category === categoryFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    return result;
  }, [products, search, categoryFilter]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
  };

  const startEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      price: String(product.price),
      category: product.category,
      image: product.image,
      description: product.description,
      stock: String(product.stock ?? 0),
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      name: form.name,
      price: Number(form.price),
      category: form.category,
      image: form.image,
      description: form.description,
      stock: Number(form.stock),
    };

    try {
      const response = await fetch(
        editingId ? `/api/admin/products/${editingId}` : "/api/admin/products",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not save product.");
        return;
      }

      resetForm();
      const refresh = await fetch("/api/admin/products", {
        credentials: "include",
      });
      if (refresh.ok) {
        const refreshed = (await refresh.json()) as { products: Product[] };
        setProducts(refreshed.products);
      }
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this product?")) return;

    const response = await fetch(`/api/admin/products/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      setError(data.error ?? "Could not delete product.");
      return;
    }

    const refreshed = await fetch("/api/admin/products", {
      credentials: "include",
    });
    if (refreshed.ok) {
      const data = (await refreshed.json()) as { products: Product[] };
      setProducts(data.products);
    }
  };

  const totalStock = useMemo(
    () => products.reduce((sum, p) => sum + (p.stock ?? 0), 0),
    [products]
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Products</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Manage your store catalog — add, edit or remove products.
        </p>
      </div>

      {loadError && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-300">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {loadError}
        </div>
      )}

      <div className="grid gap-8 xl:grid-cols-[400px_1fr]">
        <div className="h-fit space-y-4">
          <form className="glass-panel p-6" onSubmit={handleSubmit}>
            <div className="mb-4 flex items-center gap-2">
              {editingId ? (
                <Pencil className="h-4 w-4 text-purple-400" />
              ) : (
                <Plus className="h-4 w-4 text-purple-400" />
              )}
              <h2 className="font-semibold">
                {editingId ? "Edit Product" : "Add Product"}
              </h2>
            </div>

            {error && (
              <p className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                {error}
              </p>
            )}

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                  Product Name
                </label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  placeholder="e.g. Fender Stratocaster"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                    Price (Rs.)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                    placeholder="e.g. 85000"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                    Stock
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    required
                    placeholder="e.g. 10"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                  Category
                </label>
                <Input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  required
                  placeholder="e.g. Guitars"
                  list="categories"
                />
                <datalist id="categories">
                  {categories.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                  Image URL
                </label>
                <Input
                  type="url"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                  required
                />
                {form.image && (
                  <div className="mt-3">
                    <div className="relative aspect-video overflow-hidden rounded-lg bg-zinc-900">
                      <ProductImage
                        src={form.image}
                        alt="Preview"
                        fill
                        sizes="400px"
                        className="object-contain"
                      />
                    </div>
                    {!isAllowedImageHost(form.image) && (
                      <p className="mt-2 text-xs text-amber-400">
                        This domain is not optimized but the image will still display.
                      </p>
                    )}
                  </div>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={3}
                  className="w-full rounded-lg border border-white/10 bg-black/40 px-4 py-2 text-sm outline-none transition-colors focus:border-purple-500 placeholder:text-zinc-600"
                  placeholder="Describe the product..."
                  required
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                  ) : editingId ? (
                    "Update Product"
                  ) : (
                    "Add Product"
                  )}
                </Button>
                {editingId && (
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          </form>
        </div>

        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-black/40 py-2 pl-10 pr-4 text-sm outline-none transition-colors focus:border-purple-500 placeholder:text-zinc-600"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm outline-none focus:border-purple-500"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat} className="bg-zinc-900">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3 flex items-center gap-4 text-xs text-zinc-500">
            <span className="flex items-center gap-1.5">
              <Boxes className="h-3.5 w-3.5" />
              Total stock: <span className="font-medium text-zinc-300">{totalStock} units</span>
            </span>
          </div>

          <div className="glass-panel overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-white/10 bg-white/5 text-zinc-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Product</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium">Price</th>
                    <th className="px-4 py-3 font-medium">Stock</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((product) => (
                    <tr
                      key={product.id}
                      className="border-b border-white/5 transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                            <ProductImage
                              src={product.image}
                              alt={product.name}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium">{product.name}</p>
                            <p className="mt-0.5 line-clamp-1 text-xs text-zinc-500">
                              {product.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-xs text-zinc-400">
                          {product.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-purple-400">
                        {formatPrice(product.price)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
                            (product.stock ?? 0) === 0
                              ? "border border-red-500/20 bg-red-500/10 text-red-400"
                              : (product.stock ?? 0) <= 5
                                ? "border border-amber-500/20 bg-amber-500/10 text-amber-400"
                                : "border border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                          )}
                        >
                          {(product.stock ?? 0) === 0 ? "Out of stock" : `${product.stock} units`}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => startEdit(product)}
                          >
                            <Pencil className="mr-1.5 h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-400 hover:bg-red-500/10"
                            onClick={() => handleDelete(product.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && !loadError && (
              <div className="flex flex-col items-center p-12 text-center">
                <Package className="mb-3 h-10 w-10 text-zinc-600" />
                <p className="text-sm text-zinc-500">
                  {search || categoryFilter !== "all"
                    ? "No products match your filters."
                    : "No products yet. Add your first product."}
                </p>
              </div>
            )}
          </div>

          <p className="mt-3 text-xs text-zinc-600">
            Showing {filtered.length} of {products.length} products
          </p>
        </div>
      </div>
    </div>
  );
}
