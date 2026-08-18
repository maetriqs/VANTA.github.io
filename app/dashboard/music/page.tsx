"use client";
import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import type { MusicTrack } from "@/lib/types/database";
import {
  Music, Upload, Trash2, Edit2, Play, Pause,
  GripVertical, Plus, Clock
} from "lucide-react";

const MAX_FILE_SIZE_MB = 50;
const ALLOWED_AUDIO_TYPES = ["audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg", "audio/flac", "audio/aac"];

export default function MusicPage() {
  const { profile, isPremium } = useAuthStore();
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTrack, setEditingTrack] = useState<MusicTrack | null>(null);
  const [uploading, setUploading] = useState(false);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [album, setAlbum] = useState("");
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const supabase = createClient();
  const { toast } = useToast();

  useEffect(() => {
    if (!profile) return;
    loadTracks();
  }, [profile?.id]);

  const loadTracks = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from("music_tracks")
      .select("*")
      .eq("profile_id", profile.id)
      .order("order_index");
    if (data) setTracks(data);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_AUDIO_TYPES.includes(file.type)) {
      toast("Invalid file type. Only audio files are allowed.", "error");
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      toast(`File too large. Maximum size is ${MAX_FILE_SIZE_MB}MB.`, "error");
      return;
    }

    setAudioFile(file);
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "));
    }
  };

  const handleUpload = async () => {
    if (!profile || !audioFile || !title.trim()) return;

    if (!isPremium() && tracks.length >= 3) {
      toast("Free accounts can add up to 3 tracks. Upgrade to Premium for unlimited.", "error");
      return;
    }

    setUploading(true);

    const ext = audioFile.name.split(".").pop();
    const fileName = `${profile.id}/${Date.now()}.${ext}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("music")
      .upload(fileName, audioFile, {
        contentType: audioFile.type,
        upsert: false,
      });

    if (uploadError) {
      toast(`Upload failed: ${uploadError.message}`, "error");
      setUploading(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage.from("music").getPublicUrl(fileName);

    const { error: insertError } = await supabase.from("music_tracks").insert({
      profile_id: profile.id,
      title: title.trim(),
      artist: artist.trim() || null,
      album: album.trim() || null,
      audio_url: publicUrl,
      order_index: tracks.length,
    });

    if (insertError) {
      toast("Failed to save track.", "error");
    } else {
      toast("Track uploaded!", "success");
      await loadTracks();
      setShowModal(false);
      setAudioFile(null);
      setTitle("");
      setArtist("");
      setAlbum("");
    }

    setUploading(false);
  };

  const handleDelete = async (track: MusicTrack) => {
    await supabase.from("music_tracks").delete().eq("id", track.id);
    toast("Track removed", "info");
    await loadTracks();
  };

  const togglePlay = async (track: MusicTrack) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playingId === track.id) {
      audio.pause();
      setPlayingId(null);
    } else {
      audio.src = track.audio_url;
      try {
        await audio.play();
        setPlayingId(track.id);
      } catch {
        toast("Cannot play in browser — check file URL", "error");
      }
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto pb-24 lg:pb-8">
      <audio ref={audioRef} onEnded={() => setPlayingId(null)} />

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <Music className="w-6 h-6 text-violet-400" />
            Music Library
          </h1>
          <p className="text-white/50 text-sm mt-1">
            {isPremium() ? "Unlimited tracks" : `${tracks.length}/3 tracks (Free)`} · Upload audio to your profile
          </p>
        </div>
        <Button onClick={() => setShowModal(true)} size="sm" className="gap-2">
          <Plus className="w-4 h-4" />
          Add Track
        </Button>
      </div>

      {!isPremium() && tracks.length >= 3 && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
          <p className="text-sm text-amber-300">
            You&apos;ve reached the free plan limit of 3 tracks.{" "}
            <a href="/dashboard/settings#premium" className="underline hover:no-underline">
              Upgrade to Premium
            </a>{" "}
            for unlimited music uploads.
          </p>
        </div>
      )}

      {tracks.length === 0 ? (
        <div className="text-center py-16 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
            <Music className="w-8 h-8 text-white/20" />
          </div>
          <p className="text-white/40">No tracks yet. Upload your first song!</p>
          <Button onClick={() => setShowModal(true)} variant="outline" size="sm" className="gap-2">
            <Upload className="w-4 h-4" />
            Upload Music
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {tracks.map((track, i) => (
            <div
              key={track.id}
              className="flex items-center gap-3 p-4 rounded-2xl bg-white/3 border border-white/8 hover:border-white/15 transition-all group"
            >
              <span className="text-xs text-white/30 w-6 text-center">{i + 1}</span>
              <button
                onClick={() => togglePlay(track)}
                className="w-9 h-9 rounded-full bg-violet-500/20 hover:bg-violet-500/40 flex items-center justify-center transition-all shrink-0"
              >
                {playingId === track.id ? (
                  <Pause className="w-4 h-4 text-violet-400" />
                ) : (
                  <Play className="w-4 h-4 text-violet-400 ml-0.5" />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{track.title}</p>
                <p className="text-xs text-white/40 truncate">
                  {track.artist && <span>{track.artist}</span>}
                  {track.artist && track.album && <span> · </span>}
                  {track.album && <span>{track.album}</span>}
                  {!track.artist && !track.album && <span>Unknown artist</span>}
                </p>
              </div>
              {track.play_count > 0 && (
                <span className="text-xs text-white/30 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {track.play_count}
                </span>
              )}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => handleDelete(track)}
                  className="text-white/30 hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={showModal}
        onClose={() => {
          setShowModal(false);
          setAudioFile(null);
          setTitle("");
          setArtist("");
          setAlbum("");
        }}
        title="Upload Track"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-white/70 block mb-1.5">Audio File</label>
            <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-white/10 hover:border-violet-500/50 rounded-xl p-6 cursor-pointer transition-all">
              <Upload className={`w-6 h-6 ${audioFile ? "text-violet-400" : "text-white/30"}`} />
              <span className="text-sm text-white/50">
                {audioFile ? audioFile.name : "Click to upload audio"}
              </span>
              <span className="text-xs text-white/30">MP3, WAV, OGG, FLAC · Max {MAX_FILE_SIZE_MB}MB</span>
              <input
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
          <Input
            label="Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Song title"
          />
          <Input
            label="Artist"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            placeholder="Artist name"
          />
          <Input
            label="Album"
            value={album}
            onChange={(e) => setAlbum(e.target.value)}
            placeholder="Album name"
          />
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button
              className="flex-1 gap-2"
              onClick={handleUpload}
              loading={uploading}
              disabled={!audioFile || !title.trim()}
            >
              <Upload className="w-4 h-4" />
              Upload
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
