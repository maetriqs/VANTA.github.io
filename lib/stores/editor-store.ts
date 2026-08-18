"use client";
import { create } from "zustand";
import type {
  Profile,
  Scene,
  ProfileBlock,
  SocialLink,
  MusicTrack,
  ThemeConfig,
} from "@/lib/types/database";
import { DEFAULT_THEME_CONFIG } from "@/lib/utils/profile";

type PreviewDevice = "desktop" | "tablet" | "mobile";

interface EditorState {
  profile: Profile | null;
  scenes: Scene[];
  activeScene: Scene | null;
  blocks: ProfileBlock[];
  socialLinks: SocialLink[];
  musicTracks: MusicTrack[];
  themeConfig: ThemeConfig;
  previewDevice: PreviewDevice;
  isDirty: boolean;
  isSaving: boolean;
  isPublished: boolean;
  selectedBlockId: string | null;
  showGrid: boolean;

  setProfile: (p: Profile) => void;
  setScenes: (scenes: Scene[]) => void;
  setActiveScene: (scene: Scene | null) => void;
  setBlocks: (blocks: ProfileBlock[]) => void;
  addBlock: (block: ProfileBlock) => void;
  updateBlock: (id: string, updates: Partial<ProfileBlock>) => void;
  removeBlock: (id: string) => void;
  reorderBlocks: (blocks: ProfileBlock[]) => void;
  setSocialLinks: (links: SocialLink[]) => void;
  setMusicTracks: (tracks: MusicTrack[]) => void;
  updateTheme: (updates: Partial<ThemeConfig>) => void;
  setPreviewDevice: (device: PreviewDevice) => void;
  setDirty: (dirty: boolean) => void;
  setSaving: (saving: boolean) => void;
  setPublished: (published: boolean) => void;
  setSelectedBlock: (id: string | null) => void;
  setShowGrid: (show: boolean) => void;
  reset: () => void;
}

const initialTheme = DEFAULT_THEME_CONFIG as ThemeConfig;

export const useEditorStore = create<EditorState>((set) => ({
  profile: null,
  scenes: [],
  activeScene: null,
  blocks: [],
  socialLinks: [],
  musicTracks: [],
  themeConfig: initialTheme,
  previewDevice: "desktop",
  isDirty: false,
  isSaving: false,
  isPublished: true,
  selectedBlockId: null,
  showGrid: false,

  setProfile: (profile) =>
    set({
      profile,
      themeConfig: {
        ...initialTheme,
        ...(profile.theme_config as Partial<ThemeConfig>),
      },
      isPublished: profile.is_public,
    }),
  setScenes: (scenes) => set({ scenes }),
  setActiveScene: (activeScene) => set({ activeScene }),
  setBlocks: (blocks) => set({ blocks }),
  addBlock: (block) =>
    set((s) => ({ blocks: [...s.blocks, block], isDirty: true })),
  updateBlock: (id, updates) =>
    set((s) => ({
      blocks: s.blocks.map((b) => (b.id === id ? { ...b, ...updates } : b)),
      isDirty: true,
    })),
  removeBlock: (id) =>
    set((s) => ({
      blocks: s.blocks.filter((b) => b.id !== id),
      isDirty: true,
    })),
  reorderBlocks: (blocks) => set({ blocks, isDirty: true }),
  setSocialLinks: (socialLinks) => set({ socialLinks }),
  setMusicTracks: (musicTracks) => set({ musicTracks }),
  updateTheme: (updates) =>
    set((s) => ({
      themeConfig: { ...s.themeConfig, ...updates },
      isDirty: true,
    })),
  setPreviewDevice: (previewDevice) => set({ previewDevice }),
  setDirty: (isDirty) => set({ isDirty }),
  setSaving: (isSaving) => set({ isSaving }),
  setPublished: (isPublished) => set({ isPublished }),
  setSelectedBlock: (selectedBlockId) => set({ selectedBlockId }),
  setShowGrid: (showGrid) => set({ showGrid }),
  reset: () =>
    set({
      profile: null,
      scenes: [],
      activeScene: null,
      blocks: [],
      socialLinks: [],
      musicTracks: [],
      themeConfig: initialTheme,
      previewDevice: "desktop",
      isDirty: false,
      isSaving: false,
      selectedBlockId: null,
    }),
}));
