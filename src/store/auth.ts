"use client";

import { create } from "zustand";
import type { PublicUser } from "@/lib/types";

interface AuthState {
  user: PublicUser | null;
  loading: boolean;
  setUser: (user: PublicUser | null) => void;
  fetchUser: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user, loading: false }),
  fetchUser: async () => {
    try {
      const response = await fetch("/api/auth/me", {
        credentials: "include",
      });
      if (!response.ok) {
        set({ user: null, loading: false });
        return;
      }
      const data = (await response.json()) as { user: PublicUser | null };
      set({ user: data.user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },
  logout: async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    set({ user: null, loading: false });
  },
}));
