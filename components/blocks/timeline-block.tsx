"use client";
import { useState, useEffect } from "react";
import { BlockWrapper } from "./block-wrapper";
import type { Profile, ProfileBlock, TimelineEntry, ThemeConfig } from "@/lib/types/database";
import { createClient } from "@/lib/supabase/client";
import { Clock, ExternalLink } from "lucide-react";
import { format } from "date-fns";

interface Props {
  block: ProfileBlock;
  profile: Profile;
  isPreview?: boolean;
}

export function TimelineBlock({ block, profile, isPreview }: Props) {
  const theme = profile.theme_config as Partial<ThemeConfig>;
  const primaryColor = theme.primaryColor || "#7c3aed";
  const [entries, setEntries] = useState<TimelineEntry[]>([]);
  const supabase = createClient();

  useEffect(() => {
    if (isPreview) {
      // Sample data for preview
      setEntries([
        {
          id: "1", profile_id: profile.id,
          title: "Started building VANTA",
          description: "The journey begins",
          image_url: null, link_url: null,
          entry_date: "2026-01-01",
          category: "project",
          is_visible: true, order_index: 0, created_at: "2026-01-01",
        },
        {
          id: "2", profile_id: profile.id,
          title: "First 100 users",
          description: "Community is growing!",
          image_url: null, link_url: null,
          entry_date: "2026-03-15",
          category: "milestone",
          is_visible: true, order_index: 1, created_at: "2026-03-15",
        },
      ]);
      return;
    }

    supabase
      .from("timeline_entries")
      .select("*")
      .eq("profile_id", profile.id)
      .eq("is_visible", true)
      .order("entry_date", { ascending: false })
      .limit(10)
      .then(({ data }) => {
        if (data) setEntries(data);
      });
  }, [profile.id, isPreview]);

  return (
    <BlockWrapper block={block} profile={profile}>
      <div className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" style={{ color: primaryColor }} />
          <h3 className="text-sm font-semibold text-white">{block.title || "Timeline"}</h3>
        </div>

        {entries.length === 0 ? (
          <p className="text-sm text-white/30 text-center py-4">No timeline entries yet</p>
        ) : (
          <div className="relative pl-5 space-y-5">
            {/* Vertical line */}
            <div
              className="absolute left-2 top-1.5 bottom-1.5 w-px"
              style={{ background: `${primaryColor}30` }}
            />

            {entries.map((entry) => (
              <div key={entry.id} className="relative">
                {/* Dot */}
                <div
                  className="absolute -left-3.5 top-1 w-3 h-3 rounded-full border-2"
                  style={{
                    background: theme.backgroundColor || "#0a0a12",
                    borderColor: primaryColor,
                  }}
                />
                <div className="space-y-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {entry.category && (
                        <span
                          className="text-[10px] font-medium uppercase tracking-wide mb-1 block"
                          style={{ color: `${primaryColor}80` }}
                        >
                          {entry.category}
                        </span>
                      )}
                      <h4 className="text-sm font-semibold text-white">{entry.title}</h4>
                    </div>
                    <span className="text-[10px] text-white/30 shrink-0 mt-0.5">
                      {format(new Date(entry.entry_date), "MMM yyyy")}
                    </span>
                  </div>
                  {entry.description && (
                    <p className="text-xs text-white/50 leading-relaxed">{entry.description}</p>
                  )}
                  {entry.link_url && (
                    <a
                      href={entry.link_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs mt-1 hover:opacity-80 transition-opacity"
                      style={{ color: theme.accentColor || "#06b6d4" }}
                    >
                      View more <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </BlockWrapper>
  );
}
