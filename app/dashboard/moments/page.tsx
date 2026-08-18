"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { Sparkles, Plus, Trash2, Clock, Zap } from "lucide-react";

interface MomentRow {
  id: string;
  profile_id: string;
  slug: string;
  title: string;
  description: string | null;
  theme_config: Record<string, unknown>;
  expires_at: string | null;
  is_active: boolean;
  view_count: number;
  created_at: string;
}

const DURATION_PRESETS = [
  { label: "1 hour", hours: 1 },
  { label: "6 hours", hours: 6 },
  { label: "24 hours", hours: 24 },
  { label: "3 days", hours: 72 },
  { label: "1 week", hours: 168 },
];

function isExpired(moment: MomentRow) {
  if (!moment.expires_at) return false;
  return new Date(moment.expires_at) < new Date();
}

function timeLeft(moment: MomentRow) {
  if (!moment.expires_at) return "No expiry";
  const diff = new Date(moment.expires_at).getTime() - Date.now();
  if (diff <= 0) return "Expired";
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hours > 24) return `${Math.floor(hours / 24)}d ${hours % 24}h left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${minutes}m left`;
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50) || `moment-${Date.now()}`;
}

export default function MomentsPage() {
  const { profile } = useAuthStore();
  const [moments, setMoments] = useState<MomentRow[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedDuration, setSelectedDuration] = useState(24);
  const [saving, setSaving] = useState(false);
  const supabase = createClient();
  const { toast } = useToast();

  useEffect(() => {
    if (!profile) return;
    loadMoments();
  }, [profile?.id]);

  const loadMoments = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from("moments")
      .select("*")
      .eq("profile_id", profile.id)
      .order("created_at", { ascending: false });
    if (data) setMoments(data as MomentRow[]);
  };

  const handleCreate = async () => {
    if (!profile || !title.trim()) return;
    setSaving(true);

    const expires = new Date(Date.now() + selectedDuration * 60 * 60 * 1000);
    const slug = slugify(title);

    const { error } = await supabase.from("moments").insert({
      profile_id: profile.id,
      slug,
      title: title.trim(),
      description: description.trim() || null,
      theme_config: {},
      expires_at: expires.toISOString(),
      is_active: true,
    });

    if (error) {
      // If slug conflicts, add timestamp
      if (error.code === "23505") {
        const { error: retryError } = await supabase.from("moments").insert({
          profile_id: profile.id,
          slug: `${slug}-${Date.now()}`,
          title: title.trim(),
          description: description.trim() || null,
          theme_config: {},
          expires_at: expires.toISOString(),
          is_active: true,
        });
        if (retryError) { toast("Failed to create moment", "error"); setSaving(false); return; }
      } else {
        toast("Failed to create moment", "error");
        setSaving(false);
        return;
      }
    }

    toast("Moment activated!", "success");
    await loadMoments();
    setShowModal(false);
    setTitle("");
    setDescription("");
    setSelectedDuration(24);
    setSaving(false);
  };

  const handleDelete = async (moment: MomentRow) => {
    await supabase.from("moments").delete().eq("id", moment.id);
    toast("Moment removed", "info");
    await loadMoments();
  };

  const activeMoments = moments.filter((m) => m.is_active && !isExpired(m));
  const pastMoments = moments.filter((m) => !m.is_active || isExpired(m));

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto pb-24 lg:pb-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-violet-400" />
            Moments
          </h1>
          <p className="text-white/50 text-sm mt-1">
            Temporary profile experiences that auto-expire. Perfect for events, moods, and announcements.
          </p>
        </div>
        <Button onClick={() => setShowModal(true)} size="sm" className="gap-2">
          <Plus className="w-4 h-4" />
          New Moment
        </Button>
      </div>

      {/* What are moments */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { icon: "🎉", title: "Events", desc: "Announce a release, birthday, or milestone" },
          { icon: "🌙", title: "Moods", desc: "Express how you're feeling right now" },
          { icon: "⏰", title: "Auto-expire", desc: "Set a duration — it vanishes automatically" },
        ].map((item) => (
          <div key={item.title} className="bg-white/3 border border-white/8 rounded-2xl p-4 text-center space-y-2">
            <div className="text-2xl">{item.icon}</div>
            <p className="text-xs font-medium text-white">{item.title}</p>
            <p className="text-xs text-white/40">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Active moments */}
      {activeMoments.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">Active</h2>
          <div className="space-y-3">
            {activeMoments.map((moment) => (
              <div
                key={moment.id}
                className="relative flex items-center gap-4 p-5 rounded-2xl border border-violet-500/30 bg-violet-950/20 group overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-violet-600/5 to-cyan-600/5 animate-pulse" />
                <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center shrink-0 z-10">
                  <Zap className="w-5 h-5 text-violet-400" />
                </div>
                <div className="flex-1 min-w-0 z-10">
                  <h3 className="font-semibold text-white">{moment.title}</h3>
                  {moment.description && (
                    <p className="text-sm text-white/60 mt-0.5">{moment.description}</p>
                  )}
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <Clock className="w-3 h-3 text-violet-400" />
                    <span className="text-xs text-violet-400">{timeLeft(moment)}</span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => handleDelete(moment)}
                  className="text-white/30 hover:text-red-400 z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Past moments */}
      {pastMoments.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-white/30 uppercase tracking-wider mb-3">Past</h2>
          <div className="space-y-2">
            {pastMoments.map((moment) => (
              <div
                key={moment.id}
                className="flex items-center gap-4 p-4 rounded-2xl border border-white/5 bg-white/2 group opacity-50"
              >
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-white/20" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-white/50">{moment.title}</h3>
                  <p className="text-xs text-white/25">
                    {moment.expires_at ? `Expired ${new Date(moment.expires_at).toLocaleDateString()}` : "Ended"}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => handleDelete(moment)}
                  className="text-white/20 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {moments.length === 0 && (
        <div className="text-center py-16 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-3xl">
            ✨
          </div>
          <p className="text-white/40">No moments yet. Create one for an event or mood!</p>
          <Button onClick={() => setShowModal(true)} variant="outline" size="sm" className="gap-2">
            <Plus className="w-4 h-4" />
            Create Moment
          </Button>
        </div>
      )}

      <Modal
        open={showModal}
        onClose={() => {
          setShowModal(false);
          setTitle("");
          setDescription("");
          setSelectedDuration(24);
        }}
        title="New Moment"
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Album dropping today! 🎵"
          />
          <Textarea
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tell visitors what's happening..."
            rows={2}
          />
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-white/70">Duration</label>
            <div className="flex flex-wrap gap-2">
              {DURATION_PRESETS.map((preset) => (
                <button
                  key={preset.hours}
                  onClick={() => setSelectedDuration(preset.hours)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                    selectedDuration === preset.hours
                      ? "bg-violet-600 text-white"
                      : "bg-white/5 border border-white/10 text-white/60 hover:text-white hover:border-white/20"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-white/30 mt-1">
              Expires: {new Date(Date.now() + selectedDuration * 3600000).toLocaleString()}
            </p>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button
              className="flex-1 gap-2"
              onClick={handleCreate}
              loading={saving}
              disabled={!title.trim()}
            >
              <Zap className="w-4 h-4" />
              Activate
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
