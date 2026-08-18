"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth-store";
import { formatViews } from "@/lib/utils/profile";
import {
  Shield, Users, Eye, BarChart3, Trash2,
  AlertTriangle, Crown, Search, Ban
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

interface AdminProfile {
  id: string;
  username: string;
  display_name: string | null;
  email: string;
  total_views: number;
  is_premium: boolean;
  is_public: boolean;
  created_at: string;
}

interface Report {
  id: string;
  reporter_id: string | null;
  target_profile_id: string | null;
  reason: string;
  description: string | null;
  status: string;
  created_at: string;
  reported_profile?: { username: string };
}

export default function AdminPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const supabase = createClient();
  const { toast } = useToast();
  const [tab, setTab] = useState<"users" | "reports" | "stats">("stats");
  const [profiles, setProfiles] = useState<AdminProfile[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [search, setSearch] = useState("");
  const [stats, setStats] = useState({ totalUsers: 0, totalViews: 0, premiumUsers: 0, reports: 0 });
  const [loading, setLoading] = useState(true);

  // Admin-only guard
  useEffect(() => {
    if (!user) return;
    const isAdmin = user.app_metadata?.role === "admin";
    if (!isAdmin) {
      router.push("/dashboard");
    }
  }, [user, router]);

  useEffect(() => {
    if (!user || user.app_metadata?.role !== "admin") return;
    loadData();
  }, [user, tab]);

  const loadData = async () => {
    setLoading(true);

    if (tab === "stats" || tab === "users") {
      const { data, count } = await supabase
        .from("profiles")
        .select("id, username, display_name, total_views, is_premium, is_public, created_at", { count: "exact" })
        .order("created_at", { ascending: false })
        .limit(50);

      if (data) {
        setProfiles(data as AdminProfile[]);
        const premium = data.filter((p) => p.is_premium).length;
        const totalViews = data.reduce((s, p) => s + (p.total_views || 0), 0);
        setStats((prev) => ({
          ...prev,
          totalUsers: count || 0,
          totalViews,
          premiumUsers: premium,
        }));
      }
    }

    if (tab === "reports") {
      const { data: rawReports } = await supabase
        .from("reports")
        .select("*")
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(50);
      if (rawReports) {
        const withProfiles = await Promise.all(
          rawReports.map(async (r) => {
            if (!r.target_profile_id) return { ...r, reported_profile: undefined };
            const { data: p } = await supabase
              .from("profiles")
              .select("username")
              .eq("id", r.target_profile_id)
              .single();
            return { ...r, reported_profile: p || undefined };
          })
        );
        setReports(withProfiles as Report[]);
        setStats((prev) => ({ ...prev, reports: withProfiles.length }));
      }
    }

    setLoading(false);
  };

  const handleBanUser = async (profileId: string, username: string) => {
    if (!confirm(`Ban @${username}? This will set their profile to private.`)) return;
    const { error } = await supabase
      .from("profiles")
      .update({ is_public: false, is_discoverable: false })
      .eq("id", profileId);
    if (!error) {
      toast(`@${username} has been banned`, "success");
      await loadData();
    }
  };

  const handleResolveReport = async (reportId: string) => {
    await supabase
      .from("reports")
      .update({ status: "resolved" })
      .eq("id", reportId);
    toast("Report resolved", "success");
    await loadData();
  };

  const filtered = profiles.filter(
    (p) =>
      p.username.toLowerCase().includes(search.toLowerCase()) ||
      (p.display_name || "").toLowerCase().includes(search.toLowerCase())
  );

  if (!user || user.app_metadata?.role !== "admin") {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0a0a12] p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/20 flex items-center justify-center">
            <Shield className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <p className="text-white/50 text-sm">VANTA platform management</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/dashboard")}
            className="ml-auto text-white/40"
          >
            ← Back to Dashboard
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Users", value: stats.totalUsers.toString(), icon: Users, color: "violet" },
            { label: "Total Views", value: formatViews(stats.totalViews), icon: Eye, color: "cyan" },
            { label: "Premium Users", value: stats.premiumUsers.toString(), icon: Crown, color: "amber" },
            { label: "Open Reports", value: stats.reports.toString(), icon: AlertTriangle, color: "red" },
          ].map((stat) => {
            const Icon = stat.icon;
            const colors: Record<string, string> = {
              violet: "text-violet-400 bg-violet-500/10 border-violet-500/20",
              cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
              amber: "text-amber-400 bg-amber-500/10 border-amber-500/20",
              red: "text-red-400 bg-red-500/10 border-red-500/20",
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

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-white/5 p-1 rounded-xl w-fit">
          {(["stats", "users", "reports"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                tab === t ? "bg-violet-600 text-white" : "text-white/50 hover:text-white"
              }`}
            >
              {t === "stats" ? "Overview" : t === "users" ? "Users" : "Reports"}
            </button>
          ))}
        </div>

        {tab === "users" && (
          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users..."
                className="h-10 w-full rounded-xl bg-white/5 border border-white/10 pl-9 pr-4 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div className="bg-white/3 border border-white/8 rounded-2xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/8">
                    <th className="text-left px-4 py-3 text-white/40 font-medium">User</th>
                    <th className="text-left px-4 py-3 text-white/40 font-medium">Views</th>
                    <th className="text-left px-4 py-3 text-white/40 font-medium">Status</th>
                    <th className="text-left px-4 py-3 text-white/40 font-medium">Joined</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-white/30">Loading...</td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-white/30">No users found</td>
                    </tr>
                  ) : (
                    filtered.map((p) => (
                      <tr key={p.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-xs font-bold">
                              {(p.display_name || p.username)[0]?.toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-white">@{p.username}</p>
                              {p.display_name && <p className="text-xs text-white/40">{p.display_name}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-white/60">{formatViews(p.total_views)}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            {p.is_premium && (
                              <span className="text-xs bg-violet-500/20 text-violet-300 px-1.5 py-0.5 rounded border border-violet-500/20">
                                PRO
                              </span>
                            )}
                            {!p.is_public && (
                              <span className="text-xs bg-red-500/20 text-red-300 px-1.5 py-0.5 rounded border border-red-500/20">
                                Private
                              </span>
                            )}
                            {p.is_public && (
                              <span className="text-xs bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">
                                Active
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-white/40 text-xs">
                          {new Date(p.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleBanUser(p.id, p.username)}
                            className="text-white/20 hover:text-red-400"
                            title="Ban user"
                          >
                            <Ban className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "reports" && (
          <div className="space-y-3">
            {loading ? (
              <div className="text-center py-12 text-white/30">Loading...</div>
            ) : reports.length === 0 ? (
              <div className="text-center py-16 space-y-2">
                <div className="text-4xl">✅</div>
                <p className="text-white/40">No open reports. The platform is clean!</p>
              </div>
            ) : (
              reports.map((report) => (
                <div key={report.id} className="p-5 rounded-2xl bg-white/3 border border-white/8">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <AlertTriangle className="w-4 h-4 text-amber-400" />
                        <span className="font-medium text-sm">
                          Report against @{report.reported_profile?.username || "unknown"}
                        </span>
                      </div>
                      <p className="text-sm text-white/60 capitalize">{report.reason.replace(/_/g, " ")}</p>
                      {report.description && (
                        <p className="text-xs text-white/40 mt-1">{report.description}</p>
                      )}
                      <p className="text-xs text-white/30 mt-2">
                        {new Date(report.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleResolveReport(report.id)}
                        className="text-emerald-400 hover:text-emerald-300 gap-1.5"
                      >
                        <BarChart3 className="w-3.5 h-3.5" />
                        Resolve
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={async () => {
                          if (report.reported_profile && report.target_profile_id) {
                            await handleBanUser(report.target_profile_id, report.reported_profile.username);
                            await handleResolveReport(report.id);
                          }
                        }}
                        className="text-red-400 hover:text-red-300 gap-1.5"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        Ban
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "stats" && !loading && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white/3 border border-white/8 rounded-2xl p-6">
              <h2 className="font-semibold mb-4">Recent Users</h2>
              <div className="space-y-3">
                {profiles.slice(0, 8).map((p) => (
                  <div key={p.id} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-xs font-bold">
                      {(p.display_name || p.username)[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">@{p.username}</p>
                      <p className="text-xs text-white/30">
                        {new Date(p.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    {p.is_premium && (
                      <Crown className="w-4 h-4 text-amber-400" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white/3 border border-white/8 rounded-2xl p-6">
              <h2 className="font-semibold mb-4">Platform Health</h2>
              <div className="space-y-4">
                {[
                  { label: "Public profiles", value: profiles.filter((p) => p.is_public).length, total: profiles.length },
                  { label: "Premium conversion", value: profiles.filter((p) => p.is_premium).length, total: profiles.length },
                ].map((item) => (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="text-white/60">{item.label}</span>
                      <span className="text-white">{item.value}/{item.total}</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full">
                      <div
                        className="h-full bg-violet-500 rounded-full"
                        style={{ width: `${item.total ? (item.value / item.total) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
