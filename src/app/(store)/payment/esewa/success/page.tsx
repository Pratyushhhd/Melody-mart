"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, SearchX, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart";
import { formatPrice } from "@/lib/utils";

interface VerifyOrderInfo {
  orderId: string;
  total: number;
  status: string;
  paymentStatus: string;
  referenceId?: string;
}

type VerifyState =
  | { phase: "verifying" }
  | { phase: "paid"; order: VerifyOrderInfo }
  | { phase: "pending"; message?: string; order?: VerifyOrderInfo }
  | { phase: "unreachable"; message: string }
  | {
      phase: "failed";
      message: string;
      order?: VerifyOrderInfo;
      kind: "cancelled" | "verification_failed" | "invalid" | "out_of_stock" | "conflict";
    };

function SuccessContent() {
  const searchParams = useSearchParams();
  const data = searchParams.get("data");
  const clearCart = useCartStore((state) => state.clearCart);

  const [state, setState] = useState<VerifyState>(
    data ? { phase: "verifying" } : { phase: "failed", message: "", kind: "invalid" }
  );
  const cartClearedRef = useRef(false);
  const verifyStartedRef = useRef(false);

  useEffect(() => {
    if (!data || verifyStartedRef.current) return;
    verifyStartedRef.current = true;

    let cancelled = false;

    const verify = async () => {
      try {
        const response = await fetch("/api/payments/esewa/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ data }),
        });
        const result = (await response.json()) as {
          status?: string;
          error?: string;
          message?: string;
          order?: VerifyOrderInfo;
        };

        if (cancelled) return;

        if (!response.ok) {
          const kind =
            (result.status as Extract<VerifyState, { phase: "failed" }>["kind"]) ??
            "verification_failed";
          setState({
            phase: "failed",
            message:
              result.error || "We could not verify this payment with eSewa.",
            order: result.order,
            kind,
          });
          return;
        }

        if (result.status === "paid") {
          setState({ phase: "paid", order: result.order! });
          return;
        }

        if (result.status === "pending") {
          setState({
            phase: "pending",
            message: result.message,
            order: result.order,
          });
          return;
        }

        setState({
          phase: "unreachable",
          message:
            result.error ||
            "Could not reach eSewa to verify your payment. Your order is still pending.",
        });
      } catch {
        if (!cancelled) {
          setState({
            phase: "unreachable",
            message:
              "Network problem while verifying your payment. Your order is still pending — please retry in a moment.",
          });
        }
      }
    };

    verify();
    return () => {
      cancelled = true;
    };
  }, [data]);

  // Clear the cart only after the server has confirmed the payment.
  useEffect(() => {
    if (state.phase === "paid" && !cartClearedRef.current) {
      cartClearedRef.current = true;
      clearCart();
    }
  }, [state.phase, clearCart]);

  if (state.phase === "verifying") {
    return (
      <div className="flex flex-col items-center text-center">
        <Loader2 className="mb-4 h-10 w-10 animate-spin text-purple-400" />
        <h1 className="text-2xl font-bold">Verifying your payment...</h1>
        <p className="mt-2 max-w-md text-zinc-400">
          We are confirming your transaction with eSewa. Please do not close
          this page.
        </p>
      </div>
    );
  }

  if (state.phase === "paid") {
    return (
      <div className="flex flex-col items-center text-center">
        <CheckCircle2 className="mb-4 h-14 w-14 text-emerald-400" strokeWidth={1.8} />
        <h1 className="text-3xl font-bold">Payment Successful</h1>
        <p className="mt-3 max-w-md text-zinc-400">
          Your payment was received and verified with eSewa. Your order is
          confirmed.
        </p>

        <dl className="mt-6 w-full max-w-sm space-y-2 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 text-sm">
          <div className="flex justify-between">
            <dt className="text-zinc-400">Order Number</dt>
            <dd className="font-mono text-zinc-200">{state.order.orderId}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-400">Amount Paid</dt>
            <dd className="font-semibold text-purple-400">
              {formatPrice(state.order.total)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-400">Payment Status</dt>
            <dd className="font-medium capitalize text-emerald-400">Paid</dd>
          </div>
          {state.order.referenceId && (
            <div className="flex justify-between">
              <dt className="text-zinc-400">Transaction Ref</dt>
              <dd className="font-mono text-zinc-300">
                {state.order.referenceId}
              </dd>
            </div>
          )}
        </dl>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/account">
            <Button>View My Orders</Button>
          </Link>
          <Link href="/shop">
            <Button variant="outline">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (state.phase === "pending") {
    return (
      <div className="flex flex-col items-center text-center">
        <Loader2 className="mb-4 h-12 w-12 animate-spin text-amber-400" />
        <h1 className="text-2xl font-bold">Payment Processing</h1>
        <p className="mt-2 max-w-md text-zinc-400">
          {state.message ||
            "eSewa reports that your payment is still processing."}{" "}
          You can check the status in My Orders shortly.
        </p>
        {state.order && (
          <p className="mt-4 text-sm text-zinc-500">
            Order Number:{" "}
            <span className="font-mono text-zinc-300">{state.order.orderId}</span>
          </p>
        )}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button variant="outline" onClick={() => window.location.reload()}>
            Retry Verification
          </Button>
          <Link href="/account">
            <Button variant="ghost">Go to My Orders</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (state.phase === "unreachable") {
    return (
      <div className="flex flex-col items-center text-center">
        <SearchX className="mb-4 h-12 w-12 text-amber-400" />
        <h1 className="text-2xl font-bold">Verification Unavailable</h1>
        <p className="mt-2 max-w-md text-zinc-400">{state.message}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button onClick={() => window.location.reload()}>Retry Now</Button>
          <Link href="/account">
            <Button variant="outline">View My Orders</Button>
          </Link>
        </div>
      </div>
    );
  }

  // failed
  const title =
    state.kind === "cancelled"
      ? "Payment Cancelled"
      : state.kind === "out_of_stock"
        ? "Order Could Not Be Confirmed"
        : state.kind === "conflict"
          ? "Order Already Processed"
          : "Payment Verification Failed";

  return (
    <div className="flex flex-col items-center text-center">
      <XCircle className="mb-4 h-14 w-14 text-red-400" strokeWidth={1.8} />
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-3 max-w-md text-zinc-400">{state.message}</p>

      {state.order && (
        <dl className="mt-6 w-full max-w-sm space-y-2 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 text-sm">
          <div className="flex justify-between">
            <dt className="text-zinc-400">Order Number</dt>
            <dd className="font-mono text-zinc-200">{state.order.orderId}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-400">Amount</dt>
            <dd className="font-semibold text-purple-400">
              {formatPrice(state.order.total)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-400">Payment Status</dt>
            <dd className="font-medium capitalize text-red-400">
              {state.order.paymentStatus}
            </dd>
          </div>
        </dl>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/cart">
          <Button>Try Again</Button>
        </Link>
        <Link href="/shop">
          <Button variant="outline">Continue Shopping</Button>
        </Link>
      </div>
    </div>
  );
}

export default function EsewaSuccessPage() {
  return (
    <div className="container mx-auto flex min-h-[70vh] items-center justify-center px-4 py-16">
      <Suspense
        fallback={
          <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
        }
      >
        <SuccessContent />
      </Suspense>
    </div>
  );
}
