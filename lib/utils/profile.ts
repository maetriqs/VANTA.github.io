export const RESERVED_USERNAMES = new Set([
  "admin",
  "api",
  "app",
  "auth",
  "blog",
  "dashboard",
  "discover",
  "editor",
  "explore",
  "help",
  "home",
  "login",
  "logout",
  "moment",
  "moments",
  "premium",
  "profile",
  "register",
  "reset",
  "settings",
  "signup",
  "status",
  "support",
  "terms",
  "privacy",
  "vanta",
  "www",
  "u",
  "user",
  "users",
]);

export const USERNAME_REGEX = /^[a-z0-9_-]{3,32}$/;

export function validateUsername(username: string): string | null {
  if (!username) return "Username is required";
  if (username.length < 3) return "Username must be at least 3 characters";
  if (username.length > 32) return "Username must be at most 32 characters";
  if (!USERNAME_REGEX.test(username))
    return "Username can only contain lowercase letters, numbers, underscores, and hyphens";
  if (RESERVED_USERNAMES.has(username)) return "This username is reserved";
  return null;
}

export function sanitizeText(text: string, maxLength = 500): string {
  return text
    .replace(/<[^>]*>/g, "")
    .trim()
    .slice(0, maxLength);
}

export function formatViews(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function getProfileUrl(username: string): string {
  const base = process.env.NEXT_PUBLIC_APP_URL || "";
  return `${base}/${username}`;
}

export const PLATFORM_ICONS: Record<string, string> = {
  twitter: "https://abs.twimg.com/favicons/twitter.2.ico",
  github: "github",
  discord: "discord",
  youtube: "youtube",
  twitch: "twitch",
  instagram: "instagram",
  tiktok: "tiktok",
  spotify: "spotify",
  linkedin: "linkedin",
  steam: "steam",
  reddit: "reddit",
  snapchat: "snapchat",
  pinterest: "pinterest",
  behance: "behance",
  dribbble: "dribbble",
  medium: "medium",
  substack: "substack",
  patreon: "patreon",
  kofi: "kofi",
  website: "globe",
};

export const DEFAULT_THEME_CONFIG = {
  primaryColor: "#7c3aed",
  secondaryColor: "#4f46e5",
  accentColor: "#06b6d4",
  textColor: "#f1f5f9",
  backgroundColor: "#0f0f1a",
  backgroundType: "solid" as const,
  backgroundValue: "#0f0f1a",
  backgroundBlur: 0,
  backgroundOverlay: "#000000",
  backgroundOverlayOpacity: 0,
  cardBackground: "rgba(15, 15, 26, 0.8)",
  cardOpacity: 0.85,
  cardBorderRadius: 16,
  cardBorder: "1px solid rgba(255,255,255,0.08)",
  cardShadow: "0 4px 32px rgba(0,0,0,0.4)",
  cardGlow: "none",
  fontFamily: "Inter",
  fontSize: 16,
  fontWeight: 400,
  letterSpacing: 0,
  effects: [] as string[],
  cursorEffect: null,
  entranceAnimation: null,
};
