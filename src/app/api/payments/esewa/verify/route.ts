import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { connectMongoose } from "@/lib/mongoose";
import { OrderModel } from "@/models/Order";
import { decrementStock, restoreStock } from "@/lib/products-db";
import { sendOrderConfirmationEmail } from "@/lib/email";
import {
  checkEsewaTransactionStatus,
  formatAmount,
  parseEsewaCallbackData,
  verifyEsewaCallbackSignature,
} from "@/lib/esewa";
import type { Order } from "@/lib/types";

function serializeOrder(doc: {
  orderId: string;
  total: number;
  status: string;
  paymentStatus: string;
  referenceId?: string;
}): Pick<Order, "orderId" | "total" | "status" | "paymentStatus" | "referenceId"> {
  return {
    orderId: doc.orderId,
    total: doc.total,
    status: doc.status as Order["status"],
    paymentStatus: doc.paymentStatus as Order["paymentStatus"],
    referenceId: doc.referenceId,
  };
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "You must be signed in." },
      { status: 401 }
    );
  }

  let body: { data?: unknown };
  try {
    body = (await request.json()) as { data?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (typeof body.data !== "string") {
    return NextResponse.json(
      { error: "Missing payment callback data." },
      { status: 400 }
    );
  }

  const decoded = parseEsewaCallbackData(body.data);
  if (!decoded) {
    console.error("[ESEWA] Callback received with malformed data parameter");
    return NextResponse.json(
      { error: "Invalid payment response. Verification failed." },
      { status: 400 }
    );
  }

  const { payload, rawJson } = decoded;
  console.log(
    `[ESEWA] Callback received for transaction ${payload.transaction_uuid}`
  );

  await connectMongoose();

  // transactionUuid doubles as the internal orderId, so fall back to orderId —
  // this also heals lookups for orders saved before the schema was extended.
  const order = await OrderModel.findOne({
    $or: [
      { transactionUuid: payload.transaction_uuid },
      { orderId: payload.transaction_uuid },
    ],
  });
  if (!order) {
    console.error(
      `[ESEWA] No order found for transaction ${payload.transaction_uuid}`
    );
    return NextResponse.json(
      { error: "Unknown transaction. Verification failed." },
      { status: 404 }
    );
  }
  if (order.userId !== user.id) {
    return NextResponse.json(
      { error: "This order does not belong to you." },
      { status: 403 }
    );
  }

  // Idempotency: refreshing the success page or repeated callbacks must not
  // re-process an already-completed payment.
  if (order.paymentStatus === "paid") {
    return NextResponse.json({
      status: "paid",
      alreadyVerified: true,
      order: serializeOrder(order),
    });
  }

  // Validate callback integrity + identity fields before trusting anything.
  if (!verifyEsewaCallbackSignature(rawJson, payload)) {
    console.error(
      `[ESEWA] Callback signature mismatch for ${payload.transaction_uuid} — rejecting`
    );
    await OrderModel.updateOne(
      { orderId: order.orderId, paymentStatus: "pending" },
      {
        $set: {
          paymentStatus: "failed",
          failureReason: "Callback signature verification failed",
        },
      }
    );
    return NextResponse.json(
      { error: "Payment signature verification failed.", status: "verification_failed" },
      { status: 400 }
    );
  }

  const expectedTotal = formatAmount(order.total);
  const expectedAmountNumber = Number.parseFloat(expectedTotal);
  const callbackAmount =
    typeof payload.total_amount === "number"
      ? payload.total_amount
      : Number.parseFloat(payload.total_amount);

  if (
    payload.product_code !== order.productCode ||
    Math.abs(callbackAmount - expectedAmountNumber) >= 0.01
  ) {
    console.error(
      `[ESEWA] Callback validation failed for ${payload.transaction_uuid}: product_code=${payload.product_code}, amount=${callbackAmount}, expected product=${order.productCode}, amount=${expectedAmountNumber}`
    );
    await OrderModel.updateOne(
      { orderId: order.orderId, paymentStatus: "pending" },
      {
        $set: {
          paymentStatus: "failed",
          failureReason: "Callback amount/product code mismatch",
        },
      }
    );
    return NextResponse.json(
      { error: "Payment details do not match this order.", status: "verification_failed" },
      { status: 400 }
    );
  }

  // Authoritative server-to-server verification — never trust the redirect alone.
  console.log("[ESEWA] Verification request sent");
  const statusResult = await checkEsewaTransactionStatus({
    totalAmount: expectedTotal,
    transactionUuid: payload.transaction_uuid,
  });

  if (!statusResult.ok) {
    return NextResponse.json(
      {
        error:
          "Could not reach eSewa to verify your payment. Your order is still pending — please retry in a moment.",
        status: "unreachable",
        order: serializeOrder(order),
      },
      { status: 502 }
    );
  }

  if (statusResult.status === "PENDING") {
    return NextResponse.json({
      status: "pending",
      message: "Your payment is still processing at eSewa.",
      order: serializeOrder(order),
    });
  }

  if (
    statusResult.status !== "COMPLETE" ||
    !statusResult.referenceId ||
    (statusResult.productCode && statusResult.productCode !== order.productCode) ||
    statusResult.totalAmount === null ||
    Math.abs(statusResult.totalAmount - expectedAmountNumber) >= 0.01
  ) {
    const failureReason = `eSewa reported status ${statusResult.status}`;
    console.error(
      `[ESEWA] Verification failed for ${payload.transaction_uuid}: ${failureReason}`
    );
    await OrderModel.updateOne(
      { orderId: order.orderId, paymentStatus: "pending" },
      {
        $set: {
          paymentStatus:
            statusResult.status === "CANCELED" || statusResult.status === "NOT_FOUND"
              ? "cancelled"
              : "failed",
          failureReason,
        },
      }
    );
    return NextResponse.json(
      {
        error:
          statusResult.status === "CANCELED"
            ? "The payment was cancelled."
            : "We could not verify this payment with eSewa. You were not charged a completed transaction.",
        status:
          statusResult.status === "CANCELED" || statusResult.status === "NOT_FOUND"
            ? "cancelled"
            : "verification_failed",
        order: serializeOrder(await OrderModel.findOne({ orderId: order.orderId }) ?? order),
      },
      { status: 400 }
    );
  }

  // Atomically claim the pending -> paid transition (guards duplicate callbacks).
  const claimed = await OrderModel.findOneAndUpdate(
    { orderId: order.orderId, paymentStatus: "pending" },
    {
      $set: {
        paymentStatus: "paid",
        referenceId: statusResult.referenceId,
        verifiedAt: new Date(),
        status: "confirmed",
      },
    },
    { new: true }
  );

  if (!claimed) {
    const current = await OrderModel.findOne({ orderId: order.orderId });
    if (current?.paymentStatus === "paid") {
      return NextResponse.json({
        status: "paid",
        alreadyVerified: true,
        order: serializeOrder(current),
      });
    }
    return NextResponse.json(
      { error: "This order can no longer be paid online.", status: "conflict" },
      { status: 409 }
    );
  }

  // Reduce stock only after successful verification. Atomic guards prevent overselling.
  const deducted: { id: string; quantity: number }[] = [];
  let stockFailure: string | null = null;
  for (const item of claimed.items) {
    const success = await decrementStock(item.productId, item.quantity);
    if (!success) {
      stockFailure = item.name;
      break;
    }
    deducted.push({ id: item.productId, quantity: item.quantity });
  }

  if (stockFailure) {
    for (const prev of deducted) {
      await restoreStock(prev.id, prev.quantity);
    }
    await OrderModel.updateOne(
      { orderId: claimed.orderId, paymentStatus: "paid" },
      {
        $set: {
          paymentStatus: "pending",
          status: "pending",
          failureReason: `Out of stock during confirmation: ${stockFailure}`,
        },
      }
    );
    console.error(`[ESEWA] Out of stock while confirming ${claimed.orderId}`);
    return NextResponse.json(
      {
        error: `"${stockFailure}" just went out of stock and the order could not be confirmed. Please contact support about your payment.`,
        status: "out_of_stock",
      },
      { status: 409 }
    );
  }

  console.log(`[ESEWA] Order updated (paid): ${claimed.orderId}`);

  try {
    await sendOrderConfirmationEmail(claimed);
    console.log("Confirmation email sent to:", claimed.customerEmail);
  } catch (emailErr) {
    console.error(
      "Order confirmed but email sending failed:",
      emailErr instanceof Error ? emailErr.message : emailErr
    );
  }

  return NextResponse.json({
    status: "paid",
    order: serializeOrder(claimed),
  });
}
