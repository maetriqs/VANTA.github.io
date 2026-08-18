"use client";
import Image from "next/image";
import { BlockWrapper } from "./block-wrapper";
import type { Profile, ProfileBlock, ThemeConfig } from "@/lib/types/database";
import { MapPin, Globe, Calendar } from "lucide-react";

interface Props {
  block: ProfileBlock;
  profile: Profile;
  isPreview?: boolean;
}

export function ProfileCardBlock({ block, profile, isPreview }: Props) {
  const theme = profile.theme_config as Partial<ThemeConfig>;
  const isStatusExpired =
    profile.status_expires_at &&
    new Date(profile.status_expires_at) < new Date();

  return (
    <BlockWrapper block={block} profile={profile}>
      {/* Banner */}
      <div
        className="h-28 relative overflow-hidden"
        style={
          profile.banner_url
            ? { backgroundImage: `url(${profile.banner_url})`, backgroundSize: "cover", backgroundPosition: "center" }
            : {
                background: `linear-gradient(135deg, ${theme.primaryColor || "#7c3aed"}40, ${theme.accentColor || "#06b6d4"}30)`,
              }
        }
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      </div>

      {/* Content */}
      <div className="px-5 pb-5">
        {/* Avatar */}
        <div className="flex items-end justify-between -mt-8 mb-4">
          <div className="relative">
            <div
              className="w-16 h-16 rounded-full border-4 overflow-hidden flex items-center justify-center text-xl font-bold"
              style={{
                borderColor: theme.backgroundColor || "#0a0a12",
                background: `linear-gradient(135deg, ${theme.primaryColor || "#7c3aed"}, ${theme.accentColor || "#06b6d4"})`,
              }}
            >
              {profile.avatar_url ? (
                <Image
                  src={profile.avatar_url}
                  alt={profile.display_name || profile.username}
                  width={64}
                  height={64}
                  className="w-full h-full object-cover"
                  unoptimized
                />
              ) : (
                <span>{(profile.display_name || profile.username)?.[0]?.toUpperCase()}</span>
              )}
            </div>
            {/* Online indicator */}
            <div
              className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 bg-emerald-500"
              style={{ borderColor: theme.backgroundColor || "#0a0a12" }}
            />
          </div>
          {profile.is_verified && (
            <div
              className="text-xs px-2 py-1 rounded-full font-medium"
              style={{
                background: `${theme.primaryColor || "#7c3aed"}30`,
                color: theme.primaryColor || "#7c3aed",
                border: `1px solid ${theme.primaryColor || "#7c3aed"}40`,
              }}
            >
              ✓ Verified
            </div>
          )}
        </div>

        {/* Identity */}
        <div className="space-y-1 mb-3">
          <h1 className="text-xl font-bold text-white">
            {profile.display_name || profile.username}
          </h1>
          <p className="text-sm" style={{ color: `${theme.textColor || "#f1f5f9"}60` }}>
            @{profile.username}
          </p>
          {profile.pronouns && (
            <p className="text-xs" style={{ color: `${theme.textColor || "#f1f5f9"}40` }}>
              {profile.pronouns}
            </p>
          )}
        </div>

        {/* Status */}
        {profile.status && !isStatusExpired && (
          <div
            className="flex items-center gap-2 text-sm mb-3 px-3 py-2 rounded-xl"
            style={{
              background: `${theme.primaryColor || "#7c3aed"}15`,
              border: `1px solid ${theme.primaryColor || "#7c3aed"}25`,
            }}
          >
            {profile.status_emoji && <span>{profile.status_emoji}</span>}
            <span style={{ color: `${theme.textColor || "#f1f5f9"}80` }}>
              {profile.status}
            </span>
          </div>
        )}

        {/* Bio */}
        {profile.bio && (
          <p
            className="text-sm leading-relaxed mb-4"
            style={{ color: `${theme.textColor || "#f1f5f9"}70` }}
          >
            {profile.bio}
          </p>
        )}

        {/* Meta */}
        <div className="flex flex-wrap gap-3 text-xs"
          style={{ color: `${theme.textColor || "#f1f5f9"}50` }}>
          {profile.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {profile.location}
            </span>
          )}
          {profile.website && (
            <a
              href={profile.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:opacity-80 transition-opacity"
              style={{ color: theme.accentColor || "#06b6d4" }}
            >
              <Globe className="w-3 h-3" />
              {profile.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
            </a>
          )}
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            Joined {new Date(profile.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </span>
        </div>
      </div>
    </BlockWrapper>
  );
}
