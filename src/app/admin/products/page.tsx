"use client";

import { FormEvent, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductImage } from "@/components/ui/product-image";
import { isAllowedImageHost } from "@/lib/image-hosts";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/lib/types";

const emptyForm = {
  name: "",
  price: "",
  category: "",
  image: "",
  description: "",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(false);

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

  return (
    <div>
      <h1 className="text-3xl font-bold">Products</h1>
      <p className="mt-2 text-zinc-400">Manage your store catalog.</p>

      {loadError && (
        <p className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {loadError}
        </p>
      )}

      <div className="mt-8 grid gap-8 xl:grid-cols-[360px_1fr]">
        <form className="glass-panel h-fit space-y-4 p-6" onSubmit={handleSubmit}>
          <div className="flex items-center gap-2">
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
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <div>
            <label className="mb-2 block text-sm">Name</label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm">Price (Rs.)</label>
            <Input
              type="number"
              min="0"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm">Category</label>
            <Input
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm">Image URL</label>
            <Input
              type="url"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://example.com/product.jpg"
              required
            />
            {form.image && (
              <div className="mt-3">
                <div className="relative aspect-video overflow-hidden rounded-lg bg-zinc-900">
                  <ProductImage
                    src={form.image}
                    alt="Preview"
                    fill
                    sizes="360px"
                    className="object-contain"
                  />
                </div>
                {!isAllowedImageHost(form.image) && (
                  <p className="mt-2 text-xs text-amber-300">
                    This domain is not optimized yet, but the image will still
                    display on the store.
                  </p>
                )}
              </div>
            )}
          </div>
          <div>
            <label className="mb-2 block text-sm">Description</label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              rows={3}
              className="w-full rounded-lg border border-white/10 bg-black/40 px-4 py-2 text-sm outline-none focus:border-purple-500"
              required
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "Saving..." : editingId ? "Update" : "Add Product"}
            </Button>
            {editingId && (
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>

        <div className="glass-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-white/10 bg-white/5 text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b border-white/5 hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium">{product.name}</p>
                      <p className="mt-1 line-clamp-1 text-xs text-zinc-500">
                        {product.description}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      {product.category}
                    </td>
                    <td className="px-4 py-3 text-purple-400">
                      {formatPrice(product.price)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => startEdit(product)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-300 hover:bg-red-500/10"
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
          {products.length === 0 && !loadError && (
            <p className="p-6 text-zinc-400">No products yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
