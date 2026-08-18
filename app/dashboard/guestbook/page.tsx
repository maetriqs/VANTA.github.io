"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { BookOpen, Check, Trash2, EyeOff, MessageSquare } from "lucide-react";

interface GuestbookEntry {
  id: string;
  profile_id: string;
  author_id: string | null;
  author_name: string;
  author_avatar: string | null;
  message: string;
  is_approved: boolean;
  is_pinned: boolean;
  created_at: string;
}

export default function GuestbookPage() {
  const { profile } = useAuthStore();
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [tab, setTab] = useState<"pending" | "approved">("pending");
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const { toast } = useToast();

  useEffect(() => {
    if (!profile) return;
    loadEntries();
  }, [profile?.id]);

  const loadEntries = async () => {
    if (!profile) return;
    setLoading(true);
    const { data } = await supabase
      .from("guestbook_entries")
      .select("*")
      .eq("profile_id", profile.id)
      .order("created_at", { ascending: false });
    if (data) setEntries(data as GuestbookEntry[]);
    setLoading(false);
  };

  const handleApprove = async (entry: GuestbookEntry) => {
    const { error } = await supabase
      .from("guestbook_entries")
      .update({ is_approved: true })
      .eq("id", entry.id);
    if (!error) {
      toast("Message approved", "success");
      await loadEntries();
    }
  };

  const handleDelete = async (entry: GuestbookEntry) => {
    const { error } = await supabase
      .from("guestbook_entries")
      .delete()
      .eq("id", entry.id);
    if (!error) {
      toast("Message deleted", "info");
      await loadEntries();
    }
  };

  const handlePin = async (entry: GuestbookEntry) => {
    const { error } = await supabase
      .from("guestbook_entries")
      .update({ is_pinned: !entry.is_pinned })
      .eq("id", entry.id);
    if (!error) {
      toast(entry.is_pinned ? "Unpinned" : "Pinned to top", "success");
      await loadEntries();
    }
  };

  const pending = entries.filter((e) => !e.is_approved);
  const approved = entries.filter((e) => e.is_approved);
  const displayed = tab === "pending" ? pending : approved;

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto pb-24 lg:pb-8">
      <div className="flex items-center gap-3 mb-8">
        <BookOpen className="w-6 h-6 text-violet-400" />
        <div>
          <h1 className="text-2xl font-bold">Guestbook</h1>
          <p className="text-white/50 text-sm mt-0.5">Manage messages left by visitors</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-white/5 p-1 rounded-xl w-fit">
        {[
          { id: "pending", label: "Pending", count: pending.length },
          { id: "approved", label: "Approved", count: approved.length },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as "pending" | "approved")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.id
                ? "bg-violet-600 text-white"
                : "text-white/50 hover:text-white"
            }`}
          >
            {t.label}
            {t.count > 0 && (
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${
                  tab === t.id ? "bg-white/20" : "bg-white/10"
                }`}
              >
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-white/30">Loading...</div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-16 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
            <MessageSquare className="w-8 h-8 text-white/20" />
          </div>
          <p className="text-white/40">
            {tab === "pending"
              ? "No pending messages to review."
              : "No approved messages yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayed.map((entry) => (
            <div
              key={entry.id}
              className={`p-5 rounded-2xl border transition-all group ${
                entry.is_pinned
                  ? "bg-violet-950/20 border-violet-500/30"
                  : "bg-white/3 border-white/8 hover:border-white/15"
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-sm font-bold shrink-0">
                  {entry.author_name?.[0]?.toUpperCase() || "?"}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm text-white">{entry.author_name}</span>
                    {entry.is_pinned && (
                      <span className="text-xs text-violet-400 bg-violet-500/10 px-1.5 py-0.5 rounded border border-violet-500/20">
                        📌 Pinned
                      </span>
                    )}
                    <span className="text-xs text-white/30">
                      {new Date(entry.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-white/70 mt-1.5 leading-relaxed">{entry.message}</p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  {!entry.is_approved && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleApprove(entry)}
                      className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                      title="Approve"
                    >
                      <Check className="w-4 h-4" />
                    </Button>
                  )}
                  {entry.is_approved && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handlePin(entry)}
                      className="text-white/30 hover:text-violet-400"
                      title={entry.is_pinned ? "Unpin" : "Pin to top"}
                    >
                      <span className="text-sm">📌</span>
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => handleDelete(entry)}
                    className="text-white/30 hover:text-red-400"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Auto-approve info */}
      <div className="mt-8 p-4 rounded-2xl bg-white/3 border border-white/8">
        <p className="text-xs text-white/40">
          <span className="text-white/60 font-medium">Tip:</span> You can toggle auto-approve in your{" "}
          <a href="/dashboard/settings" className="text-violet-400 hover:text-violet-300">
            guestbook settings
          </a>
          . When enabled, messages from logged-in users appear instantly.
        </p>
      </div>
    </div>
  );
}
