"use client";
import { useState } from "react";
import { useEditorStore } from "@/lib/stores/editor-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { cn } from "@/lib/utils/cn";
import type { BlockType } from "@/lib/types/database";
import {
  User, Type, Image, Music, Link2, MessageSquare,
  Clock, BookOpen, BarChart2, Activity, Gamepad2,
  Award, Headphones, Minus, GripVertical, Trash2,
  Eye, EyeOff, ChevronDown, ChevronUp, Plus,
} from "lucide-react";
import { DndContext, closestCenter, type DragEndEvent } from "@dnd-kit/core";
import {
  SortableContext, verticalListSortingStrategy,
  useSortable, arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const BLOCK_CATALOG: {
  type: BlockType;
  label: string;
  icon: typeof User;
  desc: string;
  premium?: boolean;
}[] = [
  { type: "profile_card", label: "Profile Card", icon: User, desc: "Avatar, name, bio, status" },
  { type: "text", label: "Text Block", icon: Type, desc: "Rich text content" },
  { type: "social_links", label: "Social Links", icon: Link2, desc: "Your profiles and links" },
  { type: "music_player", label: "Music Player", icon: Music, desc: "Play your tracks", premium: true },
  { type: "image", label: "Image", icon: Image, desc: "Photo or graphic" },
  { type: "timeline", label: "Timeline", icon: Clock, desc: "Your story over time" },
  { type: "guestbook", label: "Guestbook", icon: BookOpen, desc: "Visitor messages" },
  { type: "status", label: "Status", icon: Activity, desc: "What you're up to" },
  { type: "poll", label: "Poll", icon: BarChart2, desc: "Ask your visitors" },
  { type: "currently_listening", label: "Now Playing", icon: Headphones, desc: "Live music status" },
  { type: "badges", label: "Badges", icon: Award, desc: "Your achievements" },
  { type: "mini_game", label: "Mini Game", icon: Gamepad2, desc: "Interactive fun", premium: true },
  { type: "divider", label: "Divider", icon: Minus, desc: "Separator line" },
];

const BLOCK_ICONS: Record<BlockType, typeof User> = {
  profile_card: User,
  text: Type,
  image: Image,
  music_player: Music,
  social_links: Link2,
  discord: MessageSquare,
  timeline: Clock,
  guestbook: BookOpen,
  poll: BarChart2,
  status: Activity,
  visitor_counter: Activity,
  mini_game: Gamepad2,
  badges: Award,
  currently_playing: Headphones,
  currently_listening: Headphones,
  embed: Image,
  gallery: Image,
  divider: Minus,
};

function SortableBlock({ block }: { block: ReturnType<typeof useEditorStore.getState>["blocks"][0] }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });
  const { updateBlock, removeBlock, setSelectedBlock, selectedBlockId } = useEditorStore();
  const Icon = BLOCK_ICONS[block.type] || User;
  const isSelected = selectedBlockId === block.id;

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "group flex items-center gap-2 p-2.5 rounded-xl border transition-all",
        isDragging ? "opacity-50 z-50" : "",
        isSelected
          ? "border-violet-500/40 bg-violet-500/10"
          : "border-white/8 bg-white/3 hover:border-white/15"
      )}
      onClick={() => setSelectedBlock(isSelected ? null : block.id)}
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-1 text-white/20 hover:text-white/60 touch-none"
      >
        <GripVertical className="w-4 h-4" />
      </button>
      <div className="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center shrink-0">
        <Icon className="w-3.5 h-3.5 text-violet-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-white truncate">
          {block.title || block.type.replace(/_/g, " ")}
        </p>
        <p className="text-[10px] text-white/30 capitalize">{block.type.replace(/_/g, " ")}</p>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.stopPropagation();
            updateBlock(block.id, { is_visible: !block.is_visible });
          }}
          className="p-1 text-white/30 hover:text-white/70 transition-colors"
        >
          {block.is_visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            removeBlock(block.id);
          }}
          className="p-1 text-white/30 hover:text-red-400 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export function BlocksPanel() {
  const { blocks, addBlock, reorderBlocks } = useEditorStore();
  const { profile } = useAuthStore();
  const [showCatalog, setShowCatalog] = useState(false);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = blocks.findIndex((b) => b.id === active.id);
    const newIndex = blocks.findIndex((b) => b.id === over.id);
    reorderBlocks(arrayMove(blocks, oldIndex, newIndex));
  };

  const addNewBlock = (type: BlockType) => {
    const newBlock = {
      id: crypto.randomUUID(),
      profile_id: profile?.id || "",
      scene_id: null,
      type,
      title: type.replace(/_/g, " "),
      config: {},
      position_x: 0,
      position_y: blocks.length,
      width: 1,
      height: 1,
      is_visible: true,
      is_premium_required: false,
      order_index: blocks.length,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    addBlock(newBlock);
    setShowCatalog(false);
  };

  return (
    <div className="flex flex-col">
      {/* Add block */}
      <div className="p-3 border-b border-white/8">
        <button
          onClick={() => setShowCatalog(!showCatalog)}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/30 text-violet-300 text-sm font-medium transition-all"
        >
          <Plus className="w-4 h-4" />
          Add Block
          {showCatalog ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>

        {showCatalog && (
          <div className="mt-3 grid grid-cols-1 gap-1.5 max-h-64 overflow-y-auto">
            {BLOCK_CATALOG.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.type}
                  onClick={() => addNewBlock(item.type)}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-white/3 hover:bg-white/8 border border-white/5 hover:border-white/15 text-left transition-all group"
                >
                  <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center shrink-0 group-hover:bg-violet-500/20 transition-all">
                    <Icon className="w-4 h-4 text-violet-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-white">{item.label}</span>
                      {item.premium && (
                        <span className="text-[10px] bg-violet-500/20 text-violet-300 px-1 py-0.5 rounded">
                          Pro
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-white/40">{item.desc}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Block list */}
      <div className="p-3 space-y-1.5">
        {blocks.length === 0 ? (
          <div className="text-center py-8 space-y-2">
            <p className="text-white/30 text-sm">No blocks yet</p>
            <p className="text-white/20 text-xs">Click &quot;Add Block&quot; to get started</p>
          </div>
        ) : (
          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext
              items={blocks.map((b) => b.id)}
              strategy={verticalListSortingStrategy}
            >
              {blocks.map((block) => (
                <SortableBlock key={block.id} block={block} />
              ))}
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
}
