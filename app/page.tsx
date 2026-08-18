"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuthStore } from "@/lib/stores/auth-store";
import {
  Music,
  Layers,
  Sparkles,
  Users,
  BarChart3,
  Lock,
  ChevronRight,
  Play,
  Star,
  Zap,
  Globe,
  Palette,
  Clock,
  Shield,
  Check,
  Terminal,
  Heart,
} from "lucide-react";

const DEMO_PROFILE = {
  username: "axiom",
  displayName: "Axiom",
  bio: "Developer · Gamer · Music nerd. Building things that shouldn't exist.",
  status: "🎮 Playing Elden Ring",
  tags: ["dev", "music", "gaming"],
  links: [
    { label: "GitHub", color: "#fff", icon: "⚡" },
    { label: "Twitch", color: "#9146ff", icon: "📡" },
    { label: "Spotify", color: "#1db954", icon: "🎵" },
    { label: "Twitter", color: "#1da1f2", icon: "🐦" },
  ],
};

function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    interface Particle {
      x: number; y: number;
      vx: number; vy: number;
      r: number; alpha: number;
      color: string;
    }

    const colors = ["#7c3aed", "#a855f7", "#06b6d4", "#3b82f6"];
    const particles: Particle[] = Array.from({ length: 60 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 2 + 0.5,
      alpha: Math.random() * 0.5 + 0.1,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    let animId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
      });
      // Draw connections
      particles.forEach((a, i) => {
        particles.slice(i + 1).forEach((b) => {
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(124,58,237,${0.06 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });
      animId = requestAnimationFrame(animate);
    };
    animate();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
    />
  );
}

function DemoProfileCard() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBar, setActiveBar] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setActiveBar((b) => (b + 1) % 5);
    }, 600);
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div className="relative w-full max-w-sm mx-auto">
      {/* Glow */}
      <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-violet-500/20 via-transparent to-cyan-500/10 blur-xl" />

      <div className="relative rounded-2xl overflow-hidden border border-white/10"
        style={{
          background: "linear-gradient(135deg, #0f0a1a 0%, #0a0f1a 100%)",
        }}>
        {/* Banner */}
        <div className="h-24 relative overflow-hidden">
          <div
            className="absolute inset-0 animate-aurora"
            style={{
              background: "linear-gradient(-45deg, #1a0533, #0d1b3e, #0a2040, #1a0533)",
              backgroundSize: "400% 400%",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f0a1a]/80 to-transparent" />
          {/* Scene badge */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-black/50 backdrop-blur-md rounded-full px-2.5 py-1 text-xs text-violet-300 border border-violet-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            Gaming Scene
          </div>
        </div>

        {/* Avatar */}
        <div className="px-4 -mt-8 mb-3">
          <div className="relative inline-block">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-2xl font-bold border-3 border-[#0f0a1a] shadow-lg">
              A
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#0f0a1a]" />
          </div>
        </div>

        <div className="px-4 pb-4 space-y-3">
          {/* Identity */}
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-lg">{DEMO_PROFILE.displayName}</span>
              <span className="text-xs bg-violet-500/20 text-violet-300 px-2 py-0.5 rounded-full border border-violet-500/20">✓</span>
            </div>
            <p className="text-white/50 text-xs">@{DEMO_PROFILE.username}</p>
          </div>

          {/* Status */}
          <div className="flex items-center gap-2 text-xs text-white/60 bg-white/5 rounded-lg px-2.5 py-1.5">
            <span>{DEMO_PROFILE.status}</span>
          </div>

          {/* Bio */}
          <p className="text-sm text-white/70 leading-relaxed">{DEMO_PROFILE.bio}</p>

          {/* Music player */}
          <div className="bg-black/30 rounded-xl p-3 border border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-600 to-cyan-600 flex items-center justify-center shrink-0">
                <Music className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-white truncate">Neon Playground</p>
                <p className="text-xs text-white/40 truncate">Gorillaz · Cracker Island</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {isPlaying && [0, 1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="w-0.5 bg-violet-400 rounded-full transition-all duration-150"
                    style={{
                      height: activeBar === i ? "16px" : "6px",
                    }}
                  />
                ))}
                {!isPlaying && <Play className="w-4 h-4 text-white/60" />}
              </div>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-7 h-7 rounded-full bg-violet-600 flex items-center justify-center hover:bg-violet-500 transition-colors"
              >
                {isPlaying ? (
                  <span className="w-2 h-2 flex gap-0.5">
                    <span className="w-0.5 h-full bg-white rounded-sm" />
                    <span className="w-0.5 h-full bg-white rounded-sm" />
                  </span>
                ) : (
                  <Play className="w-3 h-3 text-white ml-0.5" />
                )}
              </button>
            </div>
            <div className="mt-2 h-0.5 bg-white/10 rounded-full">
              <div className="h-full w-2/5 bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full" />
            </div>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-2">
            {DEMO_PROFILE.links.map((link) => (
              <div
                key={link.label}
                className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2 text-xs text-white/70 cursor-pointer hover:bg-white/10 transition-colors border border-white/5"
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const FEATURES = [
  {
    icon: Layers,
    title: "Profile Scenes",
    desc: "Create multiple versions of your profile. Gaming, Late Night, Halloween — switch manually or automatically by time of day.",
    accent: "violet",
    badge: "Unique",
  },
  {
    icon: Music,
    title: "Music Player",
    desc: "Upload your own tracks, build playlists, and display a live-animated music player. Your profile has a soundtrack.",
    accent: "cyan",
    badge: null,
  },
  {
    icon: Sparkles,
    title: "Interactive Widgets",
    desc: "Polls, guestbooks, mood selectors, mini games, hidden Easter eggs. Make visitors actually engage with your space.",
    accent: "pink",
    badge: "Popular",
  },
  {
    icon: Globe,
    title: "Discovery Network",
    desc: "Optionally join the VANTA discovery directory. Get found by people with similar interests.",
    accent: "blue",
    badge: null,
  },
  {
    icon: Palette,
    title: "AI Theme Builder",
    desc: 'Describe a vibe — "dark abandoned lab with red emergency lights" — and get a complete theme generated instantly.',
    accent: "amber",
    badge: "AI",
  },
  {
    icon: Clock,
    title: "Profile Timeline",
    desc: "Document your journey. Projects, milestones, achievements, releases. Beautifully displayed in a custom timeline.",
    accent: "emerald",
    badge: null,
  },
  {
    icon: Users,
    title: "Collaborative Profiles",
    desc: "Build a shared profile for your crew, team, or community. Roles, permissions, and shared identity.",
    accent: "violet",
    badge: "Teams",
  },
  {
    icon: BarChart3,
    title: "Real Analytics",
    desc: "See which scenes get the most attention, which links get clicked, and what your visitors actually do.",
    accent: "cyan",
    badge: null,
  },
  {
    icon: Lock,
    title: "Profile Unlocks",
    desc: "Hide secret content behind codes, click sequences, or Easter eggs. Your profile has layers to discover.",
    accent: "rose",
    badge: "Secret",
  },
];

const PRICING = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    features: [
      "Public profile at /username",
      "Profile card + bio",
      "Up to 6 social links",
      "3 profile blocks",
      "Basic themes",
      "Basic effects",
      "Guestbook",
    ],
    cta: "Start Free",
    href: "/auth/signup",
    highlight: false,
  },
  {
    name: "Premium",
    price: "$4",
    period: "per month",
    features: [
      "Everything in Free",
      "Unlimited blocks & links",
      "Profile Scenes",
      "Music uploads & playlists",
      "Video backgrounds",
      "AI Theme Builder",
      "Version history",
      "Advanced analytics",
      "Custom fonts & cursors",
      "Remove VANTA branding",
      "Priority support",
    ],
    cta: "Go Premium",
    href: "/auth/signup?plan=premium",
    highlight: true,
  },
];

const FAQ = [
  {
    q: "Is this just another Linktree clone?",
    a: "No. VANTA is built around the idea that your profile is a space, not a list. Scenes, music, interactive widgets, easter eggs, and collaborative profiles make it fundamentally different.",
  },
  {
    q: "Can I use a custom domain?",
    a: "Custom domains are on the roadmap for Premium. Currently your profile lives at the VANTA URL.",
  },
  {
    q: "Is the music upload feature really free?",
    a: "Basic audio uploads are available on Free with limits. Unlimited music, playlists, and higher quality is a Premium feature.",
  },
  {
    q: "How does the Scenes feature work?",
    a: "Think of Scenes as alternate versions of your profile. Each Scene can have a completely different layout, background, music, bio, and links. You can switch manually or set rules like 'activate the Halloween scene in October'.",
  },
  {
    q: "Can multiple people manage one profile?",
    a: "Yes. The Collaborative Profiles feature lets you add editors, designers, and moderators to a shared profile. Great for groups, teams, and communities.",
  },
  {
    q: "What happens if I cancel Premium?",
    a: "Your profile stays active with Free features. Premium-only content becomes hidden until you resubscribe — nothing is deleted.",
  },
];

export default function LandingPage() {
  const { user, profile } = useAuthStore();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <ParticleField />

      {/* Background gradients */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-0 w-80 h-80 bg-cyan-600/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-800/8 rounded-full blur-3xl" />
      </div>

      {/* NAV */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
            <Terminal className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight">VANTA</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-white/60">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
        </div>
        <div className="flex items-center gap-3">
          {user && profile ? (
            <Link
              href="/dashboard"
              className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white text-sm px-4 py-2 rounded-lg border border-white/10 transition-all"
            >
              Dashboard <ChevronRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="text-white/70 hover:text-white text-sm transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/auth/signup"
                className="bg-violet-600 hover:bg-violet-500 text-white text-sm px-4 py-2 rounded-lg transition-all font-medium shadow-lg shadow-violet-900/30"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* HERO */}
      <section className="relative z-10 px-6 pt-20 pb-32 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 text-xs text-violet-300 bg-violet-500/10 border border-violet-500/20 rounded-full px-3 py-1.5">
              <Zap className="w-3 h-3" />
              Now in early access
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight">
              Your profile isn&apos;t
              <br />
              <span className="gradient-text">just a page.</span>
              <br />
              <span className="text-white/40">It&apos;s your space.</span>
            </h1>
            <p className="text-lg text-white/60 leading-relaxed max-w-xl">
              VANTA is a personal profile platform built for people who actually care about their online identity. Music players, custom scenes, interactive widgets, and more — all on one URL.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/auth/signup"
                className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-6 py-3 rounded-xl font-medium transition-all shadow-xl shadow-violet-900/30 text-base"
              >
                Create your profile
                <ChevronRight className="w-5 h-5" />
              </Link>
              <a
                href="#features"
                className="flex items-center gap-2 text-white/60 hover:text-white px-6 py-3 rounded-xl font-medium transition-all border border-white/10 hover:border-white/20 text-base"
              >
                See features
              </a>
            </div>
            <div className="flex items-center gap-6 text-sm text-white/40">
              <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Free forever</span>
              <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> No card required</span>
              <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Your data, your rules</span>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 to-cyan-500/10 rounded-3xl blur-2xl scale-110" />
            <DemoProfileCard />
          </div>
        </div>
      </section>

      {/* SOCIAL PROOF BAR */}
      <section className="relative z-10 border-y border-white/5 py-4 overflow-hidden">
        <div className="flex gap-12 animate-marquee whitespace-nowrap px-6">
          {[
            "Scenes", "Music Players", "Guestbooks", "Timelines",
            "AI Themes", "Profile Unlocks", "Collaborative Profiles",
            "Real Analytics", "Custom Effects", "Moments",
            "Scenes", "Music Players", "Guestbooks", "Timelines",
            "AI Themes", "Profile Unlocks", "Collaborative Profiles",
          ].map((item, i) => (
            <span key={i} className="text-sm text-white/30 flex items-center gap-2">
              <Star className="w-3 h-3 text-violet-500/50" />
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="relative z-10 px-6 py-32 max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <p className="text-sm text-violet-400 font-medium tracking-wider uppercase">Everything you need</p>
          <h2 className="text-4xl font-bold">
            Built different,{" "}
            <span className="text-white/40">on purpose.</span>
          </h2>
          <p className="text-white/50 max-w-xl mx-auto">
            Every feature was designed because existing platforms weren&apos;t built for people who actually care about their online presence.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            const accentColors: Record<string, string> = {
              violet: "text-violet-400 bg-violet-500/10 border-violet-500/20",
              cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
              pink: "text-pink-400 bg-pink-500/10 border-pink-500/20",
              blue: "text-blue-400 bg-blue-500/10 border-blue-500/20",
              amber: "text-amber-400 bg-amber-500/10 border-amber-500/20",
              emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
              rose: "text-rose-400 bg-rose-500/10 border-rose-500/20",
            };
            return (
              <div
                key={f.title}
                className="group relative bg-white/3 hover:bg-white/5 border border-white/8 hover:border-white/12 rounded-2xl p-6 transition-all duration-200"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${accentColors[f.accent] || accentColors.violet}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-white">{f.title}</h3>
                      {f.badge && (
                        <span className="text-xs bg-violet-500/20 text-violet-300 px-1.5 py-0.5 rounded font-medium">
                          {f.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-white/50 leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SCENE SHOWCASE */}
      <section className="relative z-10 px-6 py-16 max-w-7xl mx-auto">
        <div className="rounded-3xl border border-white/8 overflow-hidden relative"
          style={{ background: "linear-gradient(135deg, #0f0a1a 0%, #0a0f1a 50%, #0a0a12 100%)" }}>
          <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-600/8 rounded-full blur-3xl" />
          <div className="relative p-12 lg:p-16">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 text-xs text-violet-300 bg-violet-500/10 border border-violet-500/20 rounded-full px-3 py-1.5">
                  <Layers className="w-3 h-3" />
                  Profile Scenes
                </div>
                <h2 className="text-4xl font-bold">
                  A different profile
                  <br />
                  for every version of you.
                </h2>
                <p className="text-white/60 leading-relaxed">
                  Your gaming self is different from your music self. With Scenes, your profile knows the difference. Set rules to switch automatically — or flip manually with one tap.
                </p>
                <div className="flex flex-col gap-3">
                  {[
                    { scene: "🌙 Late Night", when: "Active 11pm–6am", color: "border-violet-500/30" },
                    { scene: "🎮 Gaming", when: "Playing Elden Ring", color: "border-emerald-500/30" },
                    { scene: "🎃 Halloween", when: "October 1–31", color: "border-orange-500/30" },
                    { scene: "🎵 Music", when: "Streaming on Spotify", color: "border-cyan-500/30" },
                  ].map((s) => (
                    <div key={s.scene} className={`flex items-center justify-between bg-white/4 border ${s.color} rounded-xl px-4 py-3 text-sm`}>
                      <span className="text-white">{s.scene}</span>
                      <span className="text-white/40">{s.when}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-center">
                <div className="relative w-64 h-80">
                  {/* Stacked scene cards */}
                  <div className="absolute top-6 left-6 right-6 bottom-0 rounded-2xl border border-orange-500/20 bg-gradient-to-br from-orange-950/50 to-[#0a0a12]" />
                  <div className="absolute top-3 left-3 right-3 bottom-3 rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-950/50 to-[#0a0a12]" />
                  <div className="absolute inset-0 rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-950/50 to-[#0a0a12] flex flex-col items-center justify-center gap-3 p-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-2xl">
                      🌙
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-white">Late Night</p>
                      <p className="text-xs text-white/40">Active Scene</p>
                    </div>
                    <div className="w-full h-0.5 bg-white/5 rounded-full">
                      <div className="h-full w-3/4 bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full" />
                    </div>
                    <p className="text-xs text-white/50 text-center">🎵 Lo-fi beats playlist</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="relative z-10 px-6 py-32 max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <p className="text-sm text-violet-400 font-medium tracking-wider uppercase">Pricing</p>
          <h2 className="text-4xl font-bold">Simple. Honest.</h2>
          <p className="text-white/50">Free forever, upgrade when you want more.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {PRICING.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl border p-8 flex flex-col gap-6 ${
                plan.highlight
                  ? "border-violet-500/40 bg-violet-950/20"
                  : "border-white/8 bg-white/3"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-violet-600 text-white text-xs font-medium px-3 py-1 rounded-full">
                    Most Popular
                  </span>
                </div>
              )}
              <div>
                <p className="text-white/60 text-sm font-medium mb-2">{plan.name}</p>
                <div className="flex items-end gap-2">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-white/40 mb-1">{plan.period}</span>
                </div>
              </div>
              <ul className="flex flex-col gap-2.5 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-white/70">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={plan.href}
                className={`w-full text-center py-3 rounded-xl font-medium text-sm transition-all ${
                  plan.highlight
                    ? "bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-900/30"
                    : "bg-white/8 hover:bg-white/12 text-white border border-white/10"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="relative z-10 px-6 py-16 max-w-3xl mx-auto">
        <div className="text-center mb-12 space-y-4">
          <h2 className="text-4xl font-bold">Questions?</h2>
        </div>
        <div className="flex flex-col divide-y divide-white/5">
          {FAQ.map((item, i) => (
            <div key={i}>
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full text-left py-5 flex items-center justify-between gap-4"
              >
                <span className="font-medium text-white">{item.q}</span>
                <ChevronRight
                  className={`w-4 h-4 text-white/40 shrink-0 transition-transform ${openFaq === i ? "rotate-90" : ""}`}
                />
              </button>
              {openFaq === i && (
                <p className="pb-5 text-sm text-white/60 leading-relaxed">{item.a}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 px-6 py-32 max-w-7xl mx-auto">
        <div className="text-center space-y-8">
          <h2 className="text-5xl font-bold">
            Claim your space.
          </h2>
          <p className="text-white/50 text-lg max-w-md mx-auto">
            Your profile URL is waiting. Free to start, no credit card required.
          </p>
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-8 py-4 rounded-xl font-semibold text-base transition-all shadow-2xl shadow-violet-900/40"
          >
            Create your VANTA profile
            <ChevronRight className="w-5 h-5" />
          </Link>
          <p className="text-white/30 text-sm flex items-center justify-center gap-1">
            <Heart className="w-3 h-3 text-rose-500" />
            Built with love for the internet
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-white/5 px-6 py-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
              <Terminal className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-semibold">VANTA</span>
          </div>
          <div className="flex gap-6 text-sm text-white/40">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Status</a>
          </div>
          <p className="text-sm text-white/30">© 2026 VANTA. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
