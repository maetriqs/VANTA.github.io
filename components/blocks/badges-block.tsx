"use client";
import { useState, useEffect } from "react";
import { BlockWrapper } from "./block-wrapper";
import type { Profile, ProfileBlock, Badge, ThemeConfig } from "@/lib/types/database";
import { createClient } from "@/lib/supabase/client";
import { Award } from "lucide-react";

interface Props {
  block: ProfileBlock;
  profile: Profile;
  isPreview?: boolean;
}

const RARITY_COLORS: Record<string, string> = {
  common: "#94a3b8",
  rare: "#3b82f6",
  epic: "#a855f7",
  legendary: "#f59e0b",
};

export function BadgesBlock({ block, profile, isPreview }: Props) {
  const theme = profile.theme_config as Partial<ThemeConfig>;
  const primaryColor = theme.primaryColor || "#7c3aed";
  const [badges, setBadges] = useState<Badge[]>([]);
  const supabase = createClient();

  useEffect(() => {
    supabase
      .from("user_badges")
      .select("badge_id")
      .eq("user_id", profile.user_id)
      .then(async ({ data: ubData }) => {
        if (!ubData?.length) return;
        const badgeIds = ubData.map((ub) => ub.badge_id);
        const { data: badgeData } = await supabase
          .from("badges")
          .select("*")
          .in("id", badgeIds);
        if (badgeData) setBadges(badgeData as Badge[]);
      });
  }, [profile.user_id]);

  return (
    <BlockWrapper block={block} profile={profile}>
      <div className="p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4" style={{ color: primaryColor }} />
          <h3 className="text-sm font-semibold text-white">{block.title || "Badges"}</h3>
        </div>
        {badges.length === 0 ? (
          <p className="text-xs text-white/30 text-center py-2">No badges yet</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium"
                style={{
                  background: `${RARITY_COLORS[badge.rarity] || primaryColor}20`,
                  border: `1px solid ${RARITY_COLORS[badge.rarity] || primaryColor}40`,
                  color: RARITY_COLORS[badge.rarity] || primaryColor,
                }}
                title={badge.description || badge.name}
              >
                <span>{badge.icon}</span>
                <span>{badge.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </BlockWrapper>
  );
}
