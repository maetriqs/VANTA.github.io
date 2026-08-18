"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth-store";
import { formatViews } from "@/lib/utils/profile";
import { Eye, TrendingUp, MousePointer, BarChart3, Globe, Link2 } from "lucide-react";

interface DailyView { date: string; count: number; day: string; }
interface LinkClick { platform: string; clicks: number; }

export default function AnalyticsPage() {
  const { profile } = useAuthStore();
  const [dailyViews, setDailyViews] = useState<DailyView[]>([]);
  const [topLinks, setTopLinks] = useState<LinkClick[]>([]);
  const [totalViews, setTotalViews] = useState(0);
  const [uniqueViews, setUniqueViews] = useState(0);
  const supabase = createClient();

  useEffect(() => {
    if (!profile) return;
    loadAnalytics();
  }, [profile?.id]);

  const loadAnalytics = async () => {
    if (!profile) return;
    setTotalViews(profile.total_views);

    // Daily views for last 30 days
    const views: DailyView[] = [];
    for (let i = 29; i >= 0; i--) {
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
        date: d.toISOString().split("T")[0],
        day: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        count: count || 0,
      });
    }
    setDailyViews(views);

    // Top link clicks
    const { data: links } = await supabase
      .from("social_links")
      .select("platform, click_count")
      .eq("profile_id", profile.id)
      .order("click_count", { ascending: false })
      .limit(5);
    if (links) {
      setTopLinks(links.map((l) => ({ platform: l.platform, clicks: l.click_count })));
    }
  };

  const maxViews = Math.max(...dailyViews.map((v) => v.count), 1);
  const totalPeriod = dailyViews.reduce((s, v) => s + v.count, 0);
  const avgPerDay = Math.round(totalPeriod / 30);

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto pb-24 lg:pb-8">
      <div className="flex items-center gap-3 mb-8">
        <BarChart3 className="w-6 h-6 text-violet-400" />
        <div>
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="text-white/50 text-sm">Last 30 days</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Views", value: formatViews(totalViews), icon: Eye, color: "violet" },
          { label: "Last 30 Days", value: formatViews(totalPeriod), icon: TrendingUp, color: "cyan" },
          { label: "Daily Average", value: avgPerDay.toString(), icon: BarChart3, color: "emerald" },
          { label: "Link Clicks", value: topLinks.reduce((s, l) => s + l.clicks, 0).toString(), icon: MousePointer, color: "amber" },
        ].map((stat) => {
          const Icon = stat.icon;
          const colors: Record<string, string> = {
            violet: "text-violet-400 bg-violet-500/10 border-violet-500/20",
            cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
            emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
            amber: "text-amber-400 bg-amber-500/10 border-amber-500/20",
          };
          return (
            <div key={stat.label} className="bg-white/3 border border-white/8 rounded-2xl p-5">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center border mb-3 ${colors[stat.color]}`}>
                <Icon className="w-4 h-4" />
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-white/40 mt-0.5">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Views chart */}
      <div className="bg-white/3 border border-white/8 rounded-2xl p-6 mb-6">
        <h2 className="font-semibold mb-6">Profile Views — Last 30 Days</h2>
        <div className="flex items-end gap-1 h-40">
          {dailyViews.map((day, i) => (
            <div key={day.date} className="flex-1 flex flex-col items-center gap-1 group">
              <div className="relative w-full flex items-end justify-center h-32">
                <div
                  className="w-full bg-violet-500/20 hover:bg-violet-500/40 rounded-sm transition-all duration-150 cursor-default"
                  style={{ height: `${Math.max((day.count / maxViews) * 128, 2)}px` }}
                  title={`${day.day}: ${day.count} views`}
                />
              </div>
              {(i === 0 || i === 14 || i === 29) && (
                <span className="text-[9px] text-white/30 whitespace-nowrap">{day.day}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Links */}
        <div className="bg-white/3 border border-white/8 rounded-2xl p-6">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <Link2 className="w-4 h-4 text-violet-400" />
            Top Links
          </h2>
          {topLinks.length === 0 ? (
            <p className="text-sm text-white/30">No link clicks yet</p>
          ) : (
            <div className="space-y-3">
              {topLinks.map((link) => {
                const maxClicks = Math.max(...topLinks.map((l) => l.clicks), 1);
                return (
                  <div key={link.platform} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-white capitalize">{link.platform}</span>
                      <span className="text-white/40">{link.clicks} clicks</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full">
                      <div
                        className="h-full bg-violet-500 rounded-full"
                        style={{ width: `${(link.clicks / maxClicks) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Insights */}
        <div className="bg-white/3 border border-white/8 rounded-2xl p-6">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <Globe className="w-4 h-4 text-cyan-400" />
            Insights
          </h2>
          <div className="space-y-4 text-sm">
            {totalPeriod > 0 ? (
              <>
                <p className="text-white/60">
                  Your profile received{" "}
                  <span className="text-white font-semibold">{formatViews(totalPeriod)} views</span>{" "}
                  in the last 30 days — an average of{" "}
                  <span className="text-white font-semibold">{avgPerDay}/day</span>.
                </p>
                {topLinks.length > 0 && (
                  <p className="text-white/60">
                    Your most clicked link is{" "}
                    <span className="text-white font-semibold capitalize">{topLinks[0].platform}</span>{" "}
                    with {topLinks[0].clicks} clicks.
                  </p>
                )}
                <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/20">
                  <p className="text-violet-300 text-xs">
                    💡 Upgrade to Premium to see referrer sources, visitor locations, scene performance, and more.
                  </p>
                </div>
              </>
            ) : (
              <p className="text-white/30">
                No views yet. Share your profile to start seeing analytics!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
