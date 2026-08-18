"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import type { TimelineEntry } from "@/lib/types/database";
import { Clock, Plus, Edit2, Trash2, Link2 } from "lucide-react";

const CATEGORIES = ["Education", "Work", "Achievement", "Travel", "Personal", "Project", "Other"];

export default function TimelinePage() {
  const { profile } = useAuthStore();
  const [entries, setEntries] = useState<TimelineEntry[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<TimelineEntry | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [entryDate, setEntryDate] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [category, setCategory] = useState("");
  const [saving, setSaving] = useState(false);
  const supabase = createClient();
  const { toast } = useToast();

  useEffect(() => {
    if (!profile) return;
    loadEntries();
  }, [profile?.id]);

  const loadEntries = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from("timeline_entries")
      .select("*")
      .eq("profile_id", profile.id)
      .order("entry_date", { ascending: false });
    if (data) setEntries(data);
  };

  const openModal = (entry?: TimelineEntry) => {
    if (entry) {
      setEditing(entry);
      setTitle(entry.title);
      setDescription(entry.description || "");
      setEntryDate(entry.entry_date.split("T")[0]);
      setLinkUrl(entry.link_url || "");
      setCategory(entry.category || "");
    } else {
      setEditing(null);
      setTitle("");
      setDescription("");
      setEntryDate("");
      setLinkUrl("");
      setCategory("");
    }
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!profile || !title.trim() || !entryDate) return;
    setSaving(true);

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      entry_date: entryDate,
      link_url: linkUrl.trim() || null,
      category: category || null,
      is_visible: true,
    };

    if (editing) {
      const { error } = await supabase
        .from("timeline_entries")
        .update(payload)
        .eq("id", editing.id);
      if (error) toast("Failed to update entry", "error");
      else { toast("Entry updated!", "success"); await loadEntries(); }
    } else {
      const { error } = await supabase
        .from("timeline_entries")
        .insert({ ...payload, profile_id: profile.id, order_index: entries.length });
      if (error) toast("Failed to create entry", "error");
      else { toast("Entry created!", "success"); await loadEntries(); }
    }

    setSaving(false);
    setShowModal(false);
  };

  const handleDelete = async (entry: TimelineEntry) => {
    if (!confirm(`Delete "${entry.title}"?`)) return;
    await supabase.from("timeline_entries").delete().eq("id", entry.id);
    toast("Entry deleted", "info");
    await loadEntries();
  };

  const toggleVisibility = async (entry: TimelineEntry) => {
    await supabase
      .from("timeline_entries")
      .update({ is_visible: !entry.is_visible })
      .eq("id", entry.id);
    await loadEntries();
  };

  const CATEGORY_EMOJI: Record<string, string> = {
    Education: "🎓",
    Work: "💼",
    Achievement: "🏆",
    Travel: "✈️",
    Personal: "❤️",
    Project: "🚀",
    Other: "⭐",
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto pb-24 lg:pb-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <Clock className="w-6 h-6 text-violet-400" />
            Timeline
          </h1>
          <p className="text-white/50 text-sm mt-1">
            Share your journey — milestones, achievements, and experiences.
          </p>
        </div>
        <Button onClick={() => openModal()} size="sm" className="gap-2">
          <Plus className="w-4 h-4" />
          Add Entry
        </Button>
      </div>

      {entries.length === 0 ? (
        <div className="text-center py-16 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-3xl">
            📅
          </div>
          <p className="text-white/40">No timeline entries yet. Document your journey!</p>
          <Button onClick={() => openModal()} variant="outline" size="sm" className="gap-2">
            <Plus className="w-4 h-4" />
            Add First Entry
          </Button>
        </div>
      ) : (
        <div className="relative">
          <div className="absolute left-8 top-0 bottom-0 w-px bg-white/10" />
          <div className="space-y-4">
            {entries.map((entry) => (
              <div key={entry.id} className="relative flex gap-6 group">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl shrink-0 z-10 bg-violet-500/10 border border-white/10">
                  {CATEGORY_EMOJI[entry.category || "Other"] || "⭐"}
                </div>
                <div
                  className={`flex-1 p-4 rounded-2xl border transition-all ${
                    entry.is_visible
                      ? "bg-white/3 border-white/8 hover:border-white/15"
                      : "bg-white/1 border-white/5 opacity-50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-white">{entry.title}</h3>
                        {entry.category && (
                          <span className="text-xs text-violet-400 bg-violet-500/10 px-1.5 py-0.5 rounded border border-violet-500/20">
                            {entry.category}
                          </span>
                        )}
                        {!entry.is_visible && (
                          <span className="text-xs text-white/30 bg-white/5 px-1.5 py-0.5 rounded">Hidden</span>
                        )}
                      </div>
                      <p className="text-xs text-white/40 mt-0.5">
                        {new Date(entry.entry_date).toLocaleDateString("en-US", {
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                      {entry.description && (
                        <p className="text-sm text-white/60 mt-2">{entry.description}</p>
                      )}
                      {entry.link_url && (
                        <a
                          href={entry.link_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 mt-2"
                        >
                          <Link2 className="w-3 h-3" />
                          Visit Link
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => toggleVisibility(entry)}
                        className="text-white/30 hover:text-white"
                        title={entry.is_visible ? "Hide" : "Show"}
                      >
                        <span className="text-xs">{entry.is_visible ? "👁️" : "🙈"}</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openModal(entry)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDelete(entry)}
                        className="text-white/30 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? "Edit Entry" : "New Timeline Entry"}
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Graduated from University"
          />
          <Textarea
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What happened? Share the story..."
            rows={3}
          />
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-white/70">Date *</label>
              <input
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="h-10 w-full rounded-lg bg-white/5 border border-white/10 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-white/70">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 w-full rounded-lg bg-white/5 border border-white/10 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <option value="">None</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <Input
            label="Link URL"
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://..."
          />
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleSave}
              loading={saving}
              disabled={!title.trim() || !entryDate}
            >
              {editing ? "Save" : "Create"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
