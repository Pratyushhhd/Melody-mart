import { randomUUID } from "crypto";
import { getCollection } from "./mongodb";
import { defaultProducts } from "./data";
import type { Product } from "./types";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface ProductDocument extends Product {}

const COLLECTION = "products";

let seeded = false;

async function ensureSeeded(): Promise<void> {
  if (seeded) return;
  const col = await getCollection<ProductDocument>(COLLECTION);
  const count = await col.countDocuments();
  if (count === 0 && defaultProducts.length > 0) {
    await col.insertMany(defaultProducts as ProductDocument[]);
  }
  seeded = true;
}

function toProduct(doc: ProductDocument): Product {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _id, ...rest } = doc as ProductDocument & { _id?: unknown };
  return rest;
}

export async function getProducts(): Promise<Product[]> {
  await ensureSeeded();
  const col = await getCollection<ProductDocument>(COLLECTION);
  const docs = await col.find().toArray();
  return docs.map(toProduct);
}

export async function getProductById(id: string): Promise<Product | undefined> {
  await ensureSeeded();
  const col = await getCollection<ProductDocument>(COLLECTION);
  const doc = await col.findOne({ id });
  return doc ? toProduct(doc) : undefined;
}

export async function createProduct(
  input: Omit<Product, "id">
): Promise<Product> {
  await ensureSeeded();
  const col = await getCollection<ProductDocument>(COLLECTION);

  const product: Product = {
    id: randomUUID(),
    name: input.name.trim(),
    price: input.price,
    category: input.category.trim(),
    image: input.image.trim(),
    description: input.description.trim(),
    stock: input.stock,
    specs: input.specs,
  };

  await col.insertOne(product as ProductDocument);
  return product;
}

export async function updateProduct(
  id: string,
  input: Partial<Omit<Product, "id">>
): Promise<Product | null> {
  await ensureSeeded();
  const col = await getCollection<ProductDocument>(COLLECTION);
  const doc = await col.findOne({ id });
  if (!doc) return null;

  const updateFields: Record<string, unknown> = {};
  if (input.name !== undefined) updateFields.name = input.name.trim();
  if (input.category !== undefined) updateFields.category = input.category.trim();
  if (input.image !== undefined) updateFields.image = input.image.trim();
  if (input.description !== undefined) updateFields.description = input.description.trim();
  if (input.price !== undefined) updateFields.price = input.price;
  if (input.stock !== undefined) updateFields.stock = input.stock;
  if (input.specs !== undefined) updateFields.specs = input.specs;

  if (Object.keys(updateFields).length > 0) {
    await col.updateOne({ id }, { $set: updateFields });
  }

  const updated = await col.findOne({ id });
  if (!updated) return null;
  return toProduct(updated);
}

export async function deleteProduct(id: string): Promise<boolean> {
  await ensureSeeded();
  const col = await getCollection<ProductDocument>(COLLECTION);
  const result = await col.deleteOne({ id });
  return result.deletedCount > 0;
}

export async function decrementStock(
  id: string,
  quantity: number
): Promise<boolean> {
  const col = await getCollection<ProductDocument>(COLLECTION);
  const result = await col.updateOne(
    { id, stock: { $gte: quantity } },
    { $inc: { stock: -quantity } }
  );
  return result.modifiedCount > 0;
}

export async function restoreStock(
  id: string,
  quantity: number
): Promise<void> {
  const col = await getCollection<ProductDocument>(COLLECTION);
  await col.updateOne({ id }, { $inc: { stock: quantity } });
}
