"use client";
import { useState, useEffect } from "react";
import { BlockWrapper } from "./block-wrapper";
import type { Profile, ProfileBlock, GuestbookEntry, ThemeConfig } from "@/lib/types/database";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { BookOpen, Send, MessageCircle } from "lucide-react";
import { sanitizeText } from "@/lib/utils/profile";
import { formatDistanceToNow } from "date-fns";

interface Props {
  block: ProfileBlock;
  profile: Profile;
  isPreview?: boolean;
}

export function GuestbookBlock({ block, profile, isPreview }: Props) {
  const theme = profile.theme_config as Partial<ThemeConfig>;
  const primaryColor = theme.primaryColor || "#7c3aed";
  const { user } = useAuthStore();
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    if (isPreview) return;
    supabase
      .from("guestbook_entries")
      .select("*")
      .eq("profile_id", profile.id)
      .eq("is_approved", true)
      .order("created_at", { ascending: false })
      .limit(10)
      .then(({ data }) => {
        if (data) setEntries(data);
      });
  }, [profile.id, isPreview]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !user) return;
    setSubmitting(true);

    const clean = sanitizeText(message, 1000);

    const { error } = await supabase.from("guestbook_entries").insert({
      profile_id: profile.id,
      author_id: user.id,
      message: clean,
      is_approved: !profile.guestbook_requires_approval,
      is_anonymous: false,
      is_pinned: false,
    });

    if (!error) {
      setMessage("");
      setSubmitted(true);
      if (!profile.guestbook_requires_approval) {
        // Reload entries
        const { data } = await supabase
          .from("guestbook_entries")
          .select("*")
          .eq("profile_id", profile.id)
          .eq("is_approved", true)
          .order("created_at", { ascending: false })
          .limit(10);
        if (data) setEntries(data);
      }
    }

    setSubmitting(false);
  };

  return (
    <BlockWrapper block={block} profile={profile}>
      <div className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4" style={{ color: primaryColor }} />
          <h3 className="text-sm font-semibold text-white">
            {block.title || "Guestbook"}
          </h3>
        </div>

        {/* Submit form */}
        {profile.allow_guestbook && !isPreview && (
          <form onSubmit={handleSubmit} className="space-y-3">
            {submitted ? (
              <div
                className="p-3 rounded-xl text-sm text-center"
                style={{ background: `${primaryColor}15`, color: `${theme.textColor || "#f1f5f9"}80` }}
              >
                {profile.guestbook_requires_approval
                  ? "Message submitted! Waiting for approval ✨"
                  : "Message posted! Thanks for visiting 💜"}
              </div>
            ) : (
              <>
                {!user && (
                  <p className="text-xs text-white/40 text-center">
                    <a href="/auth/login" className="text-violet-400 hover:underline">Sign in</a> to leave a message
                  </p>
                )}
                {user && (
                  <>
                    <Textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Leave a message..."
                      rows={3}
                      maxLength={1000}
                    />
                    <Button
                      type="submit"
                      loading={submitting}
                      disabled={!message.trim()}
                      size="sm"
                      className="w-full gap-2"
                    >
                      <Send className="w-3 h-3" />
                      {profile.guestbook_requires_approval ? "Submit for approval" : "Post message"}
                    </Button>
                  </>
                )}
              </>
            )}
          </form>
        )}

        {/* Entries */}
        {entries.length > 0 ? (
          <div className="space-y-3">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="p-3 rounded-xl space-y-1"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-white">
                    {entry.is_anonymous ? "Anonymous" : entry.author_name || "Visitor"}
                  </span>
                  <span className="text-[10px] text-white/30">
                    {formatDistanceToNow(new Date(entry.created_at), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-sm text-white/70">{entry.message}</p>
              </div>
            ))}
          </div>
        ) : (
          !isPreview && (
            <div className="text-center py-4 space-y-1">
              <MessageCircle className="w-6 h-6 text-white/20 mx-auto" />
              <p className="text-xs text-white/30">Be the first to leave a message</p>
            </div>
          )
        )}

        {isPreview && (
          <div className="text-center py-2">
            <p className="text-xs text-white/30">Guestbook entries appear here</p>
          </div>
        )}
      </div>
    </BlockWrapper>
  );
}
