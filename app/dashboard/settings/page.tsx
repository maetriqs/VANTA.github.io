"use client";
import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { validateUsername } from "@/lib/utils/profile";
import type { Profile } from "@/lib/types/database";
import {
  Settings, User, Shield, Bell, Trash2, Upload,
  Globe, Eye, EyeOff, Crown, Check, X
} from "lucide-react";
import Image from "next/image";

export default function SettingsPage() {
  const { profile, user, setProfile } = useAuthStore();
  const [section, setSection] = useState("profile");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [pronouns, setPronouns] = useState("");
  const [website, setWebsite] = useState("");
  const [username, setUsername] = useState("");
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();
  const { toast } = useToast();

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.display_name || "");
    setBio(profile.bio || "");
    setLocation(profile.location || "");
    setPronouns(profile.pronouns || "");
    setWebsite(profile.website || "");
    setUsername(profile.username);
  }, [profile]);

  const checkUsername = async (val: string) => {
    const cleaned = val.toLowerCase().replace(/[^a-z0-9_-]/g, "");
    setUsername(cleaned);
    if (cleaned === profile?.username) { setUsernameAvailable(null); return; }
    const err = validateUsername(cleaned);
    if (err) { setUsernameAvailable(null); return; }
    setCheckingUsername(true);
    const { data } = await supabase.from("profiles").select("id").eq("username", cleaned).single();
    setUsernameAvailable(!data);
    setCheckingUsername(false);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast("Only image files allowed", "error"); return; }
    if (file.size > 5 * 1024 * 1024) { toast("Avatar must be under 5MB", "error"); return; }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSaveProfile = async () => {
    if (!profile) return;
    setSaving(true);

    let avatarUrl = profile.avatar_url;

    if (avatarFile) {
      const ext = avatarFile.name.split(".").pop();
      const path = `${profile.id}/avatar.${ext}`;
      const { error } = await supabase.storage.from("avatars").upload(path, avatarFile, { upsert: true });
      if (!error) {
        const { data: { publicUrl } } = supabase.storage.from("avatars").getPublicUrl(path);
        avatarUrl = publicUrl;
      }
    }

    const updates: Partial<Profile> = {
      display_name: displayName || null,
      bio: bio.slice(0, 500) || null,
      location: location.slice(0, 100) || null,
      pronouns: pronouns.slice(0, 50) || null,
      website: website || null,
      avatar_url: avatarUrl,
    };

    // Update username if changed
    if (username !== profile.username) {
      const err = validateUsername(username);
      if (err) { toast(err, "error"); setSaving(false); return; }
      if (!usernameAvailable) { toast("Username is taken", "error"); setSaving(false); return; }
      updates.username = username;
    }

    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", profile.id)
      .select()
      .single();

    if (error) {
      toast("Failed to save: " + error.message, "error");
    } else {
      setProfile(data);
      toast("Profile saved!", "success");
    }

    setSaving(false);
  };

  const handleChangePassword = async () => {
    if (!newPassword || newPassword.length < 8) {
      toast("New password must be at least 8 characters", "error");
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      toast(error.message, "error");
    } else {
      toast("Password updated!", "success");
      setCurrentPassword("");
      setNewPassword("");
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm("Are you sure? This will permanently delete your profile and all data. This cannot be undone.")) return;
    const { error } = await supabase.auth.admin.deleteUser(user?.id || "");
    if (error) {
      toast("Contact support to delete your account.", "error");
    } else {
      await supabase.auth.signOut();
      window.location.href = "/";
    }
  };

  const SECTIONS = [
    { id: "profile", label: "Profile", icon: User },
    { id: "privacy", label: "Privacy", icon: Eye },
    { id: "security", label: "Security", icon: Shield },
    { id: "premium", label: "Premium", icon: Crown },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto pb-24 lg:pb-8">
      <div className="flex items-center gap-3 mb-8">
        <Settings className="w-6 h-6 text-violet-400" />
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <nav className="space-y-1">
            {SECTIONS.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  onClick={() => setSection(s.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-all text-left ${
                    section === s.id
                      ? "bg-violet-600/20 text-white border border-violet-500/20"
                      : "text-white/50 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {s.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="lg:col-span-3 space-y-6">
          {section === "profile" && (
            <div className="bg-white/3 border border-white/8 rounded-2xl p-6 space-y-6">
              <h2 className="font-semibold">Profile Information</h2>

              {/* Avatar */}
              <div className="flex items-center gap-4">
                <div
                  className="w-16 h-16 rounded-full overflow-hidden flex items-center justify-center text-xl font-bold bg-gradient-to-br from-violet-600 to-cyan-500 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => fileRef.current?.click()}
                >
                  {avatarPreview || profile?.avatar_url ? (
                    <Image
                      src={avatarPreview || profile?.avatar_url || ""}
                      alt="Avatar"
                      width={64}
                      height={64}
                      className="w-full h-full object-cover"
                      unoptimized
                    />
                  ) : (
                    <span>{(profile?.display_name || profile?.username)?.[0]?.toUpperCase()}</span>
                  )}
                </div>
                <div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => fileRef.current?.click()}
                    className="gap-2"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload Photo
                  </Button>
                  <p className="text-xs text-white/30 mt-1">JPG, PNG, GIF · Max 5MB</p>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>
              </div>

              <div className="grid gap-4">
                {/* Username */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-white/70">Username</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm">@</span>
                    <input
                      value={username}
                      onChange={(e) => checkUsername(e.target.value)}
                      className="h-10 w-full rounded-lg bg-white/5 border border-white/10 pl-8 pr-10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {checkingUsername && <div className="w-4 h-4 border border-white/30 border-t-white rounded-full animate-spin" />}
                      {!checkingUsername && usernameAvailable === true && <Check className="w-4 h-4 text-emerald-400" />}
                      {!checkingUsername && usernameAvailable === false && <X className="w-4 h-4 text-red-400" />}
                    </div>
                  </div>
                </div>

                <Input
                  label="Display Name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your display name"
                />
                <Textarea
                  label="Bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell people about yourself..."
                  rows={3}
                  maxLength={500}
                  hint={`${bio.length}/500`}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City, Country"
                  />
                  <Input
                    label="Pronouns"
                    value={pronouns}
                    onChange={(e) => setPronouns(e.target.value)}
                    placeholder="they/them"
                  />
                </div>
                <Input
                  label="Website"
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://your-site.com"
                />
              </div>

              <Button onClick={handleSaveProfile} loading={saving} className="gap-2">
                <Check className="w-4 h-4" />
                Save Changes
              </Button>
            </div>
          )}

          {section === "privacy" && (
            <div className="bg-white/3 border border-white/8 rounded-2xl p-6 space-y-6">
              <h2 className="font-semibold">Privacy Settings</h2>
              {[
                {
                  key: "is_public",
                  label: "Public Profile",
                  desc: "Make your profile visible to everyone",
                  icon: Globe,
                },
                {
                  key: "is_discoverable",
                  label: "Discoverable",
                  desc: "Appear in the VANTA discovery directory",
                  icon: Eye,
                },
                {
                  key: "allow_guestbook",
                  label: "Allow Guestbook",
                  desc: "Let visitors leave messages on your profile",
                  icon: User,
                },
                {
                  key: "profile_remixable",
                  label: "Remixable Theme",
                  desc: "Let others remix your profile theme",
                  icon: Globe,
                },
              ].map((setting) => {
                const Icon = setting.icon;
                const value = profile?.[setting.key as keyof typeof profile] as boolean;
                return (
                  <div key={setting.key} className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-white/40" />
                      <div>
                        <p className="text-sm font-medium">{setting.label}</p>
                        <p className="text-xs text-white/40">{setting.desc}</p>
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        if (!profile) return;
                        const newVal = !value;
                        const { data } = await supabase
                          .from("profiles")
                          .update({ [setting.key]: newVal } as Partial<Profile>)
                          .eq("id", profile.id)
                          .select()
                          .single();
                        if (data) setProfile(data);
                      }}
                      className={`relative w-11 h-6 rounded-full transition-all ${value ? "bg-violet-600" : "bg-white/10"}`}
                    >
                      <div
                        className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm ${value ? "left-6" : "left-1"}`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {section === "security" && (
            <div className="space-y-4">
              <div className="bg-white/3 border border-white/8 rounded-2xl p-6 space-y-4">
                <h2 className="font-semibold">Change Password</h2>
                <Input
                  label="New Password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  hint="Must be at least 8 characters"
                />
                <Button
                  onClick={handleChangePassword}
                  disabled={newPassword.length < 8}
                  size="sm"
                >
                  Update Password
                </Button>
              </div>

              <div className="bg-red-950/20 border border-red-500/20 rounded-2xl p-6 space-y-4">
                <h2 className="font-semibold text-red-300">Danger Zone</h2>
                <p className="text-sm text-white/50">
                  Permanently delete your account and all associated data. This cannot be undone.
                </p>
                <Button variant="danger" size="sm" onClick={handleDeleteAccount} className="gap-2">
                  <Trash2 className="w-4 h-4" />
                  Delete Account
                </Button>
              </div>
            </div>
          )}

          {section === "premium" && (
            <div id="premium" className="space-y-4">
              {profile?.is_premium ? (
                <div className="bg-violet-950/30 border border-violet-500/30 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <Crown className="w-6 h-6 text-violet-400" />
                    <div>
                      <h2 className="font-semibold text-violet-300">VANTA Premium</h2>
                      <p className="text-sm text-white/50">Your account has Premium access</p>
                    </div>
                    <div className="ml-auto">
                      <span className="bg-violet-500/20 text-violet-300 text-xs px-3 py-1.5 rounded-full border border-violet-500/20">
                        Active
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white/3 border border-white/8 rounded-2xl p-6 space-y-6">
                  <div>
                    <h2 className="font-semibold mb-1">Upgrade to Premium</h2>
                    <p className="text-sm text-white/50">$4/month · Cancel anytime</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      "Unlimited Profile Scenes",
                      "Music uploads & playlists",
                      "Video backgrounds",
                      "AI Theme Builder",
                      "Version history (30 days)",
                      "Advanced analytics",
                      "Custom fonts & cursors",
                      "Remove VANTA branding",
                      "Unlimited blocks",
                      "Priority support",
                    ].map((feat) => (
                      <div key={feat} className="flex items-center gap-2 text-sm text-white/70">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        {feat}
                      </div>
                    ))}
                  </div>
                  <Button className="w-full gap-2">
                    <Crown className="w-4 h-4" />
                    Subscribe — $4/month
                  </Button>
                  <p className="text-xs text-white/30 text-center">
                    Stripe payments coming soon. Enter your email to be notified.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
