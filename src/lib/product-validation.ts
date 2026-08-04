import type { Product } from "./types";

export interface ProductInput {
  name?: string;
  price?: number;
  category?: string;
  image?: string;
  description?: string;
  stock?: number;
  specs?: Record<string, string>;
}

function isValidPrice(price: number): boolean {
  return Number.isFinite(price) && price >= 0;
}

function isValidStock(stock: number): boolean {
  return Number.isInteger(stock) && stock >= 0;
}

export function validateProductCreate(
  body: ProductInput
):
  | { ok: true; data: Omit<Product, "id"> }
  | { ok: false; error: string } {
  const name = body.name?.trim();
  const category = body.category?.trim();
  const image = body.image?.trim();
  const description = body.description?.trim();

  if (!name || !category || !image || !description) {
    return { ok: false, error: "All product fields are required." };
  }

  if (body.price == null || !isValidPrice(body.price)) {
    return {
      ok: false,
      error: "Price must be a valid number zero or greater.",
    };
  }

  if (body.stock == null || !isValidStock(body.stock)) {
    return {
      ok: false,
      error: "Stock must be a valid whole number zero or greater.",
    };
  }

  return {
    ok: true,
    data: {
      name,
      price: body.price,
      category,
      image,
      description,
      stock: body.stock,
      specs: body.specs ?? undefined,
    },
  };
}

export function validateProductUpdate(
  body: ProductInput
):
  | { ok: true; data: Partial<Omit<Product, "id">> }
  | { ok: false; error: string } {
  const data: Partial<Omit<Product, "id">> = {};

  if (body.name !== undefined) {
    const name = body.name.trim();
    if (!name) return { ok: false, error: "Name cannot be empty." };
    data.name = name;
  }

  if (body.category !== undefined) {
    const category = body.category.trim();
    if (!category) return { ok: false, error: "Category cannot be empty." };
    data.category = category;
  }

  if (body.image !== undefined) {
    const image = body.image.trim();
    if (!image) return { ok: false, error: "Image URL cannot be empty." };
    data.image = image;
  }

  if (body.description !== undefined) {
    const description = body.description.trim();
    if (!description) {
      return { ok: false, error: "Description cannot be empty." };
    }
    data.description = description;
  }

  if (body.price !== undefined) {
    if (!isValidPrice(body.price)) {
      return {
        ok: false,
        error: "Price must be a valid number zero or greater.",
      };
    }
    data.price = body.price;
  }

  if (body.stock !== undefined) {
    if (!isValidStock(body.stock)) {
      return {
        ok: false,
        error: "Stock must be a valid whole number zero or greater.",
      };
    }
    data.stock = body.stock;
  }

  if (body.specs !== undefined) {
    data.specs = body.specs;
  }

  if (Object.keys(data).length === 0) {
    return { ok: false, error: "No valid fields to update." };
  }

  return { ok: true, data };
}
