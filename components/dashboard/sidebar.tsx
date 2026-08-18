"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth-store";
import { cn } from "@/lib/utils/cn";
import {
  Terminal,
  LayoutDashboard,
  Pencil,
  Layers,
  BarChart3,
  Settings,
  LogOut,
  ExternalLink,
  Music,
  Clock,
  Users,
  Sparkles,
  BookOpen,
  Shield,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Overview" },
  { href: "/dashboard/editor", icon: Pencil, label: "Profile Editor" },
  { href: "/dashboard/scenes", icon: Layers, label: "Scenes" },
  { href: "/dashboard/music", icon: Music, label: "Music" },
  { href: "/dashboard/timeline", icon: Clock, label: "Timeline" },
  { href: "/dashboard/guestbook", icon: BookOpen, label: "Guestbook" },
  { href: "/dashboard/analytics", icon: BarChart3, label: "Analytics" },
  { href: "/dashboard/collab", icon: Users, label: "Collaborate" },
  { href: "/dashboard/moments", icon: Sparkles, label: "Moments" },
  { href: "/dashboard/settings", icon: Settings, label: "Settings" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { profile, isPremium, user } = useAuthStore();
  const supabase = createClient();
  const isAdmin = user?.app_metadata?.role === "admin";

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-white/8 min-h-screen bg-[#0a0a12]">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-white/8">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
            <Terminal className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-white">VANTA</span>
        </Link>
      </div>

      {/* Profile card */}
      {profile && (
        <div className="px-4 py-4 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-sm font-bold">
              {(profile.display_name || profile.username)?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {profile.display_name || profile.username}
              </p>
              <p className="text-xs text-white/40 truncate">@{profile.username}</p>
            </div>
            {isPremium() && (
              <span className="text-xs bg-violet-500/20 text-violet-300 px-1.5 py-0.5 rounded border border-violet-500/20">
                PRO
              </span>
            )}
          </div>
          <Link
            href={`/${profile.username}`}
            target="_blank"
            className="mt-3 flex items-center gap-1.5 text-xs text-white/40 hover:text-white transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            View public profile
          </Link>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all",
                active
                  ? "bg-violet-600/20 text-white border border-violet-500/20"
                  : "text-white/50 hover:text-white hover:bg-white/5"
              )}
            >
              <Icon className={cn("w-4 h-4", active && "text-violet-400")} />
              {item.label}
            </Link>
          );
        })}

        {isAdmin && (
          <Link
            href="/admin"
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all mt-4",
              pathname.startsWith("/admin")
                ? "bg-red-500/20 text-red-300 border border-red-500/20"
                : "text-red-400/70 hover:text-red-300 hover:bg-red-500/10"
            )}
          >
            <Shield className="w-4 h-4" />
            Admin
          </Link>
        )}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-white/8">
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/40 hover:text-white hover:bg-white/5 transition-all w-full"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
