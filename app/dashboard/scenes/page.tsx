"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import type { Scene } from "@/lib/types/database";
import {
  Layers, Plus, Edit2, Trash2, Check,
  Clock, Calendar, Sun, Moon, Zap
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

const SCENE_EMOJIS = ["🌙", "🎮", "🎵", "🎃", "🌈", "🔥", "🌊", "❄️", "🌸", "🎄", "🚀", "💫", "🦋", "⚡", "🌙"];

export default function ScenesPage() {
  const { profile } = useAuthStore();
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingScene, setEditingScene] = useState<Scene | null>(null);
  const [sceneName, setSceneName] = useState("");
  const [sceneEmoji, setSceneEmoji] = useState("🌙");
  const [sceneDesc, setSceneDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const { toast } = useToast();

  useEffect(() => {
    if (!profile) return;
    loadScenes();
  }, [profile?.id]);

  const loadScenes = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from("scenes")
      .select("*")
      .eq("profile_id", profile.id)
      .order("created_at");
    if (data) setScenes(data);
  };

  const handleSave = async () => {
    if (!profile || !sceneName.trim()) return;
    setLoading(true);

    if (editingScene) {
      const { error } = await supabase
        .from("scenes")
        .update({
          name: sceneName,
          description: sceneDesc,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingScene.id);
      if (!error) {
        toast("Scene updated!", "success");
        await loadScenes();
      }
    } else {
      const { error } = await supabase.from("scenes").insert({
        profile_id: profile.id,
        name: sceneName,
        description: sceneDesc,
        is_active: false,
        is_default: scenes.length === 0,
        theme_config: {},
        layout_config: {},
        background_config: {},
        music_config: {},
        auto_activate_rules: [],
      });
      if (!error) {
        toast("Scene created!", "success");
        await loadScenes();
      }
    }

    setLoading(false);
    setShowModal(false);
    setSceneName("");
    setSceneDesc("");
    setEditingScene(null);
  };

  const handleDelete = async (scene: Scene) => {
    if (scene.is_default) {
      toast("Cannot delete the default scene", "error");
      return;
    }
    const { error } = await supabase.from("scenes").delete().eq("id", scene.id);
    if (!error) {
      toast("Scene deleted", "info");
      await loadScenes();
    }
  };

  const handleActivate = async (scene: Scene) => {
    if (!profile) return;
    // Deactivate all, then activate selected
    await supabase.from("scenes").update({ is_active: false }).eq("profile_id", profile.id);
    await supabase.from("scenes").update({ is_active: true }).eq("id", scene.id);
    await supabase.from("profiles").update({ active_scene_id: scene.id }).eq("id", profile.id);
    toast(`Activated "${scene.name}" scene`, "success");
    await loadScenes();
  };

  const openModal = (scene?: Scene) => {
    if (scene) {
      setEditingScene(scene);
      setSceneName(scene.name);
      setSceneDesc(scene.description || "");
    } else {
      setEditingScene(null);
      setSceneName("");
      setSceneDesc("");
    }
    setShowModal(true);
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto pb-24 lg:pb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <Layers className="w-6 h-6 text-violet-400" />
            Scenes
          </h1>
          <p className="text-white/50 text-sm mt-1">
            Create multiple versions of your profile for different moods and contexts.
          </p>
        </div>
        <Button onClick={() => openModal()} size="sm" className="gap-2">
          <Plus className="w-4 h-4" />
          New Scene
        </Button>
      </div>

      {/* How it works */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { icon: Sun, label: "Time-based", desc: "Auto-activate by time of day" },
          { icon: Calendar, label: "Date-based", desc: "Seasonal & event scenes" },
          { icon: Zap, label: "Manual", desc: "Switch scenes instantly" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="bg-white/3 border border-white/8 rounded-2xl p-4 text-center space-y-2">
              <div className="w-8 h-8 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto">
                <Icon className="w-4 h-4 text-violet-400" />
              </div>
              <p className="text-xs font-medium text-white">{item.label}</p>
              <p className="text-xs text-white/40">{item.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Scenes list */}
      {scenes.length === 0 ? (
        <div className="text-center py-16 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-3xl">
            🎭
          </div>
          <p className="text-white/40">No scenes yet. Create your first scene!</p>
          <Button onClick={() => openModal()} variant="outline" size="sm">
            Create Scene
          </Button>
        </div>
      ) : (
        <div className="grid gap-4">
          {scenes.map((scene) => (
            <div
              key={scene.id}
              className={cn(
                "relative flex items-center gap-4 p-5 rounded-2xl border transition-all",
                scene.is_active
                  ? "border-violet-500/40 bg-violet-950/20"
                  : "border-white/8 bg-white/3 hover:border-white/15"
              )}
            >
              {/* Active indicator */}
              {scene.is_active && (
                <div className="absolute top-3 right-3">
                  <span className="flex items-center gap-1.5 text-xs text-violet-400 bg-violet-500/20 px-2 py-1 rounded-full border border-violet-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
                    Active
                  </span>
                </div>
              )}

              {/* Scene info */}
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600/30 to-cyan-600/20 flex items-center justify-center text-2xl border border-white/10">
                {SCENE_EMOJIS[scenes.indexOf(scene) % SCENE_EMOJIS.length]}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-white">{scene.name}</h3>
                  {scene.is_default && (
                    <span className="text-xs bg-white/10 text-white/50 px-1.5 py-0.5 rounded">
                      Default
                    </span>
                  )}
                </div>
                {scene.description && (
                  <p className="text-sm text-white/50 mt-0.5 truncate">{scene.description}</p>
                )}
                <p className="text-xs text-white/30 mt-1">
                  Created {new Date(scene.created_at).toLocaleDateString()}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                {!scene.is_active && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleActivate(scene)}
                    className="gap-1.5 text-white/60"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Activate
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => openModal(scene)}
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                {!scene.is_default && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(scene)}
                    className="text-white/40 hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit modal */}
      <Modal
        open={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingScene(null);
          setSceneName("");
          setSceneDesc("");
        }}
        title={editingScene ? "Edit Scene" : "New Scene"}
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Scene Name"
            value={sceneName}
            onChange={(e) => setSceneName(e.target.value)}
            placeholder="e.g. Gaming, Late Night, Halloween"
          />
          <Input
            label="Description (optional)"
            value={sceneDesc}
            onChange={(e) => setSceneDesc(e.target.value)}
            placeholder="When this scene is active..."
          />
          <div className="flex gap-3 pt-2">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setShowModal(false);
                setEditingScene(null);
              }}
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleSave}
              loading={loading}
              disabled={!sceneName.trim()}
            >
              {editingScene ? "Save" : "Create"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
