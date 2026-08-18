-- VANTA Platform - Initial Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PROFILES
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT,
  bio TEXT CHECK (char_length(bio) <= 500),
  avatar_url TEXT,
  banner_url TEXT,
  is_public BOOLEAN DEFAULT true NOT NULL,
  is_discoverable BOOLEAN DEFAULT true NOT NULL,
  is_verified BOOLEAN DEFAULT false NOT NULL,
  discord_id TEXT,
  discord_username TEXT,
  location TEXT CHECK (char_length(location) <= 100),
  pronouns TEXT CHECK (char_length(pronouns) <= 50),
  website TEXT,
  status TEXT CHECK (char_length(status) <= 100),
  status_emoji TEXT CHECK (char_length(status_emoji) <= 10),
  status_expires_at TIMESTAMPTZ,
  theme_config JSONB DEFAULT '{}'::jsonb NOT NULL,
  layout_config JSONB DEFAULT '{}'::jsonb NOT NULL,
  custom_css TEXT CHECK (char_length(custom_css) <= 10000),
  is_premium BOOLEAN DEFAULT false NOT NULL,
  allow_guestbook BOOLEAN DEFAULT true NOT NULL,
  guestbook_requires_approval BOOLEAN DEFAULT true NOT NULL,
  allow_anonymous_guestbook BOOLEAN DEFAULT false NOT NULL,
  visitor_experience JSONB DEFAULT '{}'::jsonb NOT NULL,
  categories TEXT[] DEFAULT '{}' NOT NULL,
  total_views INTEGER DEFAULT 0 NOT NULL,
  profile_remixable BOOLEAN DEFAULT false NOT NULL,
  remix_count INTEGER DEFAULT 0 NOT NULL,
  active_scene_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Username constraint: lowercase letters, numbers, underscores, hyphens, 3-32 chars
ALTER TABLE profiles ADD CONSTRAINT username_format CHECK (username ~ '^[a-z0-9_-]{3,32}$');

-- Indexes
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_username ON profiles(username);
CREATE INDEX idx_profiles_is_discoverable ON profiles(is_discoverable) WHERE is_discoverable = true;
CREATE INDEX idx_profiles_categories ON profiles USING gin(categories);

-- ============================================================
-- SCENES
-- ============================================================
CREATE TABLE IF NOT EXISTS scenes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL CHECK (char_length(name) <= 100),
  description TEXT CHECK (char_length(description) <= 500),
  is_active BOOLEAN DEFAULT false NOT NULL,
  is_default BOOLEAN DEFAULT false NOT NULL,
  theme_config JSONB DEFAULT '{}'::jsonb NOT NULL,
  layout_config JSONB DEFAULT '{}'::jsonb NOT NULL,
  background_config JSONB DEFAULT '{}'::jsonb NOT NULL,
  music_config JSONB DEFAULT '{}'::jsonb NOT NULL,
  auto_activate_rules JSONB DEFAULT '[]'::jsonb NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_scenes_profile_id ON scenes(profile_id);

-- ============================================================
-- PROFILE BLOCKS
-- ============================================================
CREATE TABLE IF NOT EXISTS profile_blocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  scene_id UUID REFERENCES scenes(id) ON DELETE SET NULL,
  type TEXT NOT NULL,
  title TEXT CHECK (char_length(title) <= 100),
  config JSONB DEFAULT '{}'::jsonb NOT NULL,
  position_x INTEGER DEFAULT 0 NOT NULL,
  position_y INTEGER DEFAULT 0 NOT NULL,
  width INTEGER DEFAULT 1 NOT NULL,
  height INTEGER DEFAULT 1 NOT NULL,
  is_visible BOOLEAN DEFAULT true NOT NULL,
  is_premium_required BOOLEAN DEFAULT false NOT NULL,
  order_index INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_profile_blocks_profile_id ON profile_blocks(profile_id);
CREATE INDEX idx_profile_blocks_scene_id ON profile_blocks(scene_id);

-- ============================================================
-- SOCIAL LINKS
-- ============================================================
CREATE TABLE IF NOT EXISTS social_links (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  platform TEXT NOT NULL,
  label TEXT CHECK (char_length(label) <= 100),
  url TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  is_visible BOOLEAN DEFAULT true NOT NULL,
  order_index INTEGER DEFAULT 0 NOT NULL,
  click_count INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_social_links_profile_id ON social_links(profile_id);

-- ============================================================
-- MUSIC TRACKS
-- ============================================================
CREATE TABLE IF NOT EXISTS music_tracks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL CHECK (char_length(title) <= 200),
  artist TEXT CHECK (char_length(artist) <= 200),
  album TEXT CHECK (char_length(album) <= 200),
  artwork_url TEXT,
  audio_url TEXT NOT NULL,
  duration INTEGER,
  play_count INTEGER DEFAULT 0 NOT NULL,
  order_index INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_music_tracks_profile_id ON music_tracks(profile_id);

-- ============================================================
-- PLAYLISTS
-- ============================================================
CREATE TABLE IF NOT EXISTS playlists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL CHECK (char_length(name) <= 100),
  description TEXT CHECK (char_length(description) <= 500),
  is_default BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_playlists_profile_id ON playlists(profile_id);

CREATE TABLE IF NOT EXISTS playlist_tracks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  playlist_id UUID REFERENCES playlists(id) ON DELETE CASCADE NOT NULL,
  track_id UUID REFERENCES music_tracks(id) ON DELETE CASCADE NOT NULL,
  order_index INTEGER DEFAULT 0 NOT NULL,
  UNIQUE(playlist_id, track_id)
);

CREATE INDEX idx_playlist_tracks_playlist_id ON playlist_tracks(playlist_id);

-- ============================================================
-- GUESTBOOK ENTRIES
-- ============================================================
CREATE TABLE IF NOT EXISTS guestbook_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  author_name TEXT CHECK (char_length(author_name) <= 100),
  author_avatar TEXT,
  message TEXT NOT NULL CHECK (char_length(message) <= 1000),
  is_approved BOOLEAN DEFAULT false NOT NULL,
  is_anonymous BOOLEAN DEFAULT false NOT NULL,
  is_pinned BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_guestbook_entries_profile_id ON guestbook_entries(profile_id);
CREATE INDEX idx_guestbook_entries_approved ON guestbook_entries(profile_id, is_approved);

-- ============================================================
-- TIMELINE ENTRIES
-- ============================================================
CREATE TABLE IF NOT EXISTS timeline_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL CHECK (char_length(title) <= 200),
  description TEXT CHECK (char_length(description) <= 1000),
  image_url TEXT,
  link_url TEXT,
  entry_date DATE NOT NULL,
  category TEXT CHECK (char_length(category) <= 50),
  is_visible BOOLEAN DEFAULT true NOT NULL,
  order_index INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_timeline_entries_profile_id ON timeline_entries(profile_id);

-- ============================================================
-- BADGES
-- ============================================================
CREATE TABLE IF NOT EXISTS badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#7c3aed',
  rarity TEXT NOT NULL DEFAULT 'common' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
  is_premium BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS user_badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  badge_id UUID REFERENCES badges(id) ON DELETE CASCADE NOT NULL,
  awarded_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  awarded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  UNIQUE(user_id, badge_id)
);

CREATE INDEX idx_user_badges_user_id ON user_badges(user_id);

-- ============================================================
-- PROFILE VIEWS & ANALYTICS
-- ============================================================
CREATE TABLE IF NOT EXISTS profile_views (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  viewer_fingerprint TEXT,
  referrer TEXT,
  country TEXT,
  scene_id UUID REFERENCES scenes(id) ON DELETE SET NULL,
  viewed_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_profile_views_profile_id ON profile_views(profile_id);
CREATE INDEX idx_profile_views_viewed_at ON profile_views(profile_id, viewed_at DESC);

CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  event_type TEXT NOT NULL,
  event_data JSONB DEFAULT '{}'::jsonb NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_analytics_events_profile_id ON analytics_events(profile_id);
CREATE INDEX idx_analytics_events_type ON analytics_events(profile_id, event_type);

-- ============================================================
-- MEMORIES
-- ============================================================
CREATE TABLE IF NOT EXISTS memories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL CHECK (char_length(title) <= 200),
  description TEXT CHECK (char_length(description) <= 1000),
  image_url TEXT,
  memory_date DATE NOT NULL,
  is_private BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_memories_profile_id ON memories(profile_id);

-- ============================================================
-- PROFILE VERSIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS profile_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  version_name TEXT CHECK (char_length(version_name) <= 100),
  theme_snapshot JSONB NOT NULL,
  layout_snapshot JSONB NOT NULL,
  blocks_snapshot JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_profile_versions_profile_id ON profile_versions(profile_id);

-- ============================================================
-- MOMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS moments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  slug TEXT NOT NULL,
  title TEXT NOT NULL CHECK (char_length(title) <= 200),
  description TEXT CHECK (char_length(description) <= 1000),
  theme_config JSONB DEFAULT '{}'::jsonb NOT NULL,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true NOT NULL,
  view_count INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(profile_id, slug)
);

CREATE INDEX idx_moments_profile_id ON moments(profile_id);

-- ============================================================
-- SUBSCRIPTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'premium', 'pro')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'past_due', 'trialing')),
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);

-- ============================================================
-- MODERATION
-- ============================================================
CREATE TABLE IF NOT EXISTS moderation_actions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  target_profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  target_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  moderator_id UUID REFERENCES auth.users(id) NOT NULL,
  action TEXT NOT NULL,
  reason TEXT,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  target_profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  target_content_id UUID,
  target_content_type TEXT,
  reason TEXT NOT NULL,
  description TEXT CHECK (char_length(description) <= 500),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'resolved', 'dismissed')),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_reports_status ON reports(status);

-- ============================================================
-- COLLABORATORS
-- ============================================================
CREATE TABLE IF NOT EXISTS collaborators (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('editor', 'designer', 'moderator')),
  invited_by UUID REFERENCES auth.users(id) NOT NULL,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(profile_id, user_id)
);

CREATE INDEX idx_collaborators_profile_id ON collaborators(profile_id);
CREATE INDEX idx_collaborators_user_id ON collaborators(user_id);

-- ============================================================
-- UNLOCK SECRETS
-- ============================================================
CREATE TABLE IF NOT EXISTS unlock_secrets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  secret_code TEXT CHECK (char_length(secret_code) <= 100),
  trigger_type TEXT NOT NULL DEFAULT 'code',
  unlock_count INTEGER DEFAULT 0 NOT NULL,
  reward_config JSONB DEFAULT '{}'::jsonb NOT NULL,
  is_active BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_unlock_secrets_profile_id ON unlock_secrets(profile_id);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_scenes_updated_at BEFORE UPDATE ON scenes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profile_blocks_updated_at BEFORE UPDATE ON profile_blocks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Increment profile view count on insert
CREATE OR REPLACE FUNCTION increment_profile_view_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE profiles SET total_views = total_views + 1 WHERE id = NEW.profile_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_profile_view_insert AFTER INSERT ON profile_views
  FOR EACH ROW EXECUTE FUNCTION increment_profile_view_count();

-- Auto-create profile and subscription on auth.users insert
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO subscriptions (user_id, plan, status)
  VALUES (NEW.id, 'free', 'active')
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenes ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE music_tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlist_tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE guestbook_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE timeline_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE moments ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE collaborators ENABLE ROW LEVEL SECURITY;
ALTER TABLE unlock_secrets ENABLE ROW LEVEL SECURITY;

-- PROFILES policies
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (is_public = true);

CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own profile"
  ON profiles FOR DELETE
  USING (auth.uid() = user_id);

-- SCENES policies
CREATE POLICY "Scenes viewable if profile is public"
  ON scenes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = scenes.profile_id AND profiles.is_public = true
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = scenes.profile_id AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage their own scenes"
  ON scenes FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = scenes.profile_id AND profiles.user_id = auth.uid()
    )
  );

-- PROFILE BLOCKS policies
CREATE POLICY "Blocks viewable if profile is public"
  ON profile_blocks FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = profile_blocks.profile_id AND profiles.is_public = true
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = profile_blocks.profile_id AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage their own blocks"
  ON profile_blocks FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = profile_blocks.profile_id AND profiles.user_id = auth.uid()
    )
  );

-- SOCIAL LINKS policies
CREATE POLICY "Social links viewable if profile is public"
  ON social_links FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = social_links.profile_id AND profiles.is_public = true
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = social_links.profile_id AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage their own social links"
  ON social_links FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = social_links.profile_id AND profiles.user_id = auth.uid()
    )
  );

-- MUSIC TRACKS policies
CREATE POLICY "Tracks viewable if profile is public"
  ON music_tracks FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = music_tracks.profile_id AND profiles.is_public = true
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = music_tracks.profile_id AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage their own music"
  ON music_tracks FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = music_tracks.profile_id AND profiles.user_id = auth.uid()
    )
  );

-- PLAYLISTS policies
CREATE POLICY "Playlists viewable if profile is public"
  ON playlists FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = playlists.profile_id AND profiles.is_public = true
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = playlists.profile_id AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage their own playlists"
  ON playlists FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = playlists.profile_id AND profiles.user_id = auth.uid()
    )
  );

-- GUESTBOOK policies
CREATE POLICY "Approved guestbook entries viewable if profile is public"
  ON guestbook_entries FOR SELECT
  USING (
    (
      is_approved = true AND
      EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = guestbook_entries.profile_id AND profiles.is_public = true
      )
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = guestbook_entries.profile_id AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated users can submit guestbook entries"
  ON guestbook_entries FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = guestbook_entries.profile_id
        AND profiles.is_public = true
        AND profiles.allow_guestbook = true
    )
  );

CREATE POLICY "Profile owners can manage guestbook"
  ON guestbook_entries FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = guestbook_entries.profile_id AND profiles.user_id = auth.uid()
    )
  );

-- TIMELINE ENTRIES policies
CREATE POLICY "Timeline viewable if profile is public"
  ON timeline_entries FOR SELECT
  USING (
    is_visible = true AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = timeline_entries.profile_id AND profiles.is_public = true
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = timeline_entries.profile_id AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage their own timeline"
  ON timeline_entries FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = timeline_entries.profile_id AND profiles.user_id = auth.uid()
    )
  );

-- BADGES policies
CREATE POLICY "Badges are publicly readable"
  ON badges FOR SELECT USING (true);

CREATE POLICY "Only admins can manage badges"
  ON badges FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
        AND auth.users.raw_app_meta_data->>'role' = 'admin'
    )
  );

-- USER BADGES policies
CREATE POLICY "User badges are publicly readable"
  ON user_badges FOR SELECT USING (true);

-- PROFILE VIEWS policies
CREATE POLICY "Anyone can insert a profile view"
  ON profile_views FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Profile owners can read their own views"
  ON profile_views FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = profile_views.profile_id AND profiles.user_id = auth.uid()
    )
  );

-- ANALYTICS EVENTS policies
CREATE POLICY "Anyone can insert analytics events"
  ON analytics_events FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Profile owners can read their own analytics"
  ON analytics_events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = analytics_events.profile_id AND profiles.user_id = auth.uid()
    )
  );

-- MEMORIES policies
CREATE POLICY "Public memories viewable if profile is public"
  ON memories FOR SELECT
  USING (
    (
      is_private = false AND
      EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = memories.profile_id AND profiles.is_public = true
      )
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = memories.profile_id AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage their own memories"
  ON memories FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = memories.profile_id AND profiles.user_id = auth.uid()
    )
  );

-- PROFILE VERSIONS policies
CREATE POLICY "Users can manage their own versions"
  ON profile_versions FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = profile_versions.profile_id AND profiles.user_id = auth.uid()
    )
  );

-- MOMENTS policies
CREATE POLICY "Active moments viewable if profile is public"
  ON moments FOR SELECT
  USING (
    (
      is_active = true AND
      (expires_at IS NULL OR expires_at > NOW()) AND
      EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = moments.profile_id AND profiles.is_public = true
      )
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = moments.profile_id AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage their own moments"
  ON moments FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = moments.profile_id AND profiles.user_id = auth.uid()
    )
  );

-- SUBSCRIPTIONS policies
CREATE POLICY "Users can read their own subscription"
  ON subscriptions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can manage subscriptions"
  ON subscriptions FOR ALL
  USING (auth.uid() = user_id);

-- COLLABORATORS policies
CREATE POLICY "Collaborators are viewable by profile members"
  ON collaborators FOR SELECT
  USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = collaborators.profile_id AND profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Profile owners can manage collaborators"
  ON collaborators FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = collaborators.profile_id AND profiles.user_id = auth.uid()
    )
  );

-- UNLOCK SECRETS policies
CREATE POLICY "Users can manage their own unlock secrets"
  ON unlock_secrets FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = unlock_secrets.profile_id AND profiles.user_id = auth.uid()
    )
  );

-- REPORTS policies
CREATE POLICY "Authenticated users can submit reports"
  ON reports FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================================
-- SEED DEFAULT BADGES
-- ============================================================
INSERT INTO badges (name, description, icon, color, rarity) VALUES
  ('Early Adopter', 'One of the first VANTA users', '🌟', '#f59e0b', 'legendary'),
  ('Verified', 'Identity verified', '✓', '#3b82f6', 'rare'),
  ('Premium', 'VANTA Premium member', '💎', '#8b5cf6', 'epic'),
  ('Creator', 'Creates amazing content', '🎨', '#ec4899', 'rare'),
  ('Gamer', 'The games we play', '🎮', '#10b981', 'common'),
  ('Music Lover', 'Profile with music', '🎵', '#f59e0b', 'common'),
  ('Social Butterfly', 'Connected everywhere', '🦋', '#06b6d4', 'common'),
  ('Night Owl', 'Mostly online at night', '🦉', '#6366f1', 'common'),
  ('Trendsetter', 'Profile remixed 10+ times', '🔥', '#ef4444', 'epic'),
  ('Community Builder', 'Collaborative profile owner', '🤝', '#22c55e', 'rare')
ON CONFLICT DO NOTHING;

-- ============================================================
-- STORAGE BUCKETS (run separately in Supabase dashboard)
-- ============================================================
-- Note: Create these buckets in Supabase Storage dashboard:
-- 1. "avatars" - public, max 5MB, image/* only
-- 2. "backgrounds" - public, max 50MB, image/*, video/*
-- 3. "music" - public, max 50MB, audio/* only
-- 4. "timeline" - public, max 10MB, image/* only
-- 5. "themes" - public, max 5MB, image/* only
