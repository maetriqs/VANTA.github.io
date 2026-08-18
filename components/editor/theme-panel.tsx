"use client";
import { useState } from "react";
import { useEditorStore } from "@/lib/stores/editor-store";
import { cn } from "@/lib/utils/cn";
import type { ThemeEffect } from "@/lib/types/database";
import { Sparkles, RotateCcw } from "lucide-react";
import { DEFAULT_THEME_CONFIG } from "@/lib/utils/profile";
import type { ThemeConfig } from "@/lib/types/database";

const FONT_OPTIONS = [
  "Inter", "Space Grotesk", "DM Sans", "Outfit",
  "Syne", "Rajdhani", "Share Tech Mono", "Orbitron",
  "Oxanium", "Press Start 2P",
];

const EFFECT_OPTIONS: { id: ThemeEffect; label: string; emoji: string }[] = [
  { id: "particles", label: "Particles", emoji: "✨" },
  { id: "stars", label: "Stars", emoji: "⭐" },
  { id: "snow", label: "Snow", emoji: "❄️" },
  { id: "rain", label: "Rain", emoji: "🌧️" },
  { id: "glow", label: "Glow", emoji: "💫" },
  { id: "glitch", label: "Glitch", emoji: "📺" },
  { id: "animated-gradient", label: "Aurora", emoji: "🌈" },
];

const PRESET_THEMES = [
  {
    name: "Void",
    config: {
      primaryColor: "#7c3aed",
      accentColor: "#06b6d4",
      backgroundColor: "#0a0a12",
      cardBackground: "rgba(15,15,26,0.85)",
    },
  },
  {
    name: "Neon",
    config: {
      primaryColor: "#ec4899",
      accentColor: "#f59e0b",
      backgroundColor: "#0a001a",
      cardBackground: "rgba(20,0,40,0.85)",
    },
  },
  {
    name: "Forest",
    config: {
      primaryColor: "#22c55e",
      accentColor: "#84cc16",
      backgroundColor: "#001a0a",
      cardBackground: "rgba(0,20,10,0.85)",
    },
  },
  {
    name: "Ocean",
    config: {
      primaryColor: "#0ea5e9",
      accentColor: "#6366f1",
      backgroundColor: "#00101a",
      cardBackground: "rgba(0,20,30,0.85)",
    },
  },
  {
    name: "Ember",
    config: {
      primaryColor: "#ef4444",
      accentColor: "#f97316",
      backgroundColor: "#1a0000",
      cardBackground: "rgba(30,5,5,0.85)",
    },
  },
  {
    name: "Mono",
    config: {
      primaryColor: "#ffffff",
      accentColor: "#94a3b8",
      backgroundColor: "#0a0a0a",
      cardBackground: "rgba(20,20,20,0.85)",
    },
  },
];

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <label className="text-xs text-white/60">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 rounded-lg cursor-pointer border border-white/10 bg-transparent overflow-hidden"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-20 h-7 bg-white/5 border border-white/10 rounded-md px-2 text-xs text-white font-mono focus:outline-none focus:ring-1 focus:ring-violet-500"
        />
      </div>
    </div>
  );
}

function SliderInput({ label, value, onChange, min, max, step = 1, unit = "" }: {
  label: string; value: number; onChange: (v: number) => void;
  min: number; max: number; step?: number; unit?: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-white/60">{label}</span>
        <span className="text-white/40">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-violet-500 [&::-webkit-slider-thumb]:appearance-none"
      />
    </div>
  );
}

export function ThemePanel() {
  const { themeConfig, updateTheme } = useEditorStore();
  const [section, setSection] = useState<"presets" | "colors" | "card" | "effects" | "typography">("presets");
  const [aiPrompt, setAiPrompt] = useState("");

  const toggleEffect = (effect: ThemeEffect) => {
    const current = themeConfig.effects as ThemeEffect[];
    const updated = current.includes(effect)
      ? current.filter((e) => e !== effect)
      : [...current, effect];
    updateTheme({ effects: updated });
  };

  const SECTIONS = ["presets", "colors", "card", "effects", "typography"] as const;

  return (
    <div className="flex flex-col">
      {/* Section tabs */}
      <div className="flex overflow-x-auto border-b border-white/8 scrollbar-hide">
        {SECTIONS.map((s) => (
          <button
            key={s}
            onClick={() => setSection(s)}
            className={cn(
              "px-4 py-2.5 text-xs font-medium whitespace-nowrap transition-all border-b-2 -mb-px capitalize",
              section === s
                ? "text-violet-400 border-violet-500"
                : "text-white/40 border-transparent hover:text-white/70"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="p-4 space-y-4">
        {section === "presets" && (
          <>
            <div className="grid grid-cols-3 gap-2">
              {PRESET_THEMES.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => updateTheme(preset.config as Partial<ThemeConfig>)}
                  className="group relative rounded-xl overflow-hidden border border-white/10 hover:border-white/30 transition-all aspect-video"
                  style={{ background: preset.config.backgroundColor }}
                >
                  <div
                    className="absolute bottom-1 right-1 w-3 h-3 rounded-full"
                    style={{ background: preset.config.primaryColor }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity bg-black/50">
                    {preset.name}
                  </span>
                  <span className="absolute bottom-0 left-0 right-0 bg-black/60 text-center text-[10px] py-1 text-white/60">
                    {preset.name}
                  </span>
                </button>
              ))}
            </div>

            {/* AI Theme Builder */}
            <div className="border border-violet-500/20 rounded-xl p-4 bg-violet-950/20 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-violet-400" />
                <span className="text-sm font-medium text-violet-300">AI Theme Builder</span>
                <span className="text-xs bg-violet-500/20 text-violet-300 px-1.5 py-0.5 rounded">Beta</span>
              </div>
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Describe your vibe... e.g. 'dark abandoned lab with red emergency lights'"
                rows={3}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-violet-500 resize-none"
              />
              <button
                className="w-full bg-violet-600 hover:bg-violet-500 text-white text-xs py-2 rounded-lg font-medium transition-all disabled:opacity-50"
                onClick={async () => {
                  if (!aiPrompt.trim()) return;
                  // AI theme generation — returns structured config, not arbitrary code
                  const keywords = aiPrompt.toLowerCase();
                  const generated: Partial<ThemeConfig> = {
                    backgroundColor:
                      keywords.includes("dark") || keywords.includes("black") ? "#050508" :
                      keywords.includes("red") ? "#1a0000" :
                      keywords.includes("blue") ? "#000a1a" :
                      keywords.includes("green") ? "#001a00" : "#0a0a12",
                    primaryColor:
                      keywords.includes("red") ? "#ef4444" :
                      keywords.includes("green") ? "#22c55e" :
                      keywords.includes("blue") ? "#3b82f6" :
                      keywords.includes("pink") ? "#ec4899" :
                      keywords.includes("orange") ? "#f97316" :
                      keywords.includes("purple") ? "#a855f7" : "#7c3aed",
                    accentColor:
                      keywords.includes("glitch") || keywords.includes("lab") ? "#00ff88" :
                      keywords.includes("fire") ? "#f59e0b" : "#06b6d4",
                    effects: keywords.includes("glitch") ? ["glitch"] as ThemeEffect[] :
                             keywords.includes("snow") ? ["snow"] as ThemeEffect[] :
                             keywords.includes("rain") ? ["rain"] as ThemeEffect[] :
                             keywords.includes("star") ? ["stars"] as ThemeEffect[] :
                             keywords.includes("particle") ? ["particles"] as ThemeEffect[] : [],
                  };
                  updateTheme(generated);
                }}
              >
                Generate Theme
              </button>
            </div>

            <button
              onClick={() => updateTheme(DEFAULT_THEME_CONFIG as Partial<ThemeConfig>)}
              className="flex items-center gap-2 text-xs text-white/40 hover:text-white/60 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              Reset to default
            </button>
          </>
        )}

        {section === "colors" && (
          <div className="space-y-3">
            <ColorInput
              label="Primary"
              value={themeConfig.primaryColor}
              onChange={(v) => updateTheme({ primaryColor: v })}
            />
            <ColorInput
              label="Secondary"
              value={themeConfig.secondaryColor}
              onChange={(v) => updateTheme({ secondaryColor: v })}
            />
            <ColorInput
              label="Accent"
              value={themeConfig.accentColor}
              onChange={(v) => updateTheme({ accentColor: v })}
            />
            <ColorInput
              label="Text"
              value={themeConfig.textColor}
              onChange={(v) => updateTheme({ textColor: v })}
            />
            <div className="h-px bg-white/8" />
            <p className="text-xs text-white/40 font-medium uppercase tracking-wide">Background</p>
            <div className="grid grid-cols-4 gap-1">
              {["solid", "gradient", "image", "animated"].map((type) => (
                <button
                  key={type}
                  onClick={() => updateTheme({ backgroundType: type as ThemeConfig["backgroundType"] })}
                  className={cn(
                    "py-1.5 rounded-lg text-xs capitalize transition-all",
                    themeConfig.backgroundType === type
                      ? "bg-violet-600/40 text-violet-300 border border-violet-500/30"
                      : "bg-white/5 text-white/40 hover:bg-white/10"
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
            {themeConfig.backgroundType === "solid" && (
              <ColorInput
                label="Background"
                value={themeConfig.backgroundColor}
                onChange={(v) => updateTheme({ backgroundColor: v, backgroundValue: v })}
              />
            )}
            {themeConfig.backgroundType === "gradient" && (
              <div className="space-y-2">
                <ColorInput
                  label="From"
                  value={themeConfig.backgroundColor}
                  onChange={(v) => updateTheme({ backgroundColor: v })}
                />
                <ColorInput
                  label="To"
                  value={themeConfig.secondaryColor}
                  onChange={(v) => updateTheme({ secondaryColor: v })}
                />
              </div>
            )}
            <SliderInput
              label="Overlay Opacity"
              value={themeConfig.backgroundOverlayOpacity}
              onChange={(v) => updateTheme({ backgroundOverlayOpacity: v })}
              min={0} max={1} step={0.05}
            />
          </div>
        )}

        {section === "card" && (
          <div className="space-y-3">
            <SliderInput
              label="Card Opacity"
              value={themeConfig.cardOpacity}
              onChange={(v) => updateTheme({ cardOpacity: v })}
              min={0} max={1} step={0.05}
            />
            <SliderInput
              label="Border Radius"
              value={themeConfig.cardBorderRadius}
              onChange={(v) => updateTheme({ cardBorderRadius: v })}
              min={0} max={48} unit="px"
            />
            <div className="space-y-1.5">
              <label className="text-xs text-white/60">Card Background</label>
              <input
                type="text"
                value={themeConfig.cardBackground}
                onChange={(e) => updateTheme({ cardBackground: e.target.value })}
                placeholder="rgba(15,15,26,0.85)"
                className="w-full h-8 bg-white/5 border border-white/10 rounded-lg px-3 text-xs text-white font-mono focus:outline-none focus:ring-1 focus:ring-violet-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-white/60">Border</label>
              <input
                type="text"
                value={themeConfig.cardBorder}
                onChange={(e) => updateTheme({ cardBorder: e.target.value })}
                placeholder="1px solid rgba(255,255,255,0.1)"
                className="w-full h-8 bg-white/5 border border-white/10 rounded-lg px-3 text-xs text-white font-mono focus:outline-none focus:ring-1 focus:ring-violet-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-white/60">Glow</label>
              <input
                type="text"
                value={themeConfig.cardGlow}
                onChange={(e) => updateTheme({ cardGlow: e.target.value })}
                placeholder="0 0 30px rgba(124,58,237,0.3)"
                className="w-full h-8 bg-white/5 border border-white/10 rounded-lg px-3 text-xs text-white font-mono focus:outline-none focus:ring-1 focus:ring-violet-500"
              />
            </div>
          </div>
        )}

        {section === "effects" && (
          <div className="space-y-4">
            <p className="text-xs text-white/40">Add visual effects to your profile. Effects respect reduced-motion settings.</p>
            <div className="grid grid-cols-2 gap-2">
              {EFFECT_OPTIONS.map((effect) => {
                const active = (themeConfig.effects as ThemeEffect[]).includes(effect.id);
                return (
                  <button
                    key={effect.id}
                    onClick={() => toggleEffect(effect.id)}
                    className={cn(
                      "flex items-center gap-2 p-3 rounded-xl border text-xs transition-all",
                      active
                        ? "bg-violet-500/20 border-violet-500/40 text-violet-300"
                        : "bg-white/3 border-white/8 text-white/50 hover:border-white/20"
                    )}
                  >
                    <span>{effect.emoji}</span>
                    <span>{effect.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="space-y-2">
              <label className="text-xs text-white/60">Entrance Animation</label>
              <div className="grid grid-cols-2 gap-1">
                {["none", "fade", "slide-up", "scale"].map((anim) => (
                  <button
                    key={anim}
                    onClick={() => updateTheme({ entranceAnimation: anim === "none" ? null : anim })}
                    className={cn(
                      "py-1.5 rounded-lg text-xs capitalize transition-all",
                      themeConfig.entranceAnimation === (anim === "none" ? null : anim)
                        ? "bg-violet-600/40 text-violet-300"
                        : "bg-white/5 text-white/40 hover:bg-white/10"
                    )}
                  >
                    {anim}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {section === "typography" && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs text-white/60">Font Family</label>
              <select
                value={themeConfig.fontFamily}
                onChange={(e) => updateTheme({ fontFamily: e.target.value })}
                className="w-full h-9 bg-white/5 border border-white/10 rounded-lg px-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-violet-500"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f} value={f} style={{ background: "#0a0a12" }}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <SliderInput
              label="Font Size"
              value={themeConfig.fontSize}
              onChange={(v) => updateTheme({ fontSize: v })}
              min={12} max={20} unit="px"
            />
            <SliderInput
              label="Letter Spacing"
              value={themeConfig.letterSpacing}
              onChange={(v) => updateTheme({ letterSpacing: v })}
              min={-2} max={8} step={0.5} unit="px"
            />
          </div>
        )}
      </div>
    </div>
  );
}
