"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/lib/stores/auth-store";
import { cn } from "@/lib/utils/cn";
import {
  Terminal, LayoutDashboard, Pencil, Layers, BarChart3,
  Settings, Menu, X, LogOut, ExternalLink, Music, Clock,
  Users, Sparkles, BookOpen,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const NAV_ITEMS = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Overview" },
  { href: "/dashboard/editor", icon: Pencil, label: "Editor" },
  { href: "/dashboard/scenes", icon: Layers, label: "Scenes" },
  { href: "/dashboard/music", icon: Music, label: "Music" },
  { href: "/dashboard/analytics", icon: BarChart3, label: "Analytics" },
  { href: "/dashboard/settings", icon: Settings, label: "Settings" },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { profile } = useAuthStore();
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-white/8 bg-[#0a0a12]">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
            <Terminal className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-white text-sm">VANTA</span>
        </Link>
        <button
          onClick={() => setOpen(true)}
          className="p-2 rounded-lg hover:bg-white/5 transition-colors text-white/60"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Bottom nav for mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0a0a12]/90 backdrop-blur-xl border-t border-white/8 safe-area-pb">
        <div className="flex items-center justify-around px-2 py-2">
          {NAV_ITEMS.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 p-2 rounded-xl transition-all min-w-[44px]",
                  active ? "text-violet-400" : "text-white/40"
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px]">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-72 bg-[#0a0a12] border-l border-white/8 flex flex-col">
            <div className="flex items-center justify-between px-4 py-4 border-b border-white/8">
              <span className="font-bold">Menu</span>
              <button onClick={() => setOpen(false)} className="p-2 text-white/40">
                <X className="w-5 h-5" />
              </button>
            </div>
            {profile && (
              <div className="px-4 py-4 border-b border-white/8">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-sm font-bold">
                    {(profile.display_name || profile.username)?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{profile.display_name || profile.username}</p>
                    <p className="text-xs text-white/40">@{profile.username}</p>
                  </div>
                </div>
                <Link
                  href={`/${profile.username}`}
                  className="mt-3 flex items-center gap-1.5 text-xs text-white/40 hover:text-white transition-colors"
                  onClick={() => setOpen(false)}
                >
                  <ExternalLink className="w-3 h-3" />
                  View public profile
                </Link>
              </div>
            )}
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {[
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
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
                      pathname === item.href
                        ? "bg-violet-600/20 text-white"
                        : "text-white/50 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="px-3 py-4 border-t border-white/8">
              <button
                onClick={handleSignOut}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/40 hover:text-white hover:bg-white/5 transition-all w-full"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
