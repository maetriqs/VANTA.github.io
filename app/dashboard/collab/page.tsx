"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { Users, UserPlus, Trash2, Edit2, Eye, Shield } from "lucide-react";

interface CollaboratorRow {
  id: string;
  profile_id: string;
  user_id: string;
  role: "editor" | "designer" | "moderator";
  invited_by: string;
  accepted_at: string | null;
  created_at: string;
  collaborator_profile?: {
    username: string;
    display_name: string | null;
  };
}

const ROLE_INFO = {
  editor: {
    label: "Editor",
    desc: "Can edit profile blocks and themes",
    icon: Edit2,
    color: "text-violet-400",
    bg: "bg-violet-500/10 border-violet-500/20",
  },
  designer: {
    label: "Designer",
    desc: "Can edit themes and visual settings",
    icon: Eye,
    color: "text-cyan-400",
    bg: "bg-cyan-500/10 border-cyan-500/20",
  },
  moderator: {
    label: "Moderator",
    desc: "Can moderate guestbook entries",
    icon: Shield,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/20",
  },
};

export default function CollabPage() {
  const { profile, user } = useAuthStore();
  const [collabs, setCollabs] = useState<CollaboratorRow[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [inviteUsername, setInviteUsername] = useState("");
  const [inviteRole, setInviteRole] = useState<"editor" | "designer" | "moderator">("editor");
  const [inviting, setInviting] = useState(false);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const { toast } = useToast();

  useEffect(() => {
    if (!profile) return;
    loadCollabs();
  }, [profile?.id]);

  const loadCollabs = async () => {
    if (!profile) return;
    setLoading(true);
    const { data } = await supabase
      .from("collaborators")
      .select("*")
      .eq("profile_id", profile.id)
      .order("created_at", { ascending: false });
    if (data) {
      // Fetch profile info for each collaborator
      const withProfiles = await Promise.all(
        (data as CollaboratorRow[]).map(async (c) => {
          const { data: p } = await supabase
            .from("profiles")
            .select("username, display_name")
            .eq("user_id", c.user_id)
            .single();
          return { ...c, collaborator_profile: p || undefined };
        })
      );
      setCollabs(withProfiles);
    }
    setLoading(false);
  };

  const handleInvite = async () => {
    if (!profile || !user || !inviteUsername.trim()) return;
    setInviting(true);

    const { data: targetProfile } = await supabase
      .from("profiles")
      .select("id, username, user_id")
      .eq("username", inviteUsername.trim().toLowerCase())
      .single();

    if (!targetProfile) {
      toast(`User @${inviteUsername} not found`, "error");
      setInviting(false);
      return;
    }

    if (targetProfile.user_id === user.id) {
      toast("You can't invite yourself", "error");
      setInviting(false);
      return;
    }

    const alreadyExists = collabs.some((c) => c.user_id === targetProfile.user_id);
    if (alreadyExists) {
      toast("This user is already a collaborator", "error");
      setInviting(false);
      return;
    }

    const { error } = await supabase.from("collaborators").insert({
      profile_id: profile.id,
      user_id: targetProfile.user_id,
      role: inviteRole,
      invited_by: user.id,
    });

    if (error) {
      toast("Failed to invite collaborator", "error");
    } else {
      toast(`Invited @${targetProfile.username} as ${inviteRole}`, "success");
      await loadCollabs();
      setShowModal(false);
      setInviteUsername("");
      setInviteRole("editor");
    }

    setInviting(false);
  };

  const handleRemove = async (collab: CollaboratorRow) => {
    const name = collab.collaborator_profile?.username || "this collaborator";
    if (!confirm(`Remove @${name}?`)) return;
    await supabase.from("collaborators").delete().eq("id", collab.id);
    toast("Collaborator removed", "info");
    await loadCollabs();
  };

  const handleRoleChange = async (collab: CollaboratorRow, newRole: "editor" | "designer" | "moderator") => {
    await supabase
      .from("collaborators")
      .update({ role: newRole })
      .eq("id", collab.id);
    toast("Role updated", "success");
    await loadCollabs();
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto pb-24 lg:pb-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <Users className="w-6 h-6 text-violet-400" />
            Collaborate
          </h1>
          <p className="text-white/50 text-sm mt-1">
            Invite others to contribute to your profile.
          </p>
        </div>
        <Button onClick={() => setShowModal(true)} size="sm" className="gap-2">
          <UserPlus className="w-4 h-4" />
          Invite
        </Button>
      </div>

      {/* Role explanation */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {(Object.entries(ROLE_INFO) as [keyof typeof ROLE_INFO, typeof ROLE_INFO[keyof typeof ROLE_INFO]][]).map(([key, info]) => {
          const Icon = info.icon;
          return (
            <div key={key} className={`p-4 rounded-2xl border ${info.bg}`}>
              <div className="flex items-center gap-2 mb-1">
                <Icon className={`w-4 h-4 ${info.color}`} />
                <span className={`text-sm font-semibold ${info.color}`}>{info.label}</span>
              </div>
              <p className="text-xs text-white/50">{info.desc}</p>
            </div>
          );
        })}
      </div>

      {loading ? (
        <div className="text-center py-12 text-white/30">Loading...</div>
      ) : collabs.length === 0 ? (
        <div className="text-center py-16 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
            <Users className="w-8 h-8 text-white/20" />
          </div>
          <p className="text-white/40">No collaborators yet. Invite someone to help build your profile!</p>
          <Button onClick={() => setShowModal(true)} variant="outline" size="sm" className="gap-2">
            <UserPlus className="w-4 h-4" />
            Invite Collaborator
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {collabs.map((collab) => {
            const name = collab.collaborator_profile?.display_name || collab.collaborator_profile?.username || "Unknown";
            const username = collab.collaborator_profile?.username;

            return (
              <div
                key={collab.id}
                className="flex items-center gap-4 p-4 rounded-2xl bg-white/3 border border-white/8 hover:border-white/15 transition-all group"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-sm font-bold shrink-0">
                  {name[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-white">{name}</span>
                    {!collab.accepted_at && (
                      <span className="text-xs text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                        Pending
                      </span>
                    )}
                  </div>
                  {username && <p className="text-xs text-white/40">@{username}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={collab.role}
                    onChange={(e) => handleRoleChange(collab, e.target.value as "editor" | "designer" | "moderator")}
                    className="text-xs bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                  >
                    <option value="editor">Editor</option>
                    <option value="designer">Designer</option>
                    <option value="moderator">Moderator</option>
                  </select>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => handleRemove(collab)}
                    className="text-white/30 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={showModal}
        onClose={() => {
          setShowModal(false);
          setInviteUsername("");
          setInviteRole("editor");
        }}
        title="Invite Collaborator"
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Username"
            value={inviteUsername}
            onChange={(e) => setInviteUsername(e.target.value.replace(/^@/, ""))}
            placeholder="their_username"
          />
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-white/70">Role</label>
            <div className="grid grid-cols-3 gap-2">
              {(["editor", "designer", "moderator"] as const).map((role) => {
                const info = ROLE_INFO[role];
                const Icon = info.icon;
                return (
                  <button
                    key={role}
                    onClick={() => setInviteRole(role)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      inviteRole === role
                        ? "border-violet-500/40 bg-violet-600/10"
                        : "border-white/10 bg-white/3 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <Icon className="w-3.5 h-3.5 text-violet-400" />
                      <span className="text-xs font-medium text-white">{info.label}</span>
                    </div>
                    <p className="text-xs text-white/40 leading-tight">{info.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button
              className="flex-1 gap-2"
              onClick={handleInvite}
              loading={inviting}
              disabled={!inviteUsername.trim()}
            >
              <UserPlus className="w-4 h-4" />
              Invite
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
