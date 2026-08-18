"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { validateUsername } from "@/lib/utils/profile";
import { Terminal, Check, X } from "lucide-react";

export default function SetupPage() {
  const router = useRouter();
  const supabase = createClient();
  const { toast } = useToast();
  const [username, setUsername] = useState("");
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [displayName, setDisplayName] = useState("");

  useEffect(() => {
    // Ensure we have a session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push("/auth/login");
        return;
      }
      // Pre-fill display name from OAuth provider
      const name = session.user.user_metadata?.full_name || session.user.user_metadata?.name || "";
      setDisplayName(name);

      // Suggest a username from email or name
      const email = session.user.email || "";
      const suggested = email.split("@")[0].toLowerCase().replace(/[^a-z0-9_-]/g, "");
      if (suggested.length >= 3) {
        setUsername(suggested);
        checkUsername(suggested);
      }
    });
  }, []);

  const checkUsername = async (val: string) => {
    const cleaned = val.toLowerCase().replace(/[^a-z0-9_-]/g, "");
    setUsername(cleaned);
    const err = validateUsername(cleaned);
    if (err) { setUsernameAvailable(null); return; }
    setChecking(true);
    const { data } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", cleaned)
      .single();
    setUsernameAvailable(!data);
    setChecking(false);
  };

  const handleSubmit = async () => {
    const usernameErr = validateUsername(username);
    if (usernameErr) { toast(usernameErr, "error"); return; }
    if (!usernameAvailable) { toast("Username is taken", "error"); return; }

    setSaving(true);
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      toast("Session expired. Please sign in again.", "error");
      router.push("/auth/login");
      return;
    }

    const { error } = await supabase.from("profiles").insert({
      user_id: session.user.id,
      username,
      display_name: displayName.trim() || null,
      avatar_url: session.user.user_metadata?.avatar_url || null,
      is_public: true,
      is_discoverable: true,
      is_verified: false,
      is_premium: false,
      allow_guestbook: true,
      guestbook_requires_approval: false,
      allow_anonymous_guestbook: true,
      profile_remixable: false,
      categories: [],
      theme_config: {},
    });

    if (error) {
      toast("Failed to create profile: " + error.message, "error");
    } else {
      toast("Welcome to VANTA!", "success");
      router.push("/dashboard");
    }

    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a12] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
            <Terminal className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white">VANTA</span>
        </div>

        <div className="bg-white/3 border border-white/8 rounded-2xl p-8 space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">One last step</h1>
            <p className="text-white/50 text-sm">Choose your username to claim your VANTA profile.</p>
          </div>

          {/* Display name */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-white/70">Display Name</label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your full name"
              className="h-10 w-full rounded-lg bg-white/5 border border-white/10 px-3 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          {/* Username */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-white/70">Username *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm">@</span>
              <input
                value={username}
                onChange={(e) => checkUsername(e.target.value)}
                placeholder="your_username"
                className="h-10 w-full rounded-lg bg-white/5 border border-white/10 pl-8 pr-10 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                {checking && <div className="w-4 h-4 border border-white/30 border-t-white rounded-full animate-spin" />}
                {!checking && usernameAvailable === true && <Check className="w-4 h-4 text-emerald-400" />}
                {!checking && usernameAvailable === false && <X className="w-4 h-4 text-red-400" />}
              </div>
            </div>
            {username && !checking && usernameAvailable === true && (
              <p className="text-xs text-emerald-400">
                vanta.app/{username} is yours!
              </p>
            )}
            {username && !checking && usernameAvailable === false && (
              <p className="text-xs text-red-400">That username is taken.</p>
            )}
          </div>

          <Button
            onClick={handleSubmit}
            loading={saving}
            disabled={!usernameAvailable || saving}
            className="w-full"
          >
            Claim @{username || "username"}
          </Button>
        </div>
      </div>
    </div>
  );
}
