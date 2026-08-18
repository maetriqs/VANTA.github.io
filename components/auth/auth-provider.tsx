"use client";
import { useEffect, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth-store";

export function AuthProvider({ children }: { children: ReactNode }) {
  const store = useAuthStore();
  const supabase = createClient();

  useEffect(() => {
    // Initial session check
    supabase.auth.getSession().then(async ({ data: { session } }) => {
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
      }

      store.setLoading(false);
    });

    // Listen for auth changes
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

  return <>{children}</>;
}
