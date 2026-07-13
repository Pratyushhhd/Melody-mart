import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getProducts } from "@/lib/products-db";
import { getAllUsers } from "@/lib/users-db";
import { getOrderCount, getOrderCountByStatus } from "@/lib/orders-db";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const [products, users, orderCount, pendingOrders] = await Promise.all([
    getProducts(),
    getAllUsers(),
    getOrderCount(),
    getOrderCountByStatus("pending"),
  ]);

  const categories = new Set(products.map((product) => product.category));

  return NextResponse.json({
    stats: {
      productCount: products.length,
      userCount: users.length,
      adminCount: users.filter((user) => user.role === "admin").length,
      categoryCount: categories.size,
      orderCount,
      pendingOrders,
    },
  });
}
