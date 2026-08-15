import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getProducts } from "@/lib/products-db";
import { getAllUsers } from "@/lib/users-db";
import { getOrderCount, getOrderCountByStatus } from "@/lib/orders-db";
import { connectMongoose } from "@/lib/mongoose";
import { OrderModel } from "@/models/Order";

export const dynamic = "force-dynamic";

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function lastMonthsKeys(count: number): string[] {
  const keys: string[] = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    keys.push(key);
  }
  return keys;
}

interface MonthBucket {
  _id: string;
  revenue?: number;
  orders?: number;
}

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  await connectMongoose();

  const [products, users, orderCount, pendingOrders, revenueAgg, topProducts, statusAgg] =
    await Promise.all([
      getProducts(),
      getAllUsers(),
      getOrderCount(),
      getOrderCountByStatus("pending"),
      OrderModel.aggregate<MonthBucket>([
        { $match: { status: { $ne: "cancelled" } } },
        {
          $project: {
            total: 1,
            monthKey: {
              $dateToString: {
                format: "%Y-%m",
                date: {
                  $convert: {
                    input: "$createdAt",
                    to: "date",
                    onError: null,
                    onNull: null,
                  },
                },
              },
            },
          },
        },
        {
          $group: {
            _id: "$monthKey",
            revenue: { $sum: "$total" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      OrderModel.aggregate<{
        _id: { productId: string; name: string; image: string };
        quantity: number;
        revenue: number;
      }>([
        { $match: { status: { $ne: "cancelled" } } },
        { $unwind: "$items" },
        {
          $group: {
            _id: {
              productId: "$items.productId",
              name: "$items.name",
              image: "$items.image",
            },
            quantity: { $sum: "$items.quantity" },
            revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
          },
        },
        { $sort: { quantity: -1 } },
        { $limit: 5 },
      ]),
      OrderModel.aggregate<{ _id: string; count: number }>([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
    ]);

  const revenueByMonthMap = new Map(
    revenueAgg.map((b) => [b._id, { revenue: b.revenue ?? 0, orders: b.orders ?? 0 }])
  );

  const revenueByMonth = lastMonthsKeys(6).map((key) => {
    const bucket = revenueByMonthMap.get(key);
    const [year, month] = key.split("-");
    return {
      key,
      label: `${MONTH_LABELS[Number(month) - 1]} ${year.slice(2)}`,
      revenue: bucket?.revenue ?? 0,
      orders: bucket?.orders ?? 0,
    };
  });

  const revenue = revenueAgg.reduce((sum, b) => sum + (b.revenue ?? 0), 0);

  const categories = new Set(products.map((product) => product.category));

  const validStatuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
  const ordersByStatusMap = new Map(statusAgg.map((s) => [s._id, s.count]));
  const ordersByStatus = validStatuses.map((status) => ({
    status,
    count: ordersByStatusMap.get(status) ?? 0,
  }));

  return NextResponse.json({
    stats: {
      productCount: products.length,
      userCount: users.length,
      adminCount: users.filter((user) => user.role === "admin").length,
      categoryCount: categories.size,
      orderCount,
      pendingOrders,
      revenue,
      revenueByMonth,
      topProducts: topProducts.map((p) => ({
        productId: p._id.productId,
        name: p._id.name,
        image: p._id.image,
        quantity: p.quantity,
        revenue: p.revenue,
      })),
      ordersByStatus,
    },
  });
}
