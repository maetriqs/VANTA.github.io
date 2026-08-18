"use client";
import type { Profile, ProfileBlock, ThemeConfig } from "@/lib/types/database";

interface Props {
  block: ProfileBlock;
  profile: Profile;
  isPreview?: boolean;
}

export function DividerBlock({ block, profile }: Props) {
  const theme = profile.theme_config as Partial<ThemeConfig>;
  const primaryColor = theme.primaryColor || "#7c3aed";
  const config = block.config as { style?: "line" | "dots" | "gradient"; label?: string };

  if (config.style === "dots") {
    return (
      <div className="flex items-center justify-center gap-2 py-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: `${primaryColor}${i === 1 ? "80" : "40"}` }}
          />
        ))}
      </div>
    );
  }

  if (config.label) {
    return (
      <div className="flex items-center gap-3 py-2">
        <div className="flex-1 h-px" style={{ background: `${primaryColor}20` }} />
        <span className="text-xs text-white/40">{config.label}</span>
        <div className="flex-1 h-px" style={{ background: `${primaryColor}20` }} />
      </div>
    );
  }

  return (
    <div className="py-2">
      <div
        className="h-px"
        style={
          config.style === "gradient"
            ? { background: `linear-gradient(to right, transparent, ${primaryColor}50, transparent)` }
            : { background: `${primaryColor}20` }
        }
      />
    </div>
  );
}
