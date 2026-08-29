import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { connectMongoose } from "@/lib/mongoose";
import { OrderModel } from "@/models/Order";
import { parseEsewaCallbackData } from "@/lib/esewa";
import type { PaymentStatus } from "@/lib/types";

/**
 * Records a failed/cancelled eSewa redirect. No stock is touched and the order
 * can never become "paid" through this route — it only ever transitions a still
 * PENDING payment to failed/cancelled.
 */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  let body: { data?: unknown; outcome?: unknown; transactionUuid?: unknown };
  try {
    body = (await request.json()) as { data?: unknown; outcome?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  let transactionUuid: string | null = null;
  if (typeof body.data === "string") {
    const decoded = parseEsewaCallbackData(body.data);
    if (decoded) transactionUuid = decoded.payload.transaction_uuid;
  }
  if (!transactionUuid && typeof body.transactionUuid === "string") {
    transactionUuid = body.transactionUuid.slice(0, 64);
  }
  if (!transactionUuid) {
    return NextResponse.json(
      { error: "Missing transaction reference." },
      { status: 400 }
    );
  }

  const outcome: PaymentStatus =
    body.outcome === "failed" ? "failed" : "cancelled";

  await connectMongoose();

  // Ownership check + atomic pending -> failed/cancelled transition.
  const updated = await OrderModel.findOneAndUpdate(
    {
      transactionUuid,
      userId: user.id,
      paymentMethod: "esewa",
      paymentStatus: "pending",
    },
    {
      $set: {
        paymentStatus: outcome,
        failureReason:
          outcome === "cancelled"
            ? "Payment cancelled by user or abandoned at eSewa"
            : "Payment failed at eSewa",
      },
    },
    { new: true }
  );

  if (updated) {
    console.log(`[ESEWA] Order marked ${outcome}: ${updated.orderId}`);
  } else {
    console.log(
      `[ESEWA] Failure callback for ${transactionUuid}: no pending order to update`
    );
  }

  return NextResponse.json({ ok: true, outcome });
}
