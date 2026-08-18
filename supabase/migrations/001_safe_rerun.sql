-- VANTA - Safe re-run script
-- Use this if 001_initial_schema.sql errored partway through.
-- This script skips table/constraint creation and only applies
-- functions, triggers, RLS policies, and seed data.

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_scenes_updated_at ON scenes;
CREATE TRIGGER update_scenes_updated_at BEFORE UPDATE ON scenes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_profile_blocks_updated_at ON profile_blocks;
CREATE TRIGGER update_profile_blocks_updated_at BEFORE UPDATE ON profile_blocks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_subscriptions_updated_at ON subscriptions;
CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION increment_profile_view_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE profiles SET total_views = total_views + 1 WHERE id = NEW.profile_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_profile_view_insert ON profile_views;
CREATE TRIGGER on_profile_view_insert AFTER INSERT ON profile_views
  FOR EACH ROW EXECUTE FUNCTION increment_profile_view_count();

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO subscriptions (user_id, plan, status)
  VALUES (NEW.id, 'free', 'active')
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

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

-- Drop existing policies before recreating (idempotent)
DO $$ DECLARE r RECORD; BEGIN
  FOR r IN SELECT policyname, tablename FROM pg_policies WHERE schemaname = 'public' LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', r.policyname, r.tablename);
  END LOOP;
END $$;

-- PROFILES
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT USING (is_public = true);
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own profile"
  ON profiles FOR DELETE USING (auth.uid() = user_id);

-- SCENES
CREATE POLICY "Scenes viewable if profile is public"
  ON scenes FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = scenes.profile_id AND profiles.is_public = true) OR
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = scenes.profile_id AND profiles.user_id = auth.uid())
  );
CREATE POLICY "Users can manage their own scenes"
  ON scenes FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = scenes.profile_id AND profiles.user_id = auth.uid())
  );

-- PROFILE BLOCKS
CREATE POLICY "Blocks viewable if profile is public"
  ON profile_blocks FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = profile_blocks.profile_id AND profiles.is_public = true) OR
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = profile_blocks.profile_id AND profiles.user_id = auth.uid())
  );
CREATE POLICY "Users can manage their own blocks"
  ON profile_blocks FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = profile_blocks.profile_id AND profiles.user_id = auth.uid())
  );

-- SOCIAL LINKS
CREATE POLICY "Social links viewable if profile is public"
  ON social_links FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = social_links.profile_id AND profiles.is_public = true) OR
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = social_links.profile_id AND profiles.user_id = auth.uid())
  );
CREATE POLICY "Users can manage their own social links"
  ON social_links FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = social_links.profile_id AND profiles.user_id = auth.uid())
  );

-- MUSIC TRACKS
CREATE POLICY "Tracks viewable if profile is public"
  ON music_tracks FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = music_tracks.profile_id AND profiles.is_public = true) OR
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = music_tracks.profile_id AND profiles.user_id = auth.uid())
  );
CREATE POLICY "Users can manage their own music"
  ON music_tracks FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = music_tracks.profile_id AND profiles.user_id = auth.uid())
  );

-- PLAYLISTS
CREATE POLICY "Playlists viewable if profile is public"
  ON playlists FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = playlists.profile_id AND profiles.is_public = true) OR
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = playlists.profile_id AND profiles.user_id = auth.uid())
  );
CREATE POLICY "Users can manage their own playlists"
  ON playlists FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = playlists.profile_id AND profiles.user_id = auth.uid())
  );

-- GUESTBOOK
CREATE POLICY "Approved guestbook entries viewable if profile is public"
  ON guestbook_entries FOR SELECT USING (
    (is_approved = true AND EXISTS (SELECT 1 FROM profiles WHERE profiles.id = guestbook_entries.profile_id AND profiles.is_public = true)) OR
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = guestbook_entries.profile_id AND profiles.user_id = auth.uid())
  );
CREATE POLICY "Authenticated users can submit guestbook entries"
  ON guestbook_entries FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL AND
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = guestbook_entries.profile_id AND profiles.is_public = true AND profiles.allow_guestbook = true)
  );
CREATE POLICY "Profile owners can manage guestbook"
  ON guestbook_entries FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = guestbook_entries.profile_id AND profiles.user_id = auth.uid())
  );

-- TIMELINE
CREATE POLICY "Timeline viewable if profile is public"
  ON timeline_entries FOR SELECT USING (
    is_visible = true AND EXISTS (SELECT 1 FROM profiles WHERE profiles.id = timeline_entries.profile_id AND profiles.is_public = true) OR
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = timeline_entries.profile_id AND profiles.user_id = auth.uid())
  );
CREATE POLICY "Users can manage their own timeline"
  ON timeline_entries FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = timeline_entries.profile_id AND profiles.user_id = auth.uid())
  );

-- BADGES
CREATE POLICY "Badges are publicly readable" ON badges FOR SELECT USING (true);
CREATE POLICY "Only admins can manage badges" ON badges FOR ALL USING (
  EXISTS (SELECT 1 FROM auth.users WHERE auth.users.id = auth.uid() AND auth.users.raw_app_meta_data->>'role' = 'admin')
);
CREATE POLICY "User badges are publicly readable" ON user_badges FOR SELECT USING (true);

-- PROFILE VIEWS
CREATE POLICY "Anyone can insert a profile view"
  ON profile_views FOR INSERT WITH CHECK (true);
CREATE POLICY "Profile owners can read their own views"
  ON profile_views FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = profile_views.profile_id AND profiles.user_id = auth.uid())
  );

-- ANALYTICS
CREATE POLICY "Anyone can insert analytics events"
  ON analytics_events FOR INSERT WITH CHECK (true);
CREATE POLICY "Profile owners can read their own analytics"
  ON analytics_events FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = analytics_events.profile_id AND profiles.user_id = auth.uid())
  );

-- MEMORIES
CREATE POLICY "Public memories viewable if profile is public"
  ON memories FOR SELECT USING (
    (is_private = false AND EXISTS (SELECT 1 FROM profiles WHERE profiles.id = memories.profile_id AND profiles.is_public = true)) OR
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = memories.profile_id AND profiles.user_id = auth.uid())
  );
CREATE POLICY "Users can manage their own memories"
  ON memories FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = memories.profile_id AND profiles.user_id = auth.uid())
  );

-- PROFILE VERSIONS
CREATE POLICY "Users can manage their own versions"
  ON profile_versions FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = profile_versions.profile_id AND profiles.user_id = auth.uid())
  );

-- MOMENTS
CREATE POLICY "Active moments viewable if profile is public"
  ON moments FOR SELECT USING (
    (is_active = true AND (expires_at IS NULL OR expires_at > NOW()) AND EXISTS (SELECT 1 FROM profiles WHERE profiles.id = moments.profile_id AND profiles.is_public = true)) OR
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = moments.profile_id AND profiles.user_id = auth.uid())
  );
CREATE POLICY "Users can manage their own moments"
  ON moments FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = moments.profile_id AND profiles.user_id = auth.uid())
  );

-- SUBSCRIPTIONS
CREATE POLICY "Users can read their own subscription"
  ON subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "System can manage subscriptions"
  ON subscriptions FOR ALL USING (auth.uid() = user_id);

-- COLLABORATORS
CREATE POLICY "Collaborators are viewable by profile members"
  ON collaborators FOR SELECT USING (
    auth.uid() = user_id OR
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = collaborators.profile_id AND profiles.user_id = auth.uid())
  );
CREATE POLICY "Profile owners can manage collaborators"
  ON collaborators FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = collaborators.profile_id AND profiles.user_id = auth.uid())
  );

-- UNLOCK SECRETS
CREATE POLICY "Users can manage their own unlock secrets"
  ON unlock_secrets FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = unlock_secrets.profile_id AND profiles.user_id = auth.uid())
  );

-- REPORTS
CREATE POLICY "Authenticated users can submit reports"
  ON reports FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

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
