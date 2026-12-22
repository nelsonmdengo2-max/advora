"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, KeyRound, Plus, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Label } from "@/components/ui/field";
import { PLANS } from "@/lib/plans";

export interface WorkspaceOption {
  id: string;
  name: string;
  plan: string;
}

interface SettingsPanelProps {
  user: { name: string; email: string };
  workspaces: WorkspaceOption[];
  activeWorkspaceId: string | null;
  workspaceProfile: {
    name: string;
    description: string;
    industry: string;
    location: string;
    phone: string;
    website: string;
  } | null;
  plan: string | null;
  workspaceLimitReached: boolean;
}

const WORKSPACE_COOKIE = "advora_ws";

export default function SettingsPanel({ user, workspaces, activeWorkspaceId, workspaceProfile, plan, workspaceLimitReached }: SettingsPanelProps) {
  const { t } = useLanguage();
  const router = useRouter();

  const [profileName, setProfileName] = useState(user.name);
  const [busyProfile, setBusyProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busyPassword, setBusyPassword] = useState(false);

  const [workspaceForm, setWorkspaceForm] = useState({
    name: workspaceProfile?.name ?? "",
    description: workspaceProfile?.description ?? "",
    industry: workspaceProfile?.industry ?? "",
    location: workspaceProfile?.location ?? "",
    phone: workspaceProfile?.phone ?? "",
    website: workspaceProfile?.website ?? "",
  });
  const [busyWorkspace, setBusyWorkspace] = useState(false);

  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  const [busyCreate, setBusyCreate] = useState(false);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusyProfile(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: profileName.trim() }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kuhifadhi."));
      toast.success(t("Mabadiliko yamehifadhiwa."));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setBusyProfile(false);
    }
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error(t("Nenosiri mawili hayapatani."));
      return;
    }
    if (newPassword.length < 8) {
      toast.error(t("Nenosiri liwe na angalau herufi 8."));
      return;
    }
    setBusyPassword(true);
    try {
      const response = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kufanya mabadiliko."));
      toast.success(t("Nenosiri limebadilishwa."));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setBusyPassword(false);
    }
  }

  async function saveWorkspace(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeWorkspaceId) return;
    setBusyWorkspace(true);
    try {
      const response = await fetch(`/api/workspace/${encodeURIComponent(activeWorkspaceId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: workspaceForm.name.trim(),
          description: workspaceForm.description.trim() || null,
          industry: workspaceForm.industry.trim() || null,
          location: workspaceForm.location.trim() || null,
          phone: workspaceForm.phone.trim() || null,
          website: workspaceForm.website.trim() || null,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kuhifadhi."));
      toast.success(t("Mabadiliko yamehifadhiwa."));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setBusyWorkspace(false);
    }
  }

  async function createWorkspace(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusyCreate(true);
    try {
      const response = await fetch("/api/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newWorkspaceName.trim() }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kuhifadhi."));
      if (data.id) document.cookie = `${WORKSPACE_COOKIE}=${data.id}; path=/; max-age=2592000; samesite=lax`;
      toast.success(t("Mabadiliko yamehifadhiwa."));
      setNewWorkspaceName("");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setBusyCreate(false);
    }
  }

  function switchWorkspace(id: string) {
    document.cookie = `${WORKSPACE_COOKIE}=${id}; path=/; max-age=2592000; samesite=lax`;
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[.2em] text-[#A9E9FF]">{t("Mipangilio").toUpperCase()}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t("Mipangilio ya akaunti na workspace")}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserRound className="h-5 w-5 text-cyan-200" /> {t("Wasifu wangu")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveProfile} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <Label className="flex-1">
              {t("Jina lako")}
              <Input required minLength={2} maxLength={100} value={profileName} onChange={(e) => setProfileName(e.target.value)} className="mt-2" />
            </Label>
            <Button type="submit" loading={busyProfile}>
              {t("Hifadhi mabadiliko")}
            </Button>
          </form>
          <p className="mt-3 text-xs text-slate-500">{user.email}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-cyan-200" /> {t("Badilisha nenosiri")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={changePassword} className="grid gap-4 sm:grid-cols-3">
            <Label>
              {t("Nenosiri la sasa")}
              <Input required type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-2" />
            </Label>
            <Label>
              {t("Nenosiri jipya")}
              <Input required type="password" minLength={8} autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-2" />
            </Label>
            <Label>
              {t("Thibitisha nenosiri jipya")}
              <Input required type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-2" />
            </Label>
            <div className="sm:col-span-3">
              <Button type="submit" loading={busyPassword}>
                {t("Badilisha")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {workspaceProfile && activeWorkspaceId && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-cyan-200" /> {t("Wasifu wa workspace")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveWorkspace} className="grid gap-4 sm:grid-cols-2">
              <Label>
                {t("Jina la workspace")}
                <Input required minLength={2} maxLength={80} value={workspaceForm.name} onChange={(e) => setWorkspaceForm({ ...workspaceForm, name: e.target.value })} className="mt-2" />
              </Label>
              <Label>
                {t("Sekta (hiari)")}
                <Input maxLength={80} value={workspaceForm.industry} onChange={(e) => setWorkspaceForm({ ...workspaceForm, industry: e.target.value })} className="mt-2" />
              </Label>
              <Label>
                {t("Maelezo ya biashara (hiari)")}
                <Input maxLength={300} value={workspaceForm.description} onChange={(e) => setWorkspaceForm({ ...workspaceForm, description: e.target.value })} className="mt-2" />
              </Label>
              <Label>
                {t("Eneo (hiari)")}
                <Input maxLength={120} value={workspaceForm.location} onChange={(e) => setWorkspaceForm({ ...workspaceForm, location: e.target.value })} className="mt-2" />
              </Label>
              <Label>
                {t("Simu ya biashara (hiari)")}
                <Input type="tel" maxLength={30} value={workspaceForm.phone} onChange={(e) => setWorkspaceForm({ ...workspaceForm, phone: e.target.value })} className="mt-2" />
              </Label>
              <Label>
                {t("Tovuti (hiari)")}
                <Input type="url" maxLength={200} value={workspaceForm.website} onChange={(e) => setWorkspaceForm({ ...workspaceForm, website: e.target.value })} className="mt-2" />
              </Label>
              <div className="sm:col-span-2">
                <Button type="submit" loading={busyWorkspace}>
                  {t("Hifadhi mabadiliko")}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("Nafasi zako za kazi")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {workspaces.map((workspace) => (
            <article key={workspace.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[.07] bg-[#080d18] p-4">
              <div className="flex items-center gap-3">
                <p className="font-semibold text-white">{workspace.name}</p>
                <Badge variant={workspace.id === activeWorkspaceId ? "success" : "default"}>
                  {workspace.id === activeWorkspaceId ? t("Inatumika sasa") : workspace.plan}
                </Badge>
                <Badge variant="info">{t("Mpango")}: {workspace.plan}</Badge>
              </div>
              {workspace.id !== activeWorkspaceId && (
                <Button size="sm" variant="outline" onClick={() => switchWorkspace(workspace.id)}>
                  {t("Badili")}
                </Button>
              )}
            </article>
          ))}

          {workspaceLimitReached ? (
            <p className="rounded-xl border border-amber-300/20 bg-amber-300/10 p-3 text-sm text-amber-200">
              {t("Imefika ukomo wa workspaces.")}{" "}
              <a href="/dashboard/billing" className="font-bold underline">
                {t("Boresha mpango")}
              </a>{" "}
              ({plan} → {PLANS[plan as keyof typeof PLANS] ? t("Boresha") : ""})
            </p>
          ) : (
            <form onSubmit={createWorkspace} className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <Label className="flex-1">
                {t("Unda workspace mpya")}
                <Input
                  required
                  minLength={2}
                  maxLength={80}
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  placeholder={t("Jina la biashara")}
                  className="mt-2"
                />
              </Label>
              <Button type="submit" loading={busyCreate}>
                <Plus className="h-4 w-4" /> {t("Unda")}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
