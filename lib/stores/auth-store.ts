"use client";
import { create } from "zustand";
import type { User, Session } from "@supabase/supabase-js";
import type { Profile, Subscription } from "@/lib/types/database";

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  subscription: Subscription | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setSession: (session: Session | null) => void;
  setProfile: (profile: Profile | null) => void;
  setSubscription: (sub: Subscription | null) => void;
  setLoading: (loading: boolean) => void;
  isPremium: () => boolean;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  profile: null,
  subscription: null,
  isLoading: true,
  setUser: (user) => set({ user }),
  setSession: (session) => set({ session }),
  setProfile: (profile) => set({ profile }),
  setSubscription: (subscription) => set({ subscription }),
  setLoading: (isLoading) => set({ isLoading }),
  isPremium: () => {
    const { subscription, profile } = get();
    return (
      profile?.is_premium === true ||
      (subscription?.plan !== "free" && subscription?.status === "active") ||
      false
    );
  },
  reset: () =>
    set({
      user: null,
      session: null,
      profile: null,
      subscription: null,
      isLoading: false,
    }),
}));
