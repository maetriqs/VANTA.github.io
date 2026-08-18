export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type MakeNullableOptional<T> = Omit<T, { [K in keyof T]: null extends T[K] ? K : never }[keyof T]> & {
  [K in keyof T as null extends T[K] ? K : never]?: T[K];
};

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          user_id: string;
          username: string;
          display_name: string | null;
          bio: string | null;
          avatar_url: string | null;
          banner_url: string | null;
          is_public: boolean;
          is_discoverable: boolean;
          is_verified: boolean;
          discord_id: string | null;
          discord_username: string | null;
          location: string | null;
          pronouns: string | null;
          website: string | null;
          status: string | null;
          status_emoji: string | null;
          status_expires_at: string | null;
          theme_config: Json;
          layout_config: Json;
          custom_css: string | null;
          is_premium: boolean;
          allow_guestbook: boolean;
          guestbook_requires_approval: boolean;
          allow_anonymous_guestbook: boolean;
          visitor_experience: Json;
          categories: string[];
          total_views: number;
          profile_remixable: boolean;
          remix_count: number;
          active_scene_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["profiles"]["Row"],
          "id" | "created_at" | "updated_at" | "total_views" | "remix_count"
        >> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
          total_views?: number;
          remix_count?: number;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      scenes: {
        Row: {
          id: string;
          profile_id: string;
          name: string;
          description: string | null;
          is_active: boolean;
          is_default: boolean;
          theme_config: Json;
          layout_config: Json;
          background_config: Json;
          music_config: Json;
          auto_activate_rules: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["scenes"]["Row"],
          "id" | "created_at" | "updated_at"
        >> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Database["public"]["Tables"]["scenes"]["Insert"]>;
        Relationships: [];
      };
      profile_blocks: {
        Row: {
          id: string;
          profile_id: string;
          scene_id: string | null;
          type: BlockType;
          title: string | null;
          config: Json;
          position_x: number;
          position_y: number;
          width: number;
          height: number;
          is_visible: boolean;
          is_premium_required: boolean;
          order_index: number;
          created_at: string;
          updated_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["profile_blocks"]["Row"],
          "id" | "created_at" | "updated_at"
        >> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Database["public"]["Tables"]["profile_blocks"]["Insert"]>;
        Relationships: [];
      };
      social_links: {
        Row: {
          id: string;
          profile_id: string;
          platform: string;
          label: string | null;
          url: string;
          icon: string | null;
          color: string | null;
          is_visible: boolean;
          order_index: number;
          click_count: number;
          created_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["social_links"]["Row"],
          "id" | "created_at" | "click_count"
        >> & { id?: string; created_at?: string; click_count?: number };
        Update: Partial<Database["public"]["Tables"]["social_links"]["Insert"]>;
        Relationships: [];
      };
      music_tracks: {
        Row: {
          id: string;
          profile_id: string;
          title: string;
          artist: string | null;
          album: string | null;
          artwork_url: string | null;
          audio_url: string;
          duration: number | null;
          play_count: number;
          order_index: number;
          created_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["music_tracks"]["Row"],
          "id" | "created_at" | "play_count"
        >> & { id?: string; created_at?: string; play_count?: number };
        Update: Partial<Database["public"]["Tables"]["music_tracks"]["Insert"]>;
        Relationships: [];
      };
      playlists: {
        Row: {
          id: string;
          profile_id: string;
          name: string;
          description: string | null;
          is_default: boolean;
          created_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["playlists"]["Row"],
          "id" | "created_at"
        >> & { id?: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["playlists"]["Insert"]>;
        Relationships: [];
      };
      playlist_tracks: {
        Row: {
          id: string;
          playlist_id: string;
          track_id: string;
          order_index: number;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["playlist_tracks"]["Row"],
          "id"
        >> & { id?: string };
        Update: Partial<Database["public"]["Tables"]["playlist_tracks"]["Insert"]>;
        Relationships: [];
      };
      guestbook_entries: {
        Row: {
          id: string;
          profile_id: string;
          author_id: string | null;
          author_name: string | null;
          author_avatar: string | null;
          message: string;
          is_approved: boolean;
          is_anonymous: boolean;
          is_pinned: boolean;
          created_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["guestbook_entries"]["Row"],
          "id" | "created_at"
        >> & { id?: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["guestbook_entries"]["Insert"]>;
        Relationships: [];
      };
      timeline_entries: {
        Row: {
          id: string;
          profile_id: string;
          title: string;
          description: string | null;
          image_url: string | null;
          link_url: string | null;
          entry_date: string;
          category: string | null;
          is_visible: boolean;
          order_index: number;
          created_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["timeline_entries"]["Row"],
          "id" | "created_at"
        >> & { id?: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["timeline_entries"]["Insert"]>;
        Relationships: [];
      };
      badges: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          icon: string;
          color: string;
          rarity: "common" | "rare" | "epic" | "legendary";
          is_premium: boolean;
          created_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["badges"]["Row"],
          "id" | "created_at"
        >> & { id?: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["badges"]["Insert"]>;
        Relationships: [];
      };
      user_badges: {
        Row: {
          id: string;
          user_id: string;
          badge_id: string;
          awarded_at: string;
          awarded_by: string | null;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["user_badges"]["Row"],
          "id" | "awarded_at"
        >> & { id?: string; awarded_at?: string };
        Update: Partial<Database["public"]["Tables"]["user_badges"]["Insert"]>;
        Relationships: [];
      };
      profile_views: {
        Row: {
          id: string;
          profile_id: string;
          viewer_fingerprint: string | null;
          referrer: string | null;
          country: string | null;
          scene_id: string | null;
          viewed_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["profile_views"]["Row"],
          "id" | "viewed_at"
        >> & { id?: string; viewed_at?: string };
        Update: Partial<Database["public"]["Tables"]["profile_views"]["Insert"]>;
        Relationships: [];
      };
      analytics_events: {
        Row: {
          id: string;
          profile_id: string;
          event_type: string;
          event_data: Json;
          created_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["analytics_events"]["Row"],
          "id" | "created_at"
        >> & { id?: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["analytics_events"]["Insert"]>;
        Relationships: [];
      };
      memories: {
        Row: {
          id: string;
          profile_id: string;
          title: string;
          description: string | null;
          image_url: string | null;
          memory_date: string;
          is_private: boolean;
          created_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["memories"]["Row"],
          "id" | "created_at"
        >> & { id?: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["memories"]["Insert"]>;
        Relationships: [];
      };
      profile_versions: {
        Row: {
          id: string;
          profile_id: string;
          version_name: string | null;
          theme_snapshot: Json;
          layout_snapshot: Json;
          blocks_snapshot: Json;
          created_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["profile_versions"]["Row"],
          "id" | "created_at"
        >> & { id?: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["profile_versions"]["Insert"]>;
        Relationships: [];
      };
      moments: {
        Row: {
          id: string;
          profile_id: string;
          slug: string;
          title: string;
          description: string | null;
          theme_config: Json;
          expires_at: string | null;
          is_active: boolean;
          view_count: number;
          created_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["moments"]["Row"],
          "id" | "created_at" | "view_count"
        >> & { id?: string; created_at?: string; view_count?: number };
        Update: Partial<Database["public"]["Tables"]["moments"]["Insert"]>;
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan: "free" | "premium" | "pro";
          status: "active" | "cancelled" | "past_due" | "trialing";
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          current_period_end: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["subscriptions"]["Row"],
          "id" | "created_at" | "updated_at"
        >> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Database["public"]["Tables"]["subscriptions"]["Insert"]>;
        Relationships: [];
      };
      moderation_actions: {
        Row: {
          id: string;
          target_profile_id: string | null;
          target_user_id: string | null;
          moderator_id: string;
          action: string;
          reason: string | null;
          expires_at: string | null;
          created_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["moderation_actions"]["Row"],
          "id" | "created_at"
        >> & { id?: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["moderation_actions"]["Insert"]>;
        Relationships: [];
      };
      reports: {
        Row: {
          id: string;
          reporter_id: string | null;
          target_profile_id: string | null;
          target_content_id: string | null;
          target_content_type: string | null;
          reason: string;
          description: string | null;
          status: "pending" | "resolved" | "dismissed";
          created_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["reports"]["Row"],
          "id" | "created_at"
        >> & { id?: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["reports"]["Insert"]>;
        Relationships: [];
      };
      collaborators: {
        Row: {
          id: string;
          profile_id: string;
          user_id: string;
          role: "editor" | "designer" | "moderator";
          invited_by: string;
          accepted_at: string | null;
          created_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["collaborators"]["Row"],
          "id" | "created_at"
        >> & { id?: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["collaborators"]["Insert"]>;
        Relationships: [];
      };
      unlock_secrets: {
        Row: {
          id: string;
          profile_id: string;
          secret_code: string | null;
          trigger_type: string;
          unlock_count: number;
          reward_config: Json;
          is_active: boolean;
          created_at: string;
        };
        Insert: MakeNullableOptional<Omit<
          Database["public"]["Tables"]["unlock_secrets"]["Row"],
          "id" | "created_at" | "unlock_count"
        >> & { id?: string; created_at?: string; unlock_count?: number };
        Update: Partial<Database["public"]["Tables"]["unlock_secrets"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}

export type BlockType =
  | "profile_card"
  | "text"
  | "image"
  | "music_player"
  | "social_links"
  | "discord"
  | "timeline"
  | "guestbook"
  | "poll"
  | "status"
  | "visitor_counter"
  | "mini_game"
  | "badges"
  | "currently_playing"
  | "currently_listening"
  | "embed"
  | "gallery"
  | "divider";

export type ThemeConfig = {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  textColor: string;
  backgroundColor: string;
  backgroundType: "solid" | "gradient" | "image" | "video" | "animated";
  backgroundValue: string;
  backgroundBlur: number;
  backgroundOverlay: string;
  backgroundOverlayOpacity: number;
  cardBackground: string;
  cardOpacity: number;
  cardBorderRadius: number;
  cardBorder: string;
  cardShadow: string;
  cardGlow: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  letterSpacing: number;
  effects: ThemeEffect[];
  cursorEffect: string | null;
  entranceAnimation: string | null;
};

export type ThemeEffect =
  | "particles"
  | "snow"
  | "rain"
  | "stars"
  | "glow"
  | "glitch"
  | "animated-gradient"
  | "none";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Scene = Database["public"]["Tables"]["scenes"]["Row"];
export type ProfileBlock = Database["public"]["Tables"]["profile_blocks"]["Row"];
export type SocialLink = Database["public"]["Tables"]["social_links"]["Row"];
export type MusicTrack = Database["public"]["Tables"]["music_tracks"]["Row"];
export type GuestbookEntry = Database["public"]["Tables"]["guestbook_entries"]["Row"];
export type TimelineEntry = Database["public"]["Tables"]["timeline_entries"]["Row"];
export type Badge = Database["public"]["Tables"]["badges"]["Row"];
export type UserBadge = Database["public"]["Tables"]["user_badges"]["Row"];
export type Subscription = Database["public"]["Tables"]["subscriptions"]["Row"];
