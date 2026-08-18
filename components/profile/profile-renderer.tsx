"use client";
import { useEffect, useRef, useState } from "react";
import type { Profile, ProfileBlock, SocialLink, MusicTrack, ThemeConfig, ThemeEffect } from "@/lib/types/database";
import { ProfileCardBlock } from "@/components/blocks/profile-card-block";
import { TextBlock } from "@/components/blocks/text-block";
import { SocialLinksBlock } from "@/components/blocks/social-links-block";
import { MusicPlayerBlock } from "@/components/blocks/music-player-block";
import { StatusBlock } from "@/components/blocks/status-block";
import { GuestbookBlock } from "@/components/blocks/guestbook-block";
import { TimelineBlock } from "@/components/blocks/timeline-block";
import { DividerBlock } from "@/components/blocks/divider-block";
import { BadgesBlock } from "@/components/blocks/badges-block";
import { EffectsLayer } from "@/components/profile/effects-layer";
import { cn } from "@/lib/utils/cn";

interface ProfileRendererProps {
  profile: Profile;
  blocks: ProfileBlock[];
  socialLinks: SocialLink[];
  musicTracks: MusicTrack[];
  isPreview?: boolean;
  className?: string;
}

function renderBlock(
  block: ProfileBlock,
  profile: Profile,
  socialLinks: SocialLink[],
  musicTracks: MusicTrack[],
  isPreview: boolean
) {
  const props = { block, profile, isPreview };

  switch (block.type) {
    case "profile_card":
      return <ProfileCardBlock {...props} />;
    case "text":
      return <TextBlock {...props} />;
    case "social_links":
      return <SocialLinksBlock {...props} links={socialLinks} />;
    case "music_player":
    case "currently_listening":
    case "currently_playing":
      return <MusicPlayerBlock {...props} tracks={musicTracks} />;
    case "status":
      return <StatusBlock {...props} />;
    case "guestbook":
      return <GuestbookBlock {...props} />;
    case "timeline":
      return <TimelineBlock {...props} />;
    case "badges":
      return <BadgesBlock {...props} />;
    case "divider":
      return <DividerBlock {...props} />;
    default:
      return (
        <div className="p-4 rounded-xl border border-white/10 bg-white/3 text-center text-xs text-white/40">
          {block.type.replace(/_/g, " ")} block
        </div>
      );
  }
}

export function ProfileRenderer({
  profile,
  blocks,
  socialLinks,
  musicTracks,
  isPreview = false,
  className,
}: ProfileRendererProps) {
  const theme = profile.theme_config as Partial<ThemeConfig>;
  const effects = (theme.effects || []) as ThemeEffect[];
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const visibleBlocks = blocks.filter((b) => b.is_visible);

  const backgroundStyle = (() => {
    switch (theme.backgroundType) {
      case "gradient":
        return {
          background: `linear-gradient(135deg, ${theme.backgroundColor || "#0a0a12"}, ${theme.secondaryColor || "#0f0f1a"})`,
        };
      case "animated":
        return {
          background: `linear-gradient(-45deg, ${theme.backgroundColor || "#0a0a12"}, #1a0a2e, #0a1a2e, ${theme.backgroundColor || "#0a0a12"})`,
          backgroundSize: "400% 400%",
          animation: "aurora 8s ease infinite",
        };
      default:
        return {
          background: theme.backgroundColor || "#0a0a12",
        };
    }
  })();

  return (
    <div
      ref={containerRef}
      className={cn("relative min-h-full", className)}
      style={{
        ...backgroundStyle,
        color: theme.textColor || "#f1f5f9",
        fontFamily: theme.fontFamily || "Inter",
        fontSize: `${theme.fontSize || 16}px`,
        letterSpacing: `${theme.letterSpacing || 0}px`,
      }}
    >
      {/* Overlay */}
      {(theme.backgroundOverlayOpacity || 0) > 0 && (
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background: theme.backgroundOverlay || "#000000",
            opacity: theme.backgroundOverlayOpacity || 0,
          }}
        />
      )}

      {/* Effects layer */}
      {mounted && effects.length > 0 && !isPreview && (
        <EffectsLayer effects={effects} />
      )}

      {/* Content */}
      <div className="relative z-10 max-w-2xl mx-auto px-4 py-8 space-y-4">
        {visibleBlocks.length === 0 ? (
          isPreview ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
                <span className="text-2xl">🎨</span>
              </div>
              <p className="text-white/30 text-sm">Add blocks to build your profile</p>
            </div>
          ) : null
        ) : (
          visibleBlocks.map((block) => (
            <div
              key={block.id}
              className={cn(
                "profile-block",
                theme.entranceAnimation === "fade" && mounted && "animate-fade-in",
                theme.entranceAnimation === "slide-up" && mounted && "animate-slide-up",
                theme.entranceAnimation === "scale" && mounted && "animate-scale-in"
              )}
              style={{
                borderRadius: `${theme.cardBorderRadius || 16}px`,
              }}
            >
              {renderBlock(block, profile, socialLinks, musicTracks, isPreview)}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
