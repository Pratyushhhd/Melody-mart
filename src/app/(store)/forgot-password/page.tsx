"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getEmailValidationError, INVALID_EMAIL_MESSAGE } from "@/lib/email-validation";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    const emailError = getEmailValidationError(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = (await response.json()) as {
        success?: boolean;
        error?: string;
        message?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Could not send verification code.");
        return;
      }

      setSuccess(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-10">
      <div className="glass-panel w-full max-w-md p-8">
        <h1 className="text-2xl font-bold">Forgot Password?</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Enter your email address and we&apos;ll send you a verification code to
          reset your password.
        </p>

        {success ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-lg border border-green-500/30 bg-green-500/10 px-3 py-2 text-sm text-green-300">
              A verification code has been sent to <strong>{email}</strong>.
              Check your inbox and enter the code below.
            </div>
            <Button
              className="w-full"
              onClick={() =>
                (window.location.href = `/forgot-password/verify?email=${encodeURIComponent(email)}`)
              }
            >
              Enter Verification Code
            </Button>
          </div>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            {error && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                {error}
              </p>
            )}

            <div>
              <label
                htmlFor="forgot-email"
                className="mb-2 block text-sm font-medium"
              >
                Email
              </label>
              <Input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(event) => {
                  const value = event.target.value;
                  setEmail(value);
                  if (error === INVALID_EMAIL_MESSAGE && !getEmailValidationError(value)) {
                    setError("");
                  }
                }}
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Sending code..." : "Send Verification Code"}
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-zinc-400">
          Remember your password?{" "}
          <Link
            href="/login"
            className="font-medium text-purple-400 hover:text-purple-300"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
