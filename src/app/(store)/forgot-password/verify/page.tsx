"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function VerifyCodeForm() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/verify-reset-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });

      const data = (await response.json()) as {
        success?: boolean;
        error?: string;
        token?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Invalid verification code.");
        return;
      }

      if (data.token) {
        window.location.href = `/forgot-password/reset?token=${data.token}`;
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-10">
      <div className="glass-panel w-full max-w-md p-8">
        <h1 className="text-2xl font-bold">Enter Verification Code</h1>
        <p className="mt-2 text-sm text-zinc-400">
          We sent a 6-digit code to <strong>{email}</strong>. Enter it below to
          proceed.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <div>
            <label
              htmlFor="verify-code"
              className="mb-2 block text-sm font-medium"
            >
              Verification Code
            </label>
            <Input
              id="verify-code"
              type="text"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="123456"
              required
              maxLength={6}
              autoComplete="one-time-code"
              className="text-center text-lg tracking-[0.3em]"
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Verifying..." : "Verify Code"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-400">
          Didn&apos;t receive a code?{" "}
          <Link
            href="/forgot-password"
            className="font-medium text-purple-400 hover:text-purple-300"
          >
            Try again
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function VerifyCodePage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-10">
          <p className="text-zinc-400">Loading...</p>
        </div>
      }
    >
      <VerifyCodeForm />
    </Suspense>
  );
}
