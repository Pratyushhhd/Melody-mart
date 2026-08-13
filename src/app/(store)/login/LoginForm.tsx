"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/auth";
import { getSafeRedirectPath } from "@/lib/safe-redirect";
import { getEmailValidationError, INVALID_EMAIL_MESSAGE } from "@/lib/email-validation";
import type { PublicUser } from "@/lib/types";

function getPostLoginPath(user: PublicUser, next: string | null) {
  const fallback = user.role === "admin" ? "/admin" : "/account";
  return getSafeRedirectPath(next, fallback);
}

export default function LoginForm() {
  const searchParams = useSearchParams();
  const { user, loading, setUser } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const next = searchParams.get("next");

  useEffect(() => {
    if (!loading && user) {
      window.location.assign(getPostLoginPath(user, next));
    }
  }, [loading, user, next]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    const emailError = getEmailValidationError(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const data = (await response.json()) as {
        user?: PublicUser;
        error?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Could not sign in.");
        return;
      }

      if (data.user) {
        setUser(data.user);
        window.location.assign(getPostLoginPath(data.user, next));
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || user) {
    return (
      <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-10">
        <p className="text-zinc-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-10">
      <div className="glass-panel w-full max-w-md p-8">
        <h1 className="text-2xl font-bold">Sign In</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Welcome back. Sign in to manage your account and orders.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <div>
            <label htmlFor="login-email" className="mb-2 block text-sm font-medium">
              Email
            </label>
            <Input
              id="login-email"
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

          <div>
            <label htmlFor="login-password" className="mb-2 block text-sm font-medium">
              Password
            </label>
            <Input
              id="login-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />
            <div className="mt-1 text-right">
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-purple-400 hover:text-purple-300"
              >
                Forgot Password?
              </Link>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-400">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-medium text-purple-400 hover:text-purple-300">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
