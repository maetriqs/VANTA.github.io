"use client";
import { BlockWrapper } from "./block-wrapper";
import type { Profile, ProfileBlock, ThemeConfig } from "@/lib/types/database";
import { Activity } from "lucide-react";

interface Props {
  block: ProfileBlock;
  profile: Profile;
  isPreview?: boolean;
}

export function StatusBlock({ block, profile }: Props) {
  const theme = profile.theme_config as Partial<ThemeConfig>;
  const primaryColor = theme.primaryColor || "#7c3aed";
  const isExpired =
    profile.status_expires_at && new Date(profile.status_expires_at) < new Date();

  if (!profile.status || isExpired) {
    return (
      <BlockWrapper block={block} profile={profile}>
        <div className="p-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: `${primaryColor}15` }}>
            <Activity className="w-4 h-4" style={{ color: primaryColor }} />
          </div>
          <p className="text-sm text-white/30">No active status</p>
        </div>
      </BlockWrapper>
    );
  }

  return (
    <BlockWrapper block={block} profile={profile}>
      <div
        className="p-4 flex items-center gap-3"
        style={{ background: `${primaryColor}08` }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-lg shrink-0"
          style={{ background: `${primaryColor}15` }}
        >
          {profile.status_emoji || "💬"}
        </div>
        <div>
          {block.title && (
            <p className="text-xs text-white/40 mb-0.5">{block.title}</p>
          )}
          <p className="text-sm text-white">{profile.status}</p>
          {profile.status_expires_at && (
            <p className="text-xs text-white/30 mt-0.5">
              Until {new Date(profile.status_expires_at).toLocaleTimeString()}
            </p>
          )}
        </div>
        <div className="ml-auto w-2 h-2 rounded-full animate-pulse" style={{ background: primaryColor }} />
      </div>
    </BlockWrapper>
  );
}
