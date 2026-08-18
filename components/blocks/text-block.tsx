"use client";
import { BlockWrapper } from "./block-wrapper";
import type { Profile, ProfileBlock, ThemeConfig } from "@/lib/types/database";

interface Props {
  block: ProfileBlock;
  profile: Profile;
  isPreview?: boolean;
}

export function TextBlock({ block, profile, isPreview }: Props) {
  const theme = profile.theme_config as Partial<ThemeConfig>;
  const config = block.config as { content?: string; align?: string };

  return (
    <BlockWrapper block={block} profile={profile}>
      <div className="p-5">
        {block.title && (
          <h3 className="text-sm font-semibold mb-2" style={{ color: theme.primaryColor || "#7c3aed" }}>
            {block.title}
          </h3>
        )}
        <p
          className="text-sm leading-relaxed whitespace-pre-wrap"
          style={{
            color: `${theme.textColor || "#f1f5f9"}80`,
            textAlign: (config.align as "left" | "center" | "right") || "left",
          }}
        >
          {config.content || (isPreview ? "Add your text content here..." : "")}
        </p>
      </div>
    </BlockWrapper>
  );
}
