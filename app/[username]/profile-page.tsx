"use client";
import { useEffect, useState, use } from "react";
import { createClient } from "@/lib/supabase/client";
import { ProfileRenderer } from "@/components/profile/profile-renderer";
import type {
  Profile, ProfileBlock, SocialLink, MusicTrack, ThemeConfig
} from "@/lib/types/database";
import { Terminal, ExternalLink, AlertCircle } from "lucide-react";
import Link from "next/link";

export function PublicProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [blocks, setBlocks] = useState<ProfileBlock[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [musicTracks, setMusicTracks] = useState<MusicTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<"not_found" | "private" | null>(null);
  const supabase = createClient();

  useEffect(() => {
    if (!username || username === "_") return;
    loadProfile();
  }, [username]);

  const loadProfile = async () => {
    setLoading(true);
    setError(null);

    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("username", username)
      .single();

    if (!profileData) {
      setError("not_found");
      setLoading(false);
      return;
    }

    if (!profileData.is_public) {
      setError("private");
      setLoading(false);
      return;
    }

    setProfile(profileData);

    // Load everything in parallel
    const [blocksRes, linksRes, tracksRes] = await Promise.all([
      supabase
        .from("profile_blocks")
        .select("*")
        .eq("profile_id", profileData.id)
        .eq("is_visible", true)
        .order("order_index"),
      supabase
        .from("social_links")
        .select("*")
        .eq("profile_id", profileData.id)
        .eq("is_visible", true)
        .order("order_index"),
      supabase
        .from("music_tracks")
        .select("*")
        .eq("profile_id", profileData.id)
        .order("order_index"),
    ]);

    if (blocksRes.data) setBlocks(blocksRes.data);
    if (linksRes.data) setSocialLinks(linksRes.data);
    if (tracksRes.data) setMusicTracks(tracksRes.data);

    // Record view (fire and forget, no blocking)
    supabase.from("profile_views").insert({
      profile_id: profileData.id,
      viewer_fingerprint: null,
      referrer: document.referrer || null,
    });

    setLoading(false);
  };

  // Apply dynamic font loading based on theme
  useEffect(() => {
    if (!profile) return;
    const theme = profile.theme_config as Partial<ThemeConfig>;
    if (theme.fontFamily && theme.fontFamily !== "Inter" && theme.fontFamily !== "system-ui") {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(theme.fontFamily)}:wght@400;500;600;700&display=swap`;
      document.head.appendChild(link);
      return () => { document.head.removeChild(link); };
    }
  }, [profile]);

  // Update page title
  useEffect(() => {
    if (profile) {
      document.title = `${profile.display_name || profile.username} — VANTA`;
    }
  }, [profile]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a12] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-2 border-violet-500/20 border-t-violet-500 animate-spin" />
          </div>
          <p className="text-white/30 text-sm">Loading {username}&#39;s profile...</p>
        </div>
      </div>
    );
  }

  if (error === "not_found") {
    return (
      <div className="min-h-screen bg-[#0a0a12] flex items-center justify-center p-4">
        <div className="text-center space-y-6 max-w-sm">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8 text-white/30" />
          </div>
          <div>
            <h1 className="text-2xl font-bold mb-2">Profile not found</h1>
            <p className="text-white/50">
              <span className="text-white">@{username}</span> doesn&#39;t exist yet.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Link
              href="/auth/signup"
              className="bg-violet-600 hover:bg-violet-500 text-white px-6 py-3 rounded-xl font-medium transition-all text-sm"
            >
              Claim @{username} on VANTA
            </Link>
            <Link href="/" className="text-white/40 hover:text-white text-sm transition-colors">
              ← Back to VANTA
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (error === "private") {
    return (
      <div className="min-h-screen bg-[#0a0a12] flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-2xl">
            🔒
          </div>
          <div>
            <h1 className="text-xl font-bold mb-2">This profile is private</h1>
            <p className="text-white/50 text-sm">@{username} has set their profile to private.</p>
          </div>
          <Link href="/" className="text-white/40 hover:text-white text-sm transition-colors">
            ← Back to VANTA
          </Link>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <>
      <ProfileRenderer
        profile={profile}
        blocks={blocks}
        socialLinks={socialLinks}
        musicTracks={musicTracks}
      />
      {/* VANTA watermark (hidden for premium) */}
      {!profile.is_premium && (
        <div className="fixed bottom-4 right-4 z-50">
          <Link
            href="/"
            className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md border border-white/10 rounded-full px-3 py-1.5 text-xs text-white/40 hover:text-white hover:border-white/20 transition-all"
          >
            <div className="w-4 h-4 rounded bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
              <Terminal className="w-2.5 h-2.5 text-white" />
            </div>
            Made with VANTA
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      )}
    </>
  );
}
