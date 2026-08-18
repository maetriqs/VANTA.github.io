"use client";
import { useEditorStore } from "@/lib/stores/editor-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { cn } from "@/lib/utils/cn";
import { ProfileRenderer } from "@/components/profile/profile-renderer";

type Device = "desktop" | "tablet" | "mobile";

const DEVICE_SIZES: Record<Device, string> = {
  desktop: "w-full max-w-2xl",
  tablet: "w-[768px]",
  mobile: "w-[375px]",
};

export function ProfilePreview({ device }: { device: Device }) {
  const { profile: editorProfile, blocks, socialLinks, musicTracks, themeConfig } = useEditorStore();
  const { profile } = useAuthStore();

  const activeProfile = editorProfile || profile;
  if (!activeProfile) return null;

  // Merge current editor config into profile for preview
  const previewProfile = {
    ...activeProfile,
    theme_config: themeConfig,
  };

  return (
    <div
      className={cn(
        "relative transition-all duration-300 min-h-96",
        DEVICE_SIZES[device],
        device !== "desktop" && "mx-auto"
      )}
    >
      {device === "mobile" && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/10 rounded-full" />
      )}
      <div
        className={cn(
          "rounded-2xl overflow-hidden border border-white/8",
          device === "mobile" && "min-h-[667px]",
          device === "tablet" && "min-h-[1024px]"
        )}
        style={{
          background: themeConfig.backgroundColor,
          fontFamily: themeConfig.fontFamily,
          fontSize: `${themeConfig.fontSize}px`,
          letterSpacing: `${themeConfig.letterSpacing}px`,
          color: themeConfig.textColor,
        }}
      >
        <ProfileRenderer
          profile={previewProfile as typeof activeProfile}
          blocks={blocks}
          socialLinks={socialLinks}
          musicTracks={musicTracks}
          isPreview
        />
      </div>
    </div>
  );
}
