"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FailureState {
  phase: "recording" | "done" | "invalid";
  message?: string;
}

function FailureContent() {
  const searchParams = useSearchParams();
  const data = searchParams.get("data");
  const [state, setState] = useState<FailureState>(
    data ? { phase: "recording" } : { phase: "done" }
  );
  const startedRef = useRef(false);

  useEffect(() => {
    if (!data || startedRef.current) return;
    startedRef.current = true;

    let cancelled = false;

    const record = async () => {
      try {
        const response = await fetch("/api/payments/esewa/fail", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ data, outcome: "cancelled" }),
        });
        const result = (await response.json()) as { error?: string };
        if (!cancelled) {
          setState({
            phase: "done",
            message:
              !response.ok && result.error
                ? result.error
                : "Your payment was not completed, so you were not charged and no stock was reserved.",
          });
        }
      } catch {
        if (!cancelled) {
          setState({ phase: "done" });
        }
      }
    };

    record();
    return () => {
      cancelled = true;
    };
  }, [data]);

  if (state.phase === "recording") {
    return (
      <div className="flex flex-col items-center text-center">
        <Loader2 className="mb-4 h-8 w-8 animate-spin text-purple-400" />
        <h1 className="text-2xl font-bold">Processing payment result...</h1>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center">
      <XCircle className="mb-4 h-14 w-14 text-red-400" strokeWidth={1.8} />
      <h1 className="text-3xl font-bold">Payment Not Completed</h1>
      <p className="mt-3 max-w-md text-zinc-400">
        {state.message ||
          "The eSewa payment was cancelled or failed. You were not charged."}
      </p>
      <p className="mt-2 max-w-md text-sm text-zinc-500">
        Your cart is still saved — you can try paying again whenever you are
        ready.
      </p>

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

export default function EsewaFailurePage() {
  return (
    <div className="container mx-auto flex min-h-[70vh] items-center justify-center px-4 py-16">
      <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin text-purple-400" />}>
        <FailureContent />
      </Suspense>
    </div>
  );
}
