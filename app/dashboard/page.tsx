"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth-store";
import { formatViews } from "@/lib/utils/profile";
import {
  Eye, Pencil, Layers, Music, BarChart3,
  ChevronRight, ExternalLink, Sparkles, Clock,
  TrendingUp, Users, Zap, Globe,
} from "lucide-react";

interface Stats {
  totalViews: number;
  viewsToday: number;
  viewsWeek: number;
  blockCount: number;
  sceneCount: number;
  trackCount: number;
  linkCount: number;
  guestbookCount: number;
}

export default function DashboardPage() {
  const { profile } = useAuthStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentViews, setRecentViews] = useState<{ date: string; count: number }[]>([]);
  const supabase = createClient();

  useEffect(() => {
    if (!profile) return;
    const fetchStats = async () => {
      const now = new Date();
      const todayStart = new Date(now);
      todayStart.setHours(0, 0, 0, 0);
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - 7);

      const [viewsTodayRes, viewsWeekRes, blocksRes, scenesRes, tracksRes, linksRes, guestRes] =
        await Promise.all([
          supabase
            .from("profile_views")
            .select("id", { count: "exact", head: true })
            .eq("profile_id", profile.id)
            .gte("viewed_at", todayStart.toISOString()),
          supabase
            .from("profile_views")
            .select("id", { count: "exact", head: true })
            .eq("profile_id", profile.id)
            .gte("viewed_at", weekStart.toISOString()),
          supabase
            .from("profile_blocks")
            .select("id", { count: "exact", head: true })
            .eq("profile_id", profile.id),
          supabase
            .from("scenes")
            .select("id", { count: "exact", head: true })
            .eq("profile_id", profile.id),
          supabase
            .from("music_tracks")
            .select("id", { count: "exact", head: true })
            .eq("profile_id", profile.id),
          supabase
            .from("social_links")
            .select("id", { count: "exact", head: true })
            .eq("profile_id", profile.id),
          supabase
            .from("guestbook_entries")
            .select("id", { count: "exact", head: true })
            .eq("profile_id", profile.id)
            .eq("is_approved", false),
        ]);

      setStats({
        totalViews: profile.total_views,
        viewsToday: viewsTodayRes.count || 0,
        viewsWeek: viewsWeekRes.count || 0,
        blockCount: blocksRes.count || 0,
        sceneCount: scenesRes.count || 0,
        trackCount: tracksRes.count || 0,
        linkCount: linksRes.count || 0,
        guestbookCount: guestRes.count || 0,
      });

      // Daily views for last 7 days
      const views: { date: string; count: number }[] = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        d.setHours(0, 0, 0, 0);
        const dEnd = new Date(d);
        dEnd.setHours(23, 59, 59, 999);
        const { count } = await supabase
          .from("profile_views")
          .select("id", { count: "exact", head: true })
          .eq("profile_id", profile.id)
          .gte("viewed_at", d.toISOString())
          .lte("viewed_at", dEnd.toISOString());
        views.push({
          date: d.toLocaleDateString("en-US", { weekday: "short" }),
          count: count || 0,
        });
      }
      setRecentViews(views);
    };

    fetchStats();
  }, [profile]);

  const maxViews = Math.max(...recentViews.map((v) => v.count), 1);

  const QUICK_ACTIONS = [
    { href: "/dashboard/editor", icon: Pencil, label: "Edit Profile", desc: "Customize your layout" },
    { href: "/dashboard/scenes", icon: Layers, label: "Manage Scenes", desc: "Switch your vibe" },
    { href: "/dashboard/music", icon: Music, label: "Add Music", desc: "Upload & organize tracks" },
    { href: "/dashboard/analytics", icon: BarChart3, label: "View Analytics", desc: "See who's visiting" },
    { href: "/dashboard/moments", icon: Sparkles, label: "Create Moment", desc: "Share a moment in time" },
    { href: "/dashboard/timeline", icon: Clock, label: "Timeline", desc: "Document your journey" },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-8 pb-24 lg:pb-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            Hey, {profile?.display_name || profile?.username} 👋
          </h1>
          <p className="text-white/50 text-sm mt-1">Here's what's happening with your profile.</p>
        </div>
        {profile && (
          <Link
            href={`/${profile.username}`}
            target="_blank"
            className="hidden md:flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors bg-white/5 hover:bg-white/8 border border-white/8 px-3 py-2 rounded-lg"
          >
            <Globe className="w-4 h-4" />
            View profile
            <ExternalLink className="w-3 h-3" />
          </Link>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Views",
            value: stats ? formatViews(stats.totalViews) : "—",
            icon: Eye,
            sub: stats ? `+${stats.viewsToday} today` : null,
            color: "violet",
          },
          {
            label: "This Week",
            value: stats ? formatViews(stats.viewsWeek) : "—",
            icon: TrendingUp,
            sub: "Last 7 days",
            color: "cyan",
          },
          {
            label: "Profile Blocks",
            value: stats?.blockCount ?? "—",
            icon: Layers,
            sub: "Active blocks",
            color: "emerald",
          },
          {
            label: "Guestbook",
            value: stats ? (stats.guestbookCount > 0 ? `${stats.guestbookCount} pending` : "All clear") : "—",
            icon: Users,
            sub: stats?.guestbookCount ? "Needs review" : "No pending entries",
            color: stats?.guestbookCount ? "amber" : "emerald",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          const colorClasses: Record<string, string> = {
            violet: "text-violet-400 bg-violet-500/10 border-violet-500/20",
            cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
            emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
            amber: "text-amber-400 bg-amber-500/10 border-amber-500/20",
          };
          return (
            <div
              key={stat.label}
              className="bg-white/3 border border-white/8 rounded-2xl p-5 space-y-3"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${colorClasses[stat.color]}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-white/40 mt-0.5">{stat.label}</p>
                {stat.sub && <p className="text-xs text-white/30">{stat.sub}</p>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Views chart */}
      <div className="bg-white/3 border border-white/8 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold">Profile Views — Last 7 Days</h2>
          <Link
            href="/dashboard/analytics"
            className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1"
          >
            Full analytics <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="flex items-end gap-2 h-32">
          {recentViews.map((day) => (
            <div key={day.date} className="flex-1 flex flex-col items-center gap-2">
              <div className="relative w-full flex items-end justify-center h-24">
                <div
                  className="w-full bg-violet-500/20 hover:bg-violet-500/30 rounded-t-md transition-all duration-300 border-t border-violet-500/40"
                  style={{ height: `${Math.max((day.count / maxViews) * 96, 4)}px` }}
                  title={`${day.count} views`}
                />
              </div>
              <span className="text-xs text-white/40">{day.date}</span>
            </div>
          ))}
          {recentViews.length === 0 && (
            <div className="flex-1 flex items-center justify-center text-white/30 text-sm">
              No view data yet — share your profile to get started!
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="group flex items-center gap-3 bg-white/3 hover:bg-white/5 border border-white/8 hover:border-white/12 rounded-2xl p-4 transition-all"
              >
                <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center group-hover:bg-violet-500/20 transition-all">
                  <Icon className="w-4 h-4 text-violet-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">{action.label}</p>
                  <p className="text-xs text-white/40">{action.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/40 shrink-0 transition-colors" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Premium upsell */}
      {profile && !profile.is_premium && (
        <div className="relative overflow-hidden rounded-2xl border border-violet-500/30 bg-violet-950/20 p-6">
          <div className="absolute right-0 top-0 w-48 h-48 bg-violet-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
          <div className="relative flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-violet-400" />
                <span className="text-sm font-semibold text-violet-300">Unlock VANTA Premium</span>
              </div>
              <p className="text-sm text-white/60">
                Get unlimited Scenes, music uploads, video backgrounds, AI themes, and more for $4/month.
              </p>
            </div>
            <Link
              href="/dashboard/settings#premium"
              className="shrink-0 bg-violet-600 hover:bg-violet-500 text-white text-sm px-4 py-2 rounded-lg font-medium transition-all"
            >
              Upgrade
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
