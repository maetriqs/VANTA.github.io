"use client";
import type { ReactNode } from "react";
import type { Profile, ProfileBlock, ThemeConfig } from "@/lib/types/database";
import { cn } from "@/lib/utils/cn";

interface BlockWrapperProps {
  block: ProfileBlock;
  profile: Profile;
  children: ReactNode;
  className?: string;
}

export function BlockWrapper({ block, profile, children, className }: BlockWrapperProps) {
  const theme = profile.theme_config as Partial<ThemeConfig>;

  return (
    <div
      className={cn("overflow-hidden", className)}
      style={{
        background: theme.cardBackground || "rgba(15,15,26,0.8)",
        border: theme.cardBorder || "1px solid rgba(255,255,255,0.08)",
        borderRadius: `${theme.cardBorderRadius || 16}px`,
        boxShadow: theme.cardGlow !== "none" ? theme.cardGlow : theme.cardShadow || "0 4px 32px rgba(0,0,0,0.4)",
        opacity: block.is_visible ? 1 : 0.4,
      }}
    >
      {children}
    </div>
  );
}
