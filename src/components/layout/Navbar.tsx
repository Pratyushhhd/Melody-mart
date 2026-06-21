"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState, useSyncExternalStore } from "react";
import { LayoutDashboard, Music, Search, ShoppingCart, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth";
import { useCartStore } from "@/store/cart";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

export default function Navbar() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const { user, loading, logout } = useAuthStore();
  const isClient = useIsClient();
  const [searchQuery, setSearchQuery] = useState("");

  const itemCount = isClient
    ? items.reduce((count, item) => count + item.quantity, 0)
    : 0;

  const handleLogout = async () => {
    await logout();
    window.location.assign("/");
  };

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;
    router.push(`/shop?q=${encodeURIComponent(query)}`);
  };

  return (
    <header className="fixed top-0 z-50 w-full border-b border-white/10 bg-black/80 backdrop-blur-lg">
      <div className="container mx-auto flex h-20 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="rounded-lg bg-purple-600/20 p-2">
            <Music className="h-6 w-6 text-purple-500" />
          </div>
          <span className="text-2xl font-bold">P-MUSIC</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {[
            { label: "Shop", href: "/shop" },
            { label: "About", href: "/about" },
            { label: "Contact", href: "/contact" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium transition-colors hover:text-purple-500"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <form
            onSubmit={handleSearch}
            className="hidden items-center md:flex"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search shop..."
              aria-label="Search shop"
              className="w-40 rounded-lg border border-white/10 bg-black/40 px-3 py-1.5 text-sm outline-none focus:border-purple-500 lg:w-52"
            />
          </form>
          <button
            type="button"
            aria-label="Search"
            className="rounded-lg p-2 transition-colors hover:bg-white/10 md:hidden"
            onClick={() => router.push("/shop")}
          >
            <Search className="h-5 w-5" />
          </button>

          <Link
            href="/cart"
            className="relative rounded-lg p-2 transition-colors hover:bg-white/10"
            aria-label={`Cart with ${itemCount} items`}
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-purple-600 text-[10px] text-white">
                {itemCount}
              </span>
            )}
          </Link>

          {!loading && user ? (
            <div className="flex items-center gap-2">
              {user.role === "admin" && (
                <Link href="/admin">
                  <Button size="sm" variant="outline">
                    <LayoutDashboard className="mr-1 h-4 w-4" />
                    <span className="hidden sm:inline">Admin</span>
                  </Button>
                </Link>
              )}
              <Link
                href="/account"
                className="hidden rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-white/10 sm:block"
              >
                {user.name.split(" ")[0]}
              </Link>
              <Link
                href="/account"
                className="rounded-lg p-2 transition-colors hover:bg-white/10 sm:hidden"
                aria-label="Account"
              >
                <User className="h-5 w-5" />
              </Link>
              <Button
                variant="ghost"
                size="sm"
                className="hidden md:inline-flex"
                onClick={handleLogout}
              >
                Sign Out
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/signup" className="hidden sm:block">
                <Button size="sm">Sign Up</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
