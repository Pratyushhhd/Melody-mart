"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  LogOut,
  Music,
  Package,
  ShoppingBag,
  Users,
  ArrowLeft,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import { useState } from "react";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/users", label: "Users", icon: Users },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.replace("/login?next=/admin");
  };

  if (collapsed) {
    return (
      <aside className="flex h-full w-16 shrink-0 flex-col border-r border-white/10 bg-zinc-950">
        <div className="flex items-center justify-center border-b border-white/10 p-4">
          <div className="rounded-lg bg-purple-600/20 p-2">
            <Music className="h-5 w-5 text-purple-400" />
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-2">
          {links.map((link) => {
            const active =
              link.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                title={link.label}
                className={cn(
                  "flex items-center justify-center rounded-lg px-2 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-purple-600 text-white"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                )}
              >
                <link.icon className="h-5 w-5" />
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-white/10 p-2">
          <Link
            href="/"
            title="Back to Store"
            className="flex items-center justify-center rounded-lg px-2 py-2 text-zinc-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className="flex w-full items-center justify-center rounded-lg px-2 py-2 text-red-300 transition-colors hover:bg-red-500/10"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="flex items-center justify-center border-t border-white/10 p-3 text-zinc-500 hover:text-white"
          title="Expand"
        >
          <ChevronDown className="h-4 w-4 rotate-90" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-white/10 bg-zinc-950">
      <div className="border-b border-white/10 p-6">
        <Link href="/admin" className="flex items-center gap-3">
          <div className="rounded-lg bg-purple-600/20 p-2">
            <Music className="h-5 w-5 text-purple-400" />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight">P-MUSIC</p>
            <p className="text-[11px] text-zinc-500">Admin Panel</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-widest text-zinc-600">
          Navigation
        </p>
        {links.map((link) => {
          const active =
            link.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-purple-600/20 text-purple-300"
                  : "text-zinc-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <link.icon className={cn("h-4 w-4", active ? "text-purple-400" : "")} />
              {link.label}
              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-purple-400" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-white/10 p-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-500 transition-colors hover:bg-white/5 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Store
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 transition-colors hover:bg-red-500/10"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      <button
        type="button"
        onClick={() => setCollapsed(true)}
        className="flex items-center justify-center border-t border-white/10 p-3 text-zinc-500 hover:text-white"
        title="Collapse"
      >
        <ChevronDown className="h-4 w-4 -rotate-90" />
      </button>
    </aside>
  );
}
