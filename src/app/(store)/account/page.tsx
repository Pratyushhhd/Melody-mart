"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { LayoutDashboard, LogOut, ShoppingBag, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth";

function AccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, logout } = useAuthStore();
  const deniedAdmin = searchParams.get("denied") === "admin";

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  const handleLogout = async () => {
    await logout();
    window.location.assign("/");
  };

  if (loading || !user) {
    return (
      <div className="container mx-auto flex min-h-[50vh] items-center justify-center px-4 py-10">
        <p className="text-zinc-400">Loading account...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-10">
      <div className="glass-panel p-8">
        {deniedAdmin && (
          <p className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            Admin access is restricted to accounts with the admin role. Ask an
            existing admin to upgrade your account from the Users page.
          </p>
        )}

        <div className="flex items-start gap-4">
          <div className="rounded-full bg-purple-600/20 p-3">
            <User className="h-6 w-6 text-purple-400" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">My Account</h1>
            <p className="mt-1 text-zinc-400">Signed in as {user.email}</p>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <div className="rounded-lg border border-white/10 bg-black/20 p-4">
            <p className="text-sm text-zinc-400">Name</p>
            <p className="mt-1 font-medium">{user.name}</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-black/20 p-4">
            <p className="text-sm text-zinc-400">Email</p>
            <p className="mt-1 font-medium">{user.email}</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-black/20 p-4">
            <p className="text-sm text-zinc-400">Role</p>
            <p className="mt-1 font-medium capitalize">{user.role}</p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {user.role === "admin" && (
            <Link href="/admin" className="flex-1">
              <Button className="w-full">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Admin Dashboard
              </Button>
            </Link>
          )}
          <Link href="/shop" className="flex-1">
            <Button variant="outline" className="w-full">
              <ShoppingBag className="mr-2 h-4 w-4" />
              Continue Shopping
            </Button>
          </Link>
          <Button
            variant="ghost"
            className="flex-1 text-red-300 hover:bg-red-500/10 hover:text-red-200"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto flex min-h-[50vh] items-center justify-center px-4 py-10">
          <p className="text-zinc-400">Loading account...</p>
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
