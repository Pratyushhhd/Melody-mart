import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { validateProductUpdate } from "@/lib/product-validation";
import { deleteProduct, updateProduct } from "@/lib/products-db";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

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

    const validation = validateProductUpdate(body);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const product = await updateProduct(id, validation.data);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch {
    return NextResponse.json(
      { error: "Could not update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const deleted = await deleteProduct(id);

  if (!deleted) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
