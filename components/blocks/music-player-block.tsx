"use client";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { BlockWrapper } from "./block-wrapper";
import type { Profile, ProfileBlock, MusicTrack, ThemeConfig } from "@/lib/types/database";
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Repeat, Music } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface Props {
  block: ProfileBlock;
  profile: Profile;
  tracks: MusicTrack[];
  isPreview?: boolean;
}

export function MusicPlayerBlock({ block, profile, tracks, isPreview }: Props) {
  const theme = profile.theme_config as Partial<ThemeConfig>;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [muted, setMuted] = useState(false);
  const [looping, setLooping] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = tracks[currentIndex];
  const primaryColor = theme.primaryColor || "#7c3aed";

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    audio.src = currentTrack.audio_url;
    audio.volume = muted ? 0 : volume;
    audio.loop = looping;

    const onTimeUpdate = () => {
      setProgress(audio.currentTime / (audio.duration || 1));
    };
    const onEnded = () => {
      if (!looping && currentIndex < tracks.length - 1) {
        setCurrentIndex((i) => i + 1);
      }
      setIsPlaying(false);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
    };
  }, [currentTrack, currentIndex, tracks.length, looping, muted, volume]);

  const togglePlay = async () => {
    if (!audioRef.current || !currentTrack || isPreview) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
      } catch {
        // Autoplay blocked — user interaction required
      }
    }
  };

  const seekTo = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !currentTrack || isPreview) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    audioRef.current.currentTime = ratio * (audioRef.current.duration || 0);
  };

  if (tracks.length === 0) {
    return (
      <BlockWrapper block={block} profile={profile}>
        <div className="p-6 text-center space-y-2">
          <Music className="w-8 h-8 text-white/20 mx-auto" />
          <p className="text-sm text-white/30">No music added yet</p>
        </div>
      </BlockWrapper>
    );
  }

  return (
    <BlockWrapper block={block} profile={profile}>
      <audio ref={audioRef} preload="none" />
      <div className="p-5 space-y-4">
        {block.title && (
          <h3 className="text-xs font-semibold uppercase tracking-wide" style={{ color: `${theme.textColor || "#f1f5f9"}50` }}>
            {block.title}
          </h3>
        )}

        {/* Track info */}
        <div className="flex items-center gap-4">
          {/* Artwork */}
          <div
            className="w-16 h-16 rounded-xl shrink-0 flex items-center justify-center overflow-hidden"
            style={{ background: `${primaryColor}20` }}
          >
            {currentTrack?.artwork_url ? (
              <Image
                src={currentTrack.artwork_url}
                alt={currentTrack.title}
                width={64}
                height={64}
                className="w-full h-full object-cover"
                unoptimized
              />
            ) : (
              <div className="relative">
                <Music className="w-7 h-7" style={{ color: `${primaryColor}80` }} />
                {isPlaying && (
                  <div className="absolute inset-0 flex items-end justify-center gap-0.5 pb-1">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="w-0.5 rounded-full equalizer-bar"
                        style={{
                          background: primaryColor,
                          height: "4px",
                          animationDelay: `${i * 0.1}s`,
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Track details */}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-white truncate">{currentTrack?.title}</p>
            {currentTrack?.artist && (
              <p className="text-sm text-white/50 truncate">{currentTrack.artist}</p>
            )}
            {currentTrack?.album && (
              <p className="text-xs text-white/30 truncate">{currentTrack.album}</p>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div
          className="h-1.5 bg-white/10 rounded-full cursor-pointer group relative"
          onClick={seekTo}
        >
          <div
            className="h-full rounded-full transition-all relative"
            style={{
              width: `${progress * 100}%`,
              background: `linear-gradient(to right, ${primaryColor}, ${theme.accentColor || "#06b6d4"})`,
            }}
          >
            <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white opacity-0 group-hover:opacity-100 transition-opacity shadow-lg" />
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setMuted(!muted)}
              className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-all"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <div className="w-16 h-1 bg-white/10 rounded-full">
              <div
                className="h-full rounded-full"
                style={{ width: `${muted ? 0 : volume * 100}%`, background: primaryColor }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
              className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-30 transition-all"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              onClick={togglePlay}
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-lg",
                isPreview ? "opacity-70 cursor-default" : "hover:scale-105"
              )}
              style={{
                background: `linear-gradient(135deg, ${primaryColor}, ${theme.accentColor || "#06b6d4"})`,
              }}
              title={isPreview ? "Audio plays on the live profile" : undefined}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 text-white" />
              ) : (
                <Play className="w-4 h-4 text-white ml-0.5" />
              )}
            </button>
            <button
              onClick={() => setCurrentIndex((i) => Math.min(tracks.length - 1, i + 1))}
              disabled={currentIndex === tracks.length - 1}
              className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-30 transition-all"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setLooping(!looping)}
            className={cn(
              "p-1.5 rounded-lg transition-all",
              looping ? "text-violet-400 bg-violet-500/20" : "text-white/40 hover:text-white hover:bg-white/10"
            )}
          >
            <Repeat className="w-4 h-4" />
          </button>
        </div>

        {/* Playlist */}
        {tracks.length > 1 && (
          <div className="space-y-1 border-t border-white/8 pt-3 max-h-40 overflow-y-auto">
            {tracks.map((track, i) => (
              <button
                key={track.id}
                onClick={() => { setCurrentIndex(i); setIsPlaying(false); }}
                className={cn(
                  "w-full flex items-center gap-2 p-2 rounded-lg text-left transition-all text-xs",
                  i === currentIndex
                    ? "bg-white/10 text-white"
                    : "text-white/40 hover:bg-white/5 hover:text-white/70"
                )}
              >
                {i === currentIndex && isPlaying ? (
                  <div className="flex gap-0.5 w-4 h-4 items-end shrink-0">
                    {[0, 1, 2].map((j) => (
                      <div key={j} className="w-0.5 bg-violet-400 rounded-sm equalizer-bar"
                        style={{ height: "4px", animationDelay: `${j * 0.1}s` }} />
                    ))}
                  </div>
                ) : (
                  <span className="w-4 h-4 shrink-0 flex items-center justify-center text-[10px] text-white/30">
                    {i + 1}
                  </span>
                )}
                <span className="flex-1 truncate">{track.title}</span>
                {track.artist && <span className="text-white/30 truncate max-w-[80px]">{track.artist}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </BlockWrapper>
  );
}
