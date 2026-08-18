"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { validateUsername } from "@/lib/utils/profile";
import { Terminal, ArrowLeft, Check, X } from "lucide-react";

export default function SignupPage() {
  const [step, setStep] = useState<"account" | "username" | "verify">("account");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const router = useRouter();
  const supabase = createClient();
  const { toast } = useToast();

  const checkUsername = async (val: string) => {
    const cleaned = val.toLowerCase().replace(/[^a-z0-9_-]/g, "");
    setUsername(cleaned);

    const validationError = validateUsername(cleaned);
    if (validationError || cleaned.length < 3) {
      setUsernameAvailable(null);
      return;
    }

    setCheckingUsername(true);
    const { data } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", cleaned)
      .single();
    setUsernameAvailable(!data);
    setCheckingUsername(false);
  };

  const handleAccountStep = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!email) errs.email = "Email is required";
    if (!password) errs.password = "Password is required";
    if (password.length < 8) errs.password = "Password must be at least 8 characters";
    setErrors(errs);
    if (Object.keys(errs).length === 0) setStep("username");
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    const userErr = validateUsername(username);
    if (userErr) {
      setErrors({ username: userErr });
      return;
    }
    if (!usernameAvailable) {
      setErrors({ username: "Username is already taken" });
      return;
    }

    setLoading(true);

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username, display_name: displayName || username },
      },
    });

    if (authError) {
      toast(authError.message, "error");
      setLoading(false);
      return;
    }

    if (authData.user) {
      const { error: profileError } = await supabase.from("profiles").insert({
        user_id: authData.user.id,
        username,
        display_name: displayName || username,
        theme_config: {},
        layout_config: {},
        is_public: true,
        is_discoverable: true,
        is_verified: false,
        allow_guestbook: true,
        guestbook_requires_approval: true,
        allow_anonymous_guestbook: false,
        is_premium: false,
        visitor_experience: {},
        categories: [],
        profile_remixable: false,
      });

      if (profileError) {
        toast("Failed to create profile. Please try again.", "error");
        setLoading(false);
        return;
      }
    }

    setLoading(false);

    if (authData.session) {
      router.push("/dashboard");
    } else {
      setStep("verify");
    }
  };

  if (step === "verify") {
    return (
      <div className="min-h-screen bg-[#0a0a12] flex items-center justify-center p-4">
        <div className="w-full max-w-sm text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-violet-500/20 border border-violet-500/30 flex items-center justify-center mx-auto">
            <Check className="w-8 h-8 text-violet-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold mb-2">Check your email</h1>
            <p className="text-white/50">
              We sent a verification link to{" "}
              <span className="text-white">{email}</span>. Click it to activate your account.
            </p>
          </div>
          <p className="text-sm text-white/30">
            Already verified?{" "}
            <Link href="/auth/login" className="text-violet-400 hover:text-violet-300">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a12] flex items-center justify-center p-4">
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-cyan-600/8 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-sm space-y-8">
        <button
          onClick={() => (step === "username" ? setStep("account") : router.push("/"))}
          className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {step === "username" ? "Back" : "Back to VANTA"}
        </button>

        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 items-center justify-center">
            <Terminal className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold">
            {step === "account" ? "Create your account" : "Choose your identity"}
          </h1>
          <p className="text-white/50 text-sm">
            {step === "account"
              ? "Your VANTA profile awaits"
              : "This will be your public profile URL"}
          </p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2">
          {["account", "username"].map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium transition-all ${
                  step === s
                    ? "bg-violet-600 text-white"
                    : i < (step === "username" ? 1 : 0)
                    ? "bg-emerald-500 text-white"
                    : "bg-white/10 text-white/30"
                }`}
              >
                {i < (step === "username" ? 1 : 0) ? <Check className="w-3 h-3" /> : i + 1}
              </div>
              <span className={`text-xs ${step === s ? "text-white" : "text-white/30"}`}>
                {s === "account" ? "Account" : "Username"}
              </span>
              {i < 1 && <div className="flex-1 h-px bg-white/10" />}
            </div>
          ))}
        </div>

        {step === "account" ? (
          <form onSubmit={handleAccountStep} className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              placeholder="you@example.com"
              autoComplete="email"
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              hint="Use a strong password with letters, numbers, and symbols"
            />
            <Button type="submit" className="w-full h-11">
              Continue
            </Button>
          </form>
        ) : (
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-white/70">Username</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm">
                  vanta.app/
                </span>
                <input
                  value={username}
                  onChange={(e) => checkUsername(e.target.value)}
                  placeholder="yourname"
                  className={`h-10 w-full rounded-lg bg-white/5 border px-3 pl-[4.5rem] text-sm text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all ${
                    errors.username
                      ? "border-red-500/50"
                      : usernameAvailable === false
                      ? "border-red-500/50"
                      : usernameAvailable === true
                      ? "border-emerald-500/50"
                      : "border-white/10"
                  }`}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {checkingUsername && (
                    <div className="w-4 h-4 border border-white/30 border-t-white/70 rounded-full animate-spin" />
                  )}
                  {!checkingUsername && usernameAvailable === true && (
                    <Check className="w-4 h-4 text-emerald-400" />
                  )}
                  {!checkingUsername && usernameAvailable === false && (
                    <X className="w-4 h-4 text-red-400" />
                  )}
                </div>
              </div>
              {errors.username && (
                <p className="text-xs text-red-400">{errors.username}</p>
              )}
              {usernameAvailable === false && !errors.username && (
                <p className="text-xs text-red-400">This username is already taken</p>
              )}
              {usernameAvailable === true && (
                <p className="text-xs text-emerald-400">Username is available!</p>
              )}
              <p className="text-xs text-white/30">
                3–32 characters. Letters, numbers, underscores, and hyphens only.
              </p>
            </div>

            <Input
              label="Display name (optional)"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your display name"
              hint="Can be changed later"
            />

            <Button
              type="submit"
              loading={loading}
              disabled={!username || !usernameAvailable}
              className="w-full h-11"
            >
              Create my profile
            </Button>
          </form>
        )}

        <p className="text-center text-sm text-white/40">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-violet-400 hover:text-violet-300 transition-colors">
            Sign in
          </Link>
        </p>

        <p className="text-center text-xs text-white/20">
          By creating an account, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
