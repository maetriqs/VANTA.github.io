"use client";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth-store";

export function useAuth() {
  const store = useAuthStore();
  const supabase = createClient();

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      store.setSession(session);
      store.setUser(session?.user ?? null);

      if (session?.user) {
        const [profileRes, subRes] = await Promise.all([
          supabase
            .from("profiles")
            .select("*")
            .eq("user_id", session.user.id)
            .single(),
          supabase
            .from("subscriptions")
            .select("*")
            .eq("user_id", session.user.id)
            .single(),
        ]);
        store.setProfile(profileRes.data ?? null);
        store.setSubscription(subRes.data ?? null);
      } else {
        store.setProfile(null);
        store.setSubscription(null);
      }

      store.setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return {
    user: store.user,
    session: store.session,
    profile: store.profile,
    subscription: store.subscription,
    isLoading: store.isLoading,
    isPremium: store.isPremium(),
    signOut: () => supabase.auth.signOut(),
  };
}
