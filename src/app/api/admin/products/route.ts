import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { validateProductCreate } from "@/lib/product-validation";
import { createProduct, getProducts } from "@/lib/products-db";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const products = await getProducts();
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = (await request.json()) as {
      name?: string;
      price?: number;
      category?: string;
      image?: string;
      description?: string;
      stock?: number;
      specs?: Record<string, string>;
    };

    const validation = validateProductCreate(body);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const product = await createProduct(validation.data);
    return NextResponse.json({ product });
  } catch {
    return NextResponse.json(
      { error: "Could not create product." },
      { status: 500 }
    );
  }
}
