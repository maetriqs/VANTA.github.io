"use client";
import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useEditorStore } from "@/lib/stores/editor-store";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { ThemePanel } from "@/components/editor/theme-panel";
import { BlocksPanel } from "@/components/editor/blocks-panel";
import { ProfilePreview } from "@/components/editor/profile-preview";
import type { ProfileBlock, SocialLink, MusicTrack, ThemeConfig, Json } from "@/lib/types/database";
import {
  Monitor, Smartphone, Tablet, Save, Eye, EyeOff,
  Palette, Layout, Layers, RotateCcw, ExternalLink,
  Globe
} from "lucide-react";

type PanelTab = "blocks" | "theme" | "layout";

export default function EditorPage() {
  const { profile } = useAuthStore();
  const store = useEditorStore();
  const supabase = createClient();
  const { toast } = useToast();
  const [activePanel, setActivePanel] = useState<PanelTab>("blocks");

  useEffect(() => {
    if (!profile) return;
    store.setProfile(profile);
    fetchEditorData();
  }, [profile?.id]);

  const fetchEditorData = async () => {
    if (!profile) return;

    const [blocksRes, linksRes, tracksRes] = await Promise.all([
      supabase
        .from("profile_blocks")
        .select("*")
        .eq("profile_id", profile.id)
        .order("order_index"),
      supabase
        .from("social_links")
        .select("*")
        .eq("profile_id", profile.id)
        .order("order_index"),
      supabase
        .from("music_tracks")
        .select("*")
        .eq("profile_id", profile.id)
        .order("order_index"),
    ]);

    if (blocksRes.data) store.setBlocks(blocksRes.data as ProfileBlock[]);
    if (linksRes.data) store.setSocialLinks(linksRes.data as SocialLink[]);
    if (tracksRes.data) store.setMusicTracks(tracksRes.data as MusicTrack[]);
  };

  const handleSave = useCallback(async () => {
    if (!profile || !store.profile) return;
    store.setSaving(true);

    try {
      // Save profile theme & layout
      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          theme_config: store.themeConfig as unknown as Json,
          is_public: store.isPublished,
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id);

      if (profileError) throw profileError;

      // Save blocks (upsert)
      if (store.blocks.length > 0) {
        const { error: blocksError } = await supabase
          .from("profile_blocks")
          .upsert(
            store.blocks.map((b, i) => ({
              ...b,
              order_index: i,
              profile_id: profile.id,
            }))
          );
        if (blocksError) throw blocksError;
      }

      // Auto-save version
      await supabase.from("profile_versions").insert({
        profile_id: profile.id,
        theme_snapshot: store.themeConfig as unknown as Json,
        layout_snapshot: {} as Json,
        blocks_snapshot: store.blocks as unknown as Json,
      });

      store.setDirty(false);
      toast("Profile saved!", "success");
    } catch (err) {
      console.error(err);
      toast("Failed to save. Please try again.", "error");
    } finally {
      store.setSaving(false);
    }
  }, [profile, store, supabase, toast]);

  const togglePublish = async () => {
    if (!profile) return;
    const newValue = !store.isPublished;
    store.setPublished(newValue);
    await supabase
      .from("profiles")
      .update({ is_public: newValue })
      .eq("id", profile.id);
    toast(newValue ? "Profile is now public" : "Profile is now private", "success");
  };

  const PANELS: { id: PanelTab; label: string; icon: typeof Palette }[] = [
    { id: "blocks", label: "Blocks", icon: Layout },
    { id: "theme", label: "Theme", icon: Palette },
    { id: "layout", label: "Scenes", icon: Layers },
  ];

  const DEVICES = [
    { id: "desktop" as const, icon: Monitor },
    { id: "tablet" as const, icon: Tablet },
    { id: "mobile" as const, icon: Smartphone },
  ];

  return (
    <div className="flex h-[calc(100vh-0px)] lg:h-screen overflow-hidden">
      {/* Left panel */}
      <div className="w-80 shrink-0 border-r border-white/8 flex flex-col bg-[#0a0a12] overflow-hidden">
        {/* Panel header */}
        <div className="flex border-b border-white/8">
          {PANELS.map((panel) => {
            const Icon = panel.icon;
            return (
              <button
                key={panel.id}
                onClick={() => setActivePanel(panel.id)}
                className={cn(
                  "flex-1 flex flex-col items-center gap-1 py-3 text-xs transition-all border-b-2",
                  activePanel === panel.id
                    ? "text-violet-400 border-violet-500"
                    : "text-white/40 border-transparent hover:text-white/70"
                )}
              >
                <Icon className="w-4 h-4" />
                {panel.label}
              </button>
            );
          })}
        </div>

        {/* Panel content */}
        <div className="flex-1 overflow-y-auto editor-panel">
          {activePanel === "blocks" && <BlocksPanel />}
          {activePanel === "theme" && <ThemePanel />}
          {activePanel === "layout" && (
            <div className="p-4 space-y-3">
              <p className="text-sm text-white/60">
                Manage your Scenes from the{" "}
                <a href="/dashboard/scenes" className="text-violet-400 hover:underline">
                  Scenes page
                </a>.
              </p>
            </div>
          )}
        </div>

        {/* Save bar */}
        <div className="border-t border-white/8 p-4 space-y-3">
          {store.isDirty && (
            <p className="text-xs text-amber-400/80 text-center">Unsaved changes</p>
          )}
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={togglePublish}
              title={store.isPublished ? "Make private" : "Make public"}
            >
              {store.isPublished ? (
                <Globe className="w-4 h-4 text-emerald-400" />
              ) : (
                <EyeOff className="w-4 h-4 text-white/40" />
              )}
            </Button>
            <Button
              onClick={handleSave}
              loading={store.isSaving}
              disabled={!store.isDirty && !store.isSaving}
              className="flex-1 h-9 text-sm"
            >
              <Save className="w-4 h-4" />
              Save
            </Button>
          </div>
          {profile && (
            <a
              href={`/${profile.username}`}
              target="_blank"
              className="flex items-center justify-center gap-1.5 text-xs text-white/30 hover:text-white/60 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Preview live profile
            </a>
          )}
        </div>
      </div>

      {/* Preview area */}
      <div className="flex-1 flex flex-col overflow-hidden bg-[#0d0d18]">
        {/* Device switcher */}
        <div className="flex items-center justify-center gap-1 border-b border-white/8 py-3 px-4">
          <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1">
            {DEVICES.map((d) => {
              const Icon = d.icon;
              return (
                <button
                  key={d.id}
                  onClick={() => store.setPreviewDevice(d.id)}
                  className={cn(
                    "p-2 rounded-md transition-all",
                    store.previewDevice === d.id
                      ? "bg-white/10 text-white"
                      : "text-white/30 hover:text-white/60"
                  )}
                >
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}
          </div>
          <div className="ml-4 flex items-center gap-2">
            <div
              className={cn(
                "w-2 h-2 rounded-full",
                store.isPublished ? "bg-emerald-500" : "bg-white/20"
              )}
            />
            <span className="text-xs text-white/40">
              {store.isPublished ? "Public" : "Private"}
            </span>
          </div>
        </div>

        {/* Preview */}
        <div className="flex-1 overflow-auto flex items-start justify-center p-8">
          <ProfilePreview device={store.previewDevice} />
        </div>
      </div>
    </div>
  );
}
