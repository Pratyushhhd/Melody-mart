import { randomUUID } from "crypto";
import fs from "fs/promises";
import path from "path";
import { defaultProducts } from "./data";
import type { Product } from "./types";

const PRODUCTS_FILE = path.join(process.cwd(), "data", "products.json");

async function readProducts(): Promise<Product[]> {
  try {
    const data = await fs.readFile(PRODUCTS_FILE, "utf-8");
    return JSON.parse(data) as Product[];
  } catch {
    await fs.mkdir(path.dirname(PRODUCTS_FILE), { recursive: true });
    await fs.writeFile(PRODUCTS_FILE, JSON.stringify(defaultProducts, null, 2));
    return defaultProducts;
  }
}

async function writeProducts(products: Product[]): Promise<void> {
  await fs.mkdir(path.dirname(PRODUCTS_FILE), { recursive: true });
  await fs.writeFile(PRODUCTS_FILE, JSON.stringify(products, null, 2));
}

export async function getProducts(): Promise<Product[]> {
  return readProducts();
}

export async function getProductById(id: string): Promise<Product | undefined> {
  const products = await readProducts();
  return products.find((product) => product.id === id);
}

export async function createProduct(
  input: Omit<Product, "id">
): Promise<Product> {
  const products = await readProducts();
  const product: Product = {
    id: randomUUID(),
    name: input.name.trim(),
    price: input.price,
    category: input.category.trim(),
    image: input.image.trim(),
    description: input.description.trim(),
  };

  products.push(product);
  await writeProducts(products);
  return product;
}

export async function updateProduct(
  id: string,
  input: Partial<Omit<Product, "id">>
): Promise<Product | null> {
  const products = await readProducts();
  const index = products.findIndex((product) => product.id === id);
  if (index === -1) return null;

  const updated: Product = {
    ...products[index],
    name: input.name !== undefined ? input.name.trim() : products[index].name,
    category:
      input.category !== undefined
        ? input.category.trim()
        : products[index].category,
    image:
      input.image !== undefined ? input.image.trim() : products[index].image,
    description:
      input.description !== undefined
        ? input.description.trim()
        : products[index].description,
    price: input.price !== undefined ? input.price : products[index].price,
  };

  products[index] = updated;
  await writeProducts(products);
  return updated;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const products = await readProducts();
  const next = products.filter((product) => product.id !== id);
  if (next.length === products.length) return false;
  await writeProducts(next);
  return true;
}
